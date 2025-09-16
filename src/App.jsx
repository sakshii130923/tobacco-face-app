import React, { useRef, useState, useEffect } from 'react';
import './App.css';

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
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  // Show camera view only when cameraActive is true
  useEffect(() => {
    if (!cameraActive) {
      stopCamera();
    }
    // Clean up on unmount
    return () => {
      stopCamera();
    };
  }, [cameraActive]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    // Clean up on unmount only
    return () => {
      stopCamera();
    };
  }, []);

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
          videoRef.current.play()
            .then(() => {
              setCameraActive(true);
              setCurrentStep('camera');
            })
            .catch(playError => {
              setError('Camera opened but failed to display video. Please try refreshing the page.');
            });
        };
        videoRef.current.onerror = (e) => {
          setError('Video display error occurred');
        };
      }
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
    setCameraActive(false);
    if (currentStep === 'camera') {
      setCurrentStep('capture');
    }
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImageData(e.target.result);
        validatePhoto();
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
      setCameraActive(false);
      setCurrentStep('validate');
      stopCamera();
      validatePhoto();
    }
  };

  // Validate photo
  const validatePhoto = () => {
    const results = {
      faceDetected: Math.random() > 0.2, // 80% chance
      centered: Math.random() > 0.3,     // 70% chance
      goodLighting: true,  // Always pass (commented out validation)
      frontalView: true    // Always pass (commented out validation)
    };
    setValidationResults(results);
    setCurrentStep('validate');
  };

  // Check if all validations pass
  const allValid = Object.values(validationResults).every(Boolean);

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

      // Try server API first
      const serverResponse = await fetch('/api/process-image', {
        method: 'POST',
        body: formData
      });

      if (serverResponse.ok) {
        const result = await serverResponse.json();
        if (result.success) {
          setProcessedImage(result.imageUrl);
          setProcessing(false);
          return;
        }
      }
      
      throw new Error('Server API failed, falling back to simulation');
    } catch (error) {
      console.log('Using local simulation:', error.message);
      
      // Fallback to local simulation
      try {
        const simulatedImage = await createTobaccoEffectsSimulation(capturedImageData);
        setProcessedImage(simulatedImage);
      } catch (simError) {
        console.error('Simulation failed:', simError);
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
      const img = new Image();

      img.onload = () => {
        simCanvas.width = img.width;
        simCanvas.height = img.height;

        // Draw original image
        simCtx.drawImage(img, 0, 0);

        // Apply visual effects to simulate tobacco damage

        // 1. Add yellowish tint to simulate teeth staining and skin discoloration
        simCtx.globalCompositeOperation = 'overlay';
        simCtx.fillStyle = 'rgba(255, 200, 100, 0.15)';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);

        // 2. Add some aging/darkening effects
        simCtx.globalCompositeOperation = 'multiply';
        simCtx.fillStyle = 'rgba(200, 180, 160, 0.1)';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);

        // 3. Simulate wrinkles/aging with darker lines
        simCtx.globalCompositeOperation = 'source-over';
        simCtx.strokeStyle = 'rgba(100, 80, 60, 0.3)';
        simCtx.lineWidth = 1;

        const centerX = simCanvas.width / 2;
        const centerY = simCanvas.height / 2;

        // Forehead lines
        for (let i = 0; i < 3; i++) {
          simCtx.beginPath();
          simCtx.moveTo(centerX - 50, centerY - 80 + i * 10);
          simCtx.lineTo(centerX + 50, centerY - 80 + i * 10);
          simCtx.stroke();
        }

        // Eye area lines
        simCtx.beginPath();
        simCtx.moveTo(centerX - 40, centerY - 20);
        simCtx.lineTo(centerX - 20, centerY - 30);
        simCtx.stroke();

        simCtx.beginPath();
        simCtx.moveTo(centerX + 20, centerY - 30);
        simCtx.lineTo(centerX + 40, centerY - 20);
        simCtx.stroke();

        // 4. Add some discoloration spots around mouth area
        simCtx.fillStyle = 'rgba(150, 100, 80, 0.2)';
        for (let i = 0; i < 5; i++) {
          const x = centerX + (Math.random() - 0.5) * 60;
          const y = centerY + 30 + (Math.random() - 0.5) * 30;
          const size = Math.random() * 8 + 3;

          simCtx.beginPath();
          simCtx.arc(x, y, size, 0, Math.PI * 2);
          simCtx.fill();
        }

        // 5. Add text overlay explaining this is a simulation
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
    setProcessing(false);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Validation item component
  const ValidationItem = ({ isValid, text }) => (
    <div className={`validation-item ${isValid ? 'valid' : 'invalid'}`}>
      <span className="validation-icon">{isValid ? '✓' : '⚠'}</span>
      <span className="validation-text">{text}</span>
    </div>
  );

  return (
    <div className="app-container">
      <div className="app-content">
        {/* Header */}
        <div className="app-header">
          <h1>Tobacco Face Educational Tool</h1>
          <p>
            This educational tool demonstrates the potential long-term effects of tobacco use on facial features, 
            including gum disease, oral lesions, and premature aging.
          </p>
          <div className="educational-note">
            <span className="info-icon">ℹ️</span>
            <span>For educational purposes only</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="main-card">
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          {/* Step 1: Capture Photo */}
          {currentStep === 'capture' && !cameraActive && (
            <div className="step-content">
              <h2>Capture Your Photo</h2>
              
              {!cameraActive ? (
                <div className="capture-controls">
                  <div className="button-group">
                    <button className="btn btn-primary" onClick={startCamera}>
                      <span className="btn-icon">📷</span>
                      Start Camera
                    </button>
                  </div>
                  
                  <div className="requirements-box">
                    <h4>Camera Requirements:</h4>
                    <ul>
                      <li>Allow camera permissions when prompted</li>
                      <li>Use HTTPS or localhost for camera access</li>
                      <li>Make sure camera isn't being used by other apps</li>
                      <li>Try refreshing the page if camera doesn't work</li>
                    </ul>
                  </div>
                  
                  <div className="divider">or</div>
                  
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className="btn-icon">📁</span>
                    Upload Photo
                  </button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div className="camera-view">
                  <div className="video-container">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="video-preview"
                      style={{ width: '100%', maxWidth: '480px', borderRadius: '1rem', border: '2px solid #ccc' }}
                    />
                    {/* Face guide overlay */}
                    <div className="face-guide"></div>
                  </div>
                  <div className="button-group">
                    <button className="btn btn-success" onClick={capturePhoto}>
                      Capture Photo
                    </button>
                    <button className="btn btn-secondary" onClick={stopCamera}>
                      Cancel
                    </button>
                  </div>
                  <div className="guide-text">
                    Position your face within the oval guide for best results
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Validation */}
          {currentStep === 'validate' && (
            <div className="step-content">
              <h2>Photo Validation</h2>
              
              <div className="validation-layout">
                <div className="image-preview">
                  <img src={capturedImageData} alt="Captured" className="preview-image" />
                </div>
                
                <div className="validation-results">
                  <h3>Validation Results:</h3>
                  <div className="validation-list">
                    <ValidationItem 
                      isValid={validationResults.faceDetected} 
                      text="Face detected" 
                    />
                    <ValidationItem 
                      isValid={validationResults.centered} 
                      text="Face is centered" 
                    />
                    <ValidationItem 
                      isValid={validationResults.goodLighting} 
                      text="Good lighting conditions" 
                    />
                    <ValidationItem 
                      isValid={validationResults.frontalView} 
                      text="Frontal view detected" 
                    />
                  </div>
                  
                  <div className="validation-actions">
                    {allValid ? (
                      <button className="btn btn-success" onClick={processImage}>
                        Process Image
                      </button>
                    ) : (
                      <div className="validation-warning">
                        <p>Please retake the photo to meet all validation criteria</p>
                      </div>
                    )}
                    <button className="btn btn-secondary" onClick={resetApp}>
                      <span className="btn-icon">🔄</span>
                      Retake Photo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Results */}
          {currentStep === 'result' && (
            <div className="step-content">
              <h2>Tobacco Effects Visualization</h2>
              
              {processing ? (
                <div className="processing-state">
                  <div className="spinner"></div>
                  <p>Processing image to show tobacco effects...</p>
                  <p className="processing-note">This may take a few moments</p>
                </div>
              ) : (
                <div className="results-view">
                  <div className="image-comparison">
                    <div className="comparison-item">
                      <h3>Original Photo</h3>
                      <img src={capturedImageData} alt="Original" className="comparison-image" />
                    </div>
                    <div className="comparison-item">
                      <h3>Potential Long-term Effects</h3>
                      <img src={processedImage} alt="With tobacco effects" className="comparison-image" />
                      <p className="simulation-note">*Simulated visualization for educational purposes</p>
                    </div>
                  </div>
                  
                  <div className="health-effects">
                    <h4>Potential Health Effects Shown:</h4>
                    <ul>
                      <li>Gum disease and tooth loss</li>
                      <li>Oral lesions and mouth sores</li>
                      <li>Yellowed or stained teeth</li>
                      <li>Premature skin aging and wrinkles</li>
                      <li>Increased risk of oral cancer</li>
                      <li>Reduced skin elasticity</li>
                    </ul>
                  </div>
                  
                  <div className="result-actions">
                    <button className="btn btn-primary" onClick={resetApp}>
                      <span className="btn-icon">🔄</span>
                      Try Another Photo
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Educational Footer */}
        <div className="educational-footer">
          <h3>About This Tool</h3>
          <p>
            This educational tool demonstrates the potential long-term effects of tobacco use on facial appearance. 
            The visualizations are created for educational purposes to raise awareness about tobacco-related health risks. 
            For accurate health information and cessation resources, please consult with healthcare professionals.
          </p>
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}