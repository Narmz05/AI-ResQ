import sys
import os
import json
import numpy as np
import librosa
import tensorflow as tf
import tempfile
import wave

# Suppress TF warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

# Config matching the v2 training environment
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ai_models", "distress_cnn_model_v2_latest.h5")
TARGET_SR = 16000
MIN_DURATION = 1.0
MAX_DURATION = 10.0
N_MFCC = 40
EXPECTED_WIDTH = 130
THRESHOLD = 0.10  # 🚀 OPTIMIZED FOR HIGH RECALL (SAFETY FIRST)

# Load model once
try:
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    model = tf.keras.models.load_model(MODEL_PATH)
except Exception as e:
    print(json.dumps({"error": f"Failed to load model: {str(e)}", "code": "MODEL_LOAD_ERROR"}))
    sys.exit(1)

def validate_audio(file_path):
    """Strict validation of the WAV header and length."""
    with wave.open(file_path, 'rb') as wf:
        sr = wf.getframerate()
        frames = wf.getnframes()
        duration = frames / float(sr)
        
        if sr != TARGET_SR:
            raise ValueError(f"SR_MISMATCH: Expected {TARGET_SR}Hz, got {sr}Hz.")
        
        if not (MIN_DURATION <= duration <= MAX_DURATION):
            raise ValueError(f"INVALID_DURATION: Audio must be {MIN_DURATION}-{MAX_DURATION}s (got {duration:.2f}s).")
    return duration

def extract_features(audio, sr):
    # ── Preprocessing v2.0.1 ──
    # 1. Peak Normalization
    if np.max(np.abs(audio)) > 0:
        audio = audio / np.max(np.abs(audio))

    # 2. Extract MFCC
    mfcc = librosa.feature.mfcc(y=audio, sr=TARGET_SR, n_mfcc=N_MFCC)
    
    # Pad or truncate to EXPECTED_WIDTH (130)
    if mfcc.shape[1] < EXPECTED_WIDTH:
        pad_width = EXPECTED_WIDTH - mfcc.shape[1]
        mfcc = np.pad(mfcc, ((0,0),(0,pad_width)), mode='constant')
    else:
        mfcc = mfcc[:, :EXPECTED_WIDTH]

    # Reshape for CNN
    return mfcc.reshape(1, 40, 130, 1)

def main():
    try:
        raw_bytes = sys.stdin.buffer.read()
        if not raw_bytes:
            print(json.dumps({"error": "No input data", "code": "EMPTY_INPUT"}))
            return

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(raw_bytes)
            tmp_path = tmp.name

        try:
            # 1. Strict Validation
            validate_audio(tmp_path)
            
            # 2. Load
            audio, sr = librosa.load(tmp_path, sr=TARGET_SR)
            
            # 3. Process and Predict
            features = extract_features(audio, sr)
            prediction = model.predict(features, verbose=0)
            
            p_safe = float(prediction[0][0])
            p_distress = float(prediction[0][1])
            
            is_distress = p_distress >= THRESHOLD
            label = "distress" if is_distress else "safe"
            confidence = p_distress if is_distress else p_safe

            print(json.dumps({
                "prediction": label,
                "confidence": confidence,
                "is_distress": is_distress,
                "raw_tensor": [p_safe, p_distress],
                "v": "2.0.1",
                "details": f"AI v2.0.1: {label.upper()} ({confidence*100:.1f}%) | Sensor: 16kHz OK | T: {THRESHOLD}"
            }))

        except ValueError as ve:
            print(json.dumps({"error": str(ve), "code": str(ve).split(":")[0].strip()}))
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    except Exception as e:
        print(json.dumps({"error": str(e), "code": "SYSTEM_ERROR"}))

if __name__ == "__main__":
    main()
