import tensorflow as tf
import librosa
import numpy as np
import sys
import os

print("--- AI DIAGNOSTIC PROBE ---")

try:
    model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'ai_models', 'distress_cnn_model.h5')
    print('1. Loading model from:', model_path)
    model = tf.keras.models.load_model(model_path)
    print('   => Model input shape:', model.input_shape)
    print('   => Model output shape:', model.output_shape)
except Exception as e:
    print('❌ FAILED to load model:', e)
    sys.exit(1)

def test_feature_shape(wav_path):
    print(f"\n2. Testing feature shape bridging for {wav_path}")
    if not os.path.exists(wav_path):
        print("❌ Test wave file does not exist locally. Provide an explicit audio file to test.")
        return

    # Load audio
    y, sr = librosa.load(wav_path, sr=22050)
    print("   => Raw Audio Array Length:", len(y), "@", sr, "Hz")
    print(f"   => Input Array Min: {np.min(y):.5f} | Max: {np.max(y):.5f} | Mean: {np.mean(y):.5f}")

    if np.all(y == 0):
        print("   ⚠️ WARNING: Audio array is completely silent/flat (Zero-locked). Normalization will fail!")

    # Extract features
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
    
    # Pad or truncate to expected width
    if mfcc.shape[1] < 130:
        mfcc = np.pad(mfcc, ((0,0),(0, 130 - mfcc.shape[1])))
    else:
        mfcc = mfcc[:, :130]
        
    mfcc = mfcc[np.newaxis, ..., np.newaxis]  # (1, 40, 130, 1)
    print('   => Feature shape precisely sent to model:', mfcc.shape)
    
    # Predict
    pred = model.predict(mfcc)
    print('\n3. Inference Results:')
    print('   => Raw prediction tensor:', pred)
    print(f'   => Confidence Score: {float(pred[0][0]):.5f}')
    
    if float(pred[0][0]) > 0.45 and float(pred[0][0]) < 0.55:
        print("   ⚠️ WARNING: Confidence is floating ambiguously near 0.50! The dimensions might be corrupt or it hasn't mapped the MFCC array to its trained classes successfully.")

print("\n(Run this diagnostic manually supplying an actual valid PCM wav path if you want specific audio inference test!)")
