import os
import numpy as np
import librosa
from tqdm import tqdm
from sklearn.model_selection import train_test_split

DATASET_PATH = r"C:\Users\Zyla\ResQApp\backend\ai_dataset"
OUTPUT_PATH  = r"C:\Users\Zyla\ResQApp\backend\ai_data_processed"
SAMPLE_RATE  = 16000
N_MFCC       = 40
MAX_FRAMES   = 130  # ~3 seconds

# ============================================================
# DATASET SPLIT (out of 4062 total raw samples)
#
#   80 %  →  3249  Train  (further split below into 80/20)
#   20 %  →   813  Test   ← held-out, never seen during training
#
#   The 3249 train samples are then internally divided:
#       80 % of train → 2599  actual training
#       20 % of train →  650  validation  (used by EarlyStopping)
# ============================================================

TRAIN_RATIO = 0.80   # 3249 train  out of 4062
TEST_RATIO  = 0.20   # 813  test   out of 4062
VAL_RATIO   = 0.20   # 650  val    carved from X_train only

def extract_features(file_path, augment=None):
    try:
        # Load at 16k
        audio, sr = librosa.load(file_path, sr=SAMPLE_RATE)

        # Peak Normalization
        if np.max(np.abs(audio)) > 0:
            audio = audio / np.max(np.abs(audio))

        if augment == 'noise':
            noise = np.random.randn(len(audio))
            audio = audio + 0.005 * noise
        elif augment == 'pitch':
            audio = librosa.effects.pitch_shift(audio, sr=sr, n_steps=2)
        elif augment == 'speed':
            audio = librosa.effects.time_stretch(audio, rate=1.1)

        # Extract MFCC
        mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)

        # Consistent shape (40, 130)
        if mfcc.shape[1] < MAX_FRAMES:
            pad_width = MAX_FRAMES - mfcc.shape[1]
            mfcc = np.pad(mfcc, pad_width=((0, 0), (0, pad_width)), mode='constant')
        else:
            mfcc = mfcc[:, :MAX_FRAMES]

        return mfcc
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return None


def process_dataset():
    X = []
    y = []

    classes = ['non_distress', 'distress']  # 0: safe, 1: distress

    for label, class_name in enumerate(classes):
        class_path = os.path.join(DATASET_PATH, class_name)
        files = [os.path.join(class_path, f)
                 for f in os.listdir(class_path) if f.endswith('.wav')]

        print(f"Processing class: {class_name} ({len(files)} files)...")

        for f in tqdm(files):
            # Original
            feat = extract_features(f)
            if feat is not None:
                X.append(feat)
                y.append(label)

            # Augment 1: Noise
            feat_noise = extract_features(f, augment='noise')
            if feat_noise is not None:
                X.append(feat_noise)
                y.append(label)

            # Augment 2: Pitch Shift
            feat_pitch = extract_features(f, augment='pitch')
            if feat_pitch is not None:
                X.append(feat_pitch)
                y.append(label)

    X = np.array(X)
    y = np.array(y)

    # Reshape for CNN  →  (N, 40, 130, 1)
    X = X.reshape(X.shape[0], N_MFCC, MAX_FRAMES, 1)

    print(f"\nTotal processed samples: {len(X)}")

    # ─────────────────────────────────────────────
    # STEP 1 — 80 / 20  →  Train(3249) / Test(813)
    # ─────────────────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=TEST_RATIO,   # 20 % → 813 samples
        stratify=y,
        random_state=42
    )

    # ─────────────────────────────────────────────
    # STEP 2 — Carve Validation from X_train only
    #          80 % of X_train → actual train (≈2599)
    #          20 % of X_train → validation   (≈650)
    # ─────────────────────────────────────────────
    X_train_final, X_val, y_train_final, y_val = train_test_split(
        X_train, y_train,
        test_size=VAL_RATIO,    # 20 % of train → val
        stratify=y_train,
        random_state=42
    )

    print(f"\n{'='*45}")
    print(f"  Train samples : {len(X_train_final):>5}  (shape: {X_train_final.shape})")
    print(f"  Val   samples : {len(X_val):>5}  (shape: {X_val.shape})")
    print(f"  Test  samples : {len(X_test):>5}  (shape: {X_test.shape})")
    print(f"{'='*45}\n")

    os.makedirs(OUTPUT_PATH, exist_ok=True)

    # ─────────────────────────────────────────────
    # SAVE  — All-in-one .npz  (for train_resq_v2.py)
    # ─────────────────────────────────────────────
    np.savez_compressed(
        os.path.join(OUTPUT_PATH, 'resq_features_v2.npz'),
        X_train=X_train_final, y_train=y_train_final,
        X_val=X_val,           y_val=y_val,
        X_test=X_test,         y_test=y_test
    )
    print("Saved combined -> resq_features_v2.npz")

    # ─────────────────────────────────────────────
    # SAVE  — Separate .npy files for each split
    # ─────────────────────────────────────────────
    np.save(os.path.join(OUTPUT_PATH, 'X_train.npy'), X_train_final)
    np.save(os.path.join(OUTPUT_PATH, 'y_train.npy'), y_train_final)

    np.save(os.path.join(OUTPUT_PATH, 'X_val.npy'),   X_val)
    np.save(os.path.join(OUTPUT_PATH, 'y_val.npy'),   y_val)

    np.save(os.path.join(OUTPUT_PATH, 'X_test.npy'),  X_test)
    np.save(os.path.join(OUTPUT_PATH, 'y_test.npy'),  y_test)

    print("Saved separately ->")
    print(f"  {OUTPUT_PATH}\\X_train.npy  ({len(X_train_final)} samples)")
    print(f"  {OUTPUT_PATH}\\y_train.npy")
    print(f"  {OUTPUT_PATH}\\X_val.npy    ({len(X_val)} samples)")
    print(f"  {OUTPUT_PATH}\\y_val.npy")
    print(f"  {OUTPUT_PATH}\\X_test.npy   ({len(X_test)} samples)")
    print(f"  {OUTPUT_PATH}\\y_test.npy")
    print("\nPre-processing complete ✅")


if __name__ == "__main__":
    process_dataset()
