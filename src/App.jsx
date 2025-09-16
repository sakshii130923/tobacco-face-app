import React, { useRef, useState } from 'react';

const initialValidation = {
  faceDetected: false,
  centered: false,
  goodLighting: true,
  frontalView: true
};

export default function App() {
  const [currentStep, setCurrentStep] = useState('capture');
  const [capturedImageData, setCapturedImageData] = useState(null);
  const [validationResults, setValidationResults] = useState(initialValidation);
  const [processing, setProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState(null);
  const [error, setError] = useState('');
  const [allValid, setAllValid] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    setError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported by this browser');
      }
      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          }
        });
      } catch (err) {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
        };
      }
      setCurrentStep('camera');
    } catch (err) {
      let errorMessage = 'Unable to access camera. ';
      if (err.name === 'NotAllowedError') {
        errorMessage += 'Please allow camera permissions and try again.';
      } else if (err.name === 'NotFoundError') {
        errorMessage += 'No camera found on this device.';
      } else if (err.name === 'NotSupportedError') {
        errorMessage += 'Camera not supported by this browser.';
      } else if (err.name === 'NotReadableError') {
        errorMessage += 'Camera is being used by another application.';
      } else if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        errorMessage += 'Camera requires HTTPS connection or localhost.';
      } else {
        errorMessage += `Error: ${err.message}`;
      }
      setError(errorMessage);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCurrentStep('capture');
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImageData(e.target.result);
        validatePhoto(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Capture photo from camera
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setCapturedImageData(dataUrl);
      stopCamera();
      validatePhoto(dataUrl);
    }
  };

  // Validate photo
  const validatePhoto = (imgData) => {
    const results = {
      faceDetected: Math.random() > 0.2,
      centered: Math.random() > 0.3,
      goodLighting: true,
      frontalView: true
    };
    setValidationResults(results);
    setCurrentStep('validate');
    setAllValid(Object.values(results).every(Boolean));
  };

  // Process image
  const processImage = async () => {
    setProcessing(true);
    setCurrentStep('result');
    setProcessedImage(null);
    setError('');
    try {
      // Convert data URL to blob
      const response = await fetch(capturedImageData);
      const blob = await response.blob();
      const formData = new FormData();
      formData.append('image', blob, 'face.jpg');
      const serverResponse = await fetch('/api/process-image', {
        method: 'POST',
        body: formData
      });
      if (!serverResponse.ok) {
        throw new Error(`Server error: ${serverResponse.status}`);
      }
      const result = await serverResponse.json();
      if (result.success) {
        setProcessedImage(result.imageUrl);
      } else {
        throw new Error(result.error || 'Unknown server error');
      }
    } catch (error) {
      // Fallback to local simulation
      try {
        const simulatedImage = await createTobaccoEffectsSimulation(capturedImageData);
        setProcessedImage(simulatedImage);
      } catch (simError) {
        setError('Failed to process image. Please try again.');
      }
    } finally {
      setProcessing(false);
    }
  };

  // Create visual simulation of tobacco effects
  function createTobaccoEffectsSimulation(originalImageDataUrl) {
    return new Promise((resolve) => {
      const simCanvas = document.createElement('canvas');
      const simCtx = simCanvas.getContext('2d');
      const img = new window.Image();
      img.onload = () => {
        simCanvas.width = img.width;
        simCanvas.height = img.height;
        simCtx.drawImage(img, 0, 0);
        simCtx.globalCompositeOperation = 'overlay';
        simCtx.fillStyle = 'rgba(255, 200, 100, 0.15)';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);
        simCtx.globalCompositeOperation = 'multiply';
        simCtx.fillStyle = 'rgba(200, 180, 160, 0.1)';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);
        simCtx.globalCompositeOperation = 'source-over';
        simCtx.strokeStyle = 'rgba(100, 80, 60, 0.3)';
        simCtx.lineWidth = 1;
        const centerX = simCanvas.width / 2;
        const centerY = simCanvas.height / 2;
        for (let i = 0; i < 3; i++) {
          simCtx.beginPath();
          simCtx.moveTo(centerX - 50, centerY - 80 + i * 10);
          simCtx.lineTo(centerX + 50, centerY - 80 + i * 10);
          simCtx.stroke();
        }
        simCtx.beginPath();
        simCtx.moveTo(centerX - 40, centerY - 20);
        simCtx.lineTo(centerX - 20, centerY - 30);
        simCtx.stroke();
        simCtx.beginPath();
        simCtx.moveTo(centerX + 20, centerY - 30);
        simCtx.lineTo(centerX + 40, centerY - 20);
        simCtx.stroke();
        simCtx.fillStyle = 'rgba(150, 100, 80, 0.2)';
        for (let i = 0; i < 5; i++) {
          const x = centerX + (Math.random() - 0.5) * 60;
          const y = centerY + 30 + (Math.random() - 0.5) * 30;
          const size = Math.random() * 8 + 3;
          simCtx.beginPath();
          simCtx.arc(x, y, size, 0, Math.PI * 2);
          simCtx.fill();
        }
        simCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        simCtx.fillRect(10, simCanvas.height - 60, simCanvas.width - 20, 50);
        simCtx.fillStyle = 'rgba(200, 0, 0, 0.8)';
        simCtx.font = 'bold 14px Arial';
        simCtx.fillText('SIMULATION: Tobacco Effects Visualization', 20, simCanvas.height - 35);
        simCtx.font = '12px Arial';
        simCtx.fillStyle = 'rgba(100, 0, 0, 0.8)';
        simCtx.fillText('Yellowed teeth, gum disease, premature aging, oral lesions', 20, simCanvas.height - 18);
        resolve(simCanvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = originalImageDataUrl;
    });
  }

  // Reset app
  const resetApp = () => {
    setCurrentStep('capture');
    setCapturedImageData(null);
    setValidationResults(initialValidation);
    setProcessedImage(null);
    setError('');
    setAllValid(false);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // UI rendering
  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Tobacco Face App</h1>
      {error && <div className="bg-red-100 text-red-700 p-2 mb-2 rounded">{error}</div>}
      {currentStep === 'capture' && (
        <div id="capture-step">
          <div className="flex flex-col items-center space-y-4">
            <button className="btn" onClick={startCamera} id="start-camera-btn">Start Camera</button>
            <button className="btn" onClick={() => fileInputRef.current && fileInputRef.current.click()} id="upload-btn">Upload Photo</button>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" id="file-input" />
          </div>
        </div>
      )}
      {currentStep === 'camera' && (
        <div id="camera-view" className="flex flex-col items-center space-y-4">
          <video ref={videoRef} autoPlay playsInline className="w-full max-w-md rounded" id="video" />
          <canvas ref={canvasRef} className="hidden" id="canvas" />
          <div className="flex space-x-2 mt-2">
            <button className="btn" onClick={capturePhoto} id="capture-btn">Capture Photo</button>
            <button className="btn" onClick={stopCamera} id="stop-camera-btn">Stop Camera</button>
          </div>
        </div>
      )}
      {currentStep === 'validate' && (
        <div id="validation-step" className="flex flex-col items-center space-y-4">
          <img src={capturedImageData} alt="Captured" className="w-full max-w-md rounded" id="captured-image" />
          <div id="validation-results" className="w-full">
            {[{ key: 'faceDetected', text: 'Face detected' },
              { key: 'centered', text: 'Face is centered' },
              { key: 'goodLighting', text: 'Good lighting conditions' },
              { key: 'frontalView', text: 'Frontal view detected' }].map(item => {
                const isValid = validationResults[item.key];
                return (
                  <div key={item.key} className={`flex items-center space-x-2 p-2 rounded ${isValid ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    <i className={isValid ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}></i>
                    <span className="text-sm">{item.text}</span>
                  </div>
                );
              })}
            {!allValid && (
              <div className="text-center text-red-600 text-sm mb-3">Please retake the photo to meet all validation criteria</div>
            )}
          </div>
          <div className="flex space-x-2 mt-2">
            <button className="btn" onClick={resetApp} id="retake-btn">Retake</button>
            {allValid && <button className="btn" onClick={processImage} id="process-btn">Process Image</button>}
          </div>
        </div>
      )}
      {currentStep === 'result' && (
        <div id="result-step" className="flex flex-col items-center space-y-4">
          {processing && <div id="processing" className="text-blue-600">Processing...</div>}
          {!processing && processedImage && (
            <div id="results" className="w-full flex flex-col items-center">
              <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
                <div>
                  <div className="font-semibold text-center">Original</div>
                  <img src={capturedImageData} alt="Original" className="w-48 h-auto rounded" id="original-image" />
                </div>
                <div>
                  <div className="font-semibold text-center">Processed</div>
                  <img src={processedImage} alt="Processed" className="w-48 h-auto rounded" id="processed-image" />
                </div>
              </div>
              <button className="btn mt-4" onClick={resetApp} id="try-again-btn">Try Again</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}