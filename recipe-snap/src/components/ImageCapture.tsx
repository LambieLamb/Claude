import { useState, useRef, useCallback } from 'react';
import { Camera, Upload, X, RotateCcw } from 'lucide-react';

interface ImageCaptureProps {
  onImageCapture: (imageBase64: string) => void;
  onCancel: () => void;
}

export function ImageCapture({ onImageCapture, onCancel }: ImageCaptureProps) {
  const [mode, setMode] = useState<'select' | 'camera' | 'preview'>('select');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Use back camera on mobile
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setMode('camera');
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please check permissions or try uploading an image instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0);
    const imageData = canvas.toDataURL('image/jpeg', 0.9);

    stopCamera();
    setCapturedImage(imageData);
    setMode('preview');
  }, [stopCamera]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      setCapturedImage(imageData);
      setMode('preview');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRetake = useCallback(() => {
    setCapturedImage(null);
    setMode('select');
  }, []);

  const handleConfirm = useCallback(() => {
    if (capturedImage) {
      onImageCapture(capturedImage);
    }
  }, [capturedImage, onImageCapture]);

  const handleCancel = useCallback(() => {
    stopCamera();
    onCancel();
  }, [stopCamera, onCancel]);

  return (
    <div className="image-capture">
      {mode === 'select' && (
        <div className="capture-options">
          <h2>Add Recipe Photo</h2>
          <p>Take a photo of a recipe or upload an existing image</p>

          <div className="capture-buttons">
            <button className="capture-btn primary" onClick={startCamera}>
              <Camera size={24} />
              <span>Take Photo</span>
            </button>

            <button
              className="capture-btn secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={24} />
              <span>Upload Image</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />

          <button className="cancel-btn" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      )}

      {mode === 'camera' && (
        <div className="camera-view">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
          />

          <div className="camera-controls">
            <button className="control-btn cancel" onClick={handleCancel}>
              <X size={24} />
            </button>
            <button className="control-btn capture" onClick={capturePhoto}>
              <div className="capture-ring" />
            </button>
            <div style={{ width: 48 }} /> {/* Spacer for alignment */}
          </div>
        </div>
      )}

      {mode === 'preview' && capturedImage && (
        <div className="preview-view">
          <img src={capturedImage} alt="Captured recipe" />

          <div className="preview-controls">
            <button className="preview-btn secondary" onClick={handleRetake}>
              <RotateCcw size={20} />
              <span>Retake</span>
            </button>
            <button className="preview-btn primary" onClick={handleConfirm}>
              <span>Use This Photo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
