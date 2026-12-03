import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, Camera, Image as ImageIcon, Laptop, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PRESET_SAMPLES, CropSample } from "../data/samples";

interface DropzoneProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  onPresetSelected: (preset: CropSample) => void;
  selectedImage: string | null;
  onClearImage: () => void;
}

export default function Dropzone({
  onImageSelected,
  onPresetSelected,
  selectedImage,
  onClearImage,
}: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Trigger file selection click
  const handleZoneClick = () => {
    if (!selectedImage && !isCameraActive) {
      fileInputRef.current?.click();
    }
  };

  // Convert files to base64
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Invalid format. Please select an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        onImageSelected(base64, file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Turn on device camera
  const startCamera = async () => {
    setIsCameraActive(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Prioritize back-camera for plants
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera acquisition failed:", err);
      setCameraError("Camera access has been blocked or is unavailable. Please check margins, device permissions, and secure context.");
      setIsCameraActive(false);
    }
  };

  // Snap photo frame from webcam video stream
  const capturePhoto = () => {
    if (videoRef.current && streamRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg");
        onImageSelected(base64, "image/jpeg");
        stopCamera();
      }
    }
  };

  // Turn off device camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-6" id="upload-panel">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-0.5">
          Source Input Analysis
        </h2>
        <p className="text-xs text-slate-500 font-sans">
          Provide plant imagery context via high-res file upload or real-time camera scanning.
        </p>
      </div>

      {/* Main Dropzone / Viewport area with scan frame UI overlays */}
      <div className="relative">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          id="crop-file-input"
        />

        <AnimatePresence mode="wait">
          {/* Active Camera Stream View */}
          {isCameraActive ? (
            <motion.div
              key="camera-stream"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative aspect-video rounded-lg overflow-hidden bg-black border border-slate-800 group"
              id="camera-workspace"
            >
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Geographic Scan Line Overlay */}
              <div className="absolute inset-0 pointer-events-none z-10">
                <div className="absolute top-1/3 left-0 w-full h-[1.5px] bg-red-500 shadow-[0_0_10px_red] animate-pulse"></div>
                <div className="absolute top-[8%] left-[8%] w-8 h-8 border-t-2 border-l-2 border-red-500"></div>
                <div className="absolute top-[8%] right-[8%] w-8 h-8 border-t-2 border-r-2 border-red-500"></div>
                <div className="absolute bottom-[8%] left-[8%] w-8 h-8 border-b-2 border-l-2 border-red-500"></div>
                <div className="absolute bottom-[8%] right-[8%] w-8 h-8 border-b-2 border-r-2 border-red-500"></div>
              </div>

              <div className="absolute inset-x-0 bottom-0 py-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center gap-3 z-20">
                <button
                  id="camera-snap-btn"
                  onClick={capturePhoto}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-md border border-emerald-500/20 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  Capture Frame
                </button>
                <button
                  id="camera-cancel-btn"
                  onClick={stopCamera}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-sans font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-md border border-slate-700 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ) : selectedImage ? (
            /* Selected Image Thumbnail preview with scan overlays */
            <motion.div
              key="image-preview"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 border border-slate-300"
              id="selected-preview-box"
            >
              <img
                src={selectedImage}
                alt="Crop feed preview"
                className="w-full h-full object-contain bg-slate-200"
                referrerPolicy="no-referrer"
              />

              {/* Geographical Camera Bounds Overlay */}
              <div className="absolute inset-0 pointer-events-none z-10 bg-slate-900/10">
                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-red-500 shadow-[0_0_8px_red] opacity-80"></div>
                <div className="absolute top-[10%] left-[10%] w-8 h-8 border-t-2 border-l-2 border-red-500 opacity-90"></div>
                <div className="absolute top-[10%] right-[10%] w-8 h-8 border-t-2 border-r-2 border-red-500 opacity-90"></div>
                <div className="absolute bottom-[10%] left-[10%] w-8 h-8 border-b-2 border-l-2 border-red-500 opacity-90"></div>
                <div className="absolute bottom-[10%] right-[10%] w-8 h-8 border-b-2 border-r-2 border-red-500 opacity-90"></div>
              </div>

              <div className="absolute bottom-3 left-3 bg-black/75 text-white text-[9px] px-2 py-1 rounded font-mono uppercase tracking-wider z-20">
                RAW IMAGE ANALYSIS FRAME
              </div>

              <button
                id="clear-image-btn"
                onClick={() => {
                  onClearImage();
                  stopCamera();
                }}
                className="absolute top-3 right-3 bg-slate-900/85 hover:bg-red-700 text-white p-1.5 rounded-full border border-white/20 transition-all cursor-pointer z-35"
                title="Clear current image feed"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ) : (
            /* Standard Upload Box */
            <motion.div
              key="upload-box"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleZoneClick}
              className={`border border-dashed rounded-lg p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                isDragActive
                  ? "border-emerald-500 bg-emerald-50/40"
                  : "border-slate-300 hover:border-emerald-500 bg-slate-50/50 hover:bg-slate-50"
              }`}
              id="upload-dropzone"
            >
              <div className="bg-white p-3.5 rounded-full border border-slate-200 text-slate-400 shadow-2xs mb-4">
                <Upload className="w-5 h-5 text-emerald-600" />
              </div>

              <div className="space-y-1">
                <p className="font-sans font-bold text-sm text-slate-800">
                  Drag & Drop Crop leaf photo
                </p>
                <p className="text-xs text-slate-500 font-sans">
                  JPEG, PNG, or WebP up to 10MB
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  id="file-browse-btn"
                  type="button"
                  className="bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs font-sans px-5 py-2.5 rounded-md transition-all shadow-2xs uppercase tracking-wider cursor-pointer"
                >
                  Locate Image
                </button>
                <button
                  id="camera-start-btn"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation(); // Stop opening file browser
                    startCamera();
                  }}
                  className="bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs font-sans px-4 py-2.5 rounded-md border border-slate-300 transition-all shadow-2xs flex items-center gap-1.5 uppercase tracking-wider cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-slate-500" />
                  Live Camera
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {cameraError && (
        <div className="text-xs text-red-600 bg-red-50 p-3 rounded-md border border-red-100 font-sans" id="camera-error">
          {cameraError}
        </div>
      )}

      {/* Preset demo triggers */}
      <div className="pt-4 border-t border-slate-200" id="presets-panel">
        <h3 className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-3 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          Quick-Diagnose Reference Presets
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESET_SAMPLES.map((sample) => (
            <button
              id={`preset-btn-${sample.id}`}
              key={sample.id}
              onClick={() => onPresetSelected(sample)}
              className="group border border-slate-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/5 rounded-lg p-2 text-left transition-all cursor-pointer flex gap-2.5 items-center shadow-2xs"
            >
              <img
                src={sample.imageUrl}
                alt={sample.name}
                className="w-10 h-10 rounded-sm object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="overflow-hidden">
                <p className="font-bold text-xs text-slate-800 group-hover:text-emerald-700 truncate">
                  {sample.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${sample.status === 'Healthy' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                  <span className="text-[9px] font-mono uppercase font-bold text-slate-500 tracking-wider">
                    {sample.status}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
