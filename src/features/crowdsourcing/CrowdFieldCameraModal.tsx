import * as React from "react";
import {
  Camera,
  CameraOff,
  Check,
  RotateCcw,
  X,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Upload,
  SwitchCamera,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";

interface CrowdFieldCameraModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapturePhoto: (photoDataUrl: string) => void;
}

export function CrowdFieldCameraModal({
  open,
  onOpenChange,
  onCapturePhoto,
}: CrowdFieldCameraModalProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [stream, setStream] = React.useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = React.useState<string | null>(null);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [isInitializing, setIsInitializing] = React.useState(false);
  const [facingMode, setFacingMode] = React.useState<"environment" | "user">("environment");

  // Stop camera tracks cleanly
  const stopCameraStream = React.useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn("Error stopping track:", e);
        }
      });
      setStream(null);
    }
  }, [stream]);

  // Start camera stream when modal opens or facingMode changes
  const startCamera = React.useCallback(async (targetFacing = facingMode) => {
    setCameraError(null);
    setIsInitializing(true);
    setCapturedPhoto(null);

    // Check if mediaDevices API is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Direct WebRTC camera stream is not supported in this browser. Use the native file / photo upload button below.");
      setIsInitializing(false);
      return;
    }

    try {
      // First attempt: Prefer chosen facingMode (environment for back camera, user for front/laptop)
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1920, max: 1920 },
            height: { ideal: 1080, max: 1080 },
          },
          audio: false,
        });
      } catch (err) {
        // Fallback: any available video device
        console.warn("Target camera not found, trying generic fallback camera:", err);
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch((e) => console.log("Video playback error:", e));
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Camera permission denied. Grant camera permission in your browser or use the native photo uploader below.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setCameraError("No physical camera detected on this device. You can upload an existing disaster photo below.");
      } else {
        setCameraError(err.message || "Failed to initialize camera. Use the photo upload option below.");
      }
    } finally {
      setIsInitializing(false);
    }
  }, [facingMode]);

  React.useEffect(() => {
    if (open) {
      startCamera(facingMode);
    } else {
      stopCameraStream();
      setCapturedPhoto(null);
      setCameraError(null);
    }

    return () => {
      stopCameraStream();
    };
  }, [open, facingMode]);

  // Toggle Front / Back Camera (for phones/tablets)
  const toggleFacingMode = () => {
    stopCameraStream();
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
  };

  // Handle capture frame from live video
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setCapturedPhoto(dataUrl);
      toast.success("Observation Photo Captured", {
        description: "Field hazard observation image ready for verification.",
      });
    }
  };

  // Handle Native File Upload / Device Camera fallback
  const handleNativeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        setCapturedPhoto(event.target.result);
        toast.success("Photo Uploaded", {
          description: `${file.name} ready for report submission.`,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch((e) => console.log(e));
    } else {
      startCamera(facingMode);
    }
  };

  const handleUsePhoto = () => {
    if (capturedPhoto) {
      onCapturePhoto(capturedPhoto);
      stopCameraStream();
      onOpenChange(false);
      toast.success("Field Evidence Attached", {
        description: "Image attached to crowdsourced disaster report.",
      });
    }
  };

  const handleClose = () => {
    stopCameraStream();
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      size="md"
      title="Field Observation Camera"
      description="Capture geo-referenced photographic proof for crowdsourced disaster intelligence."
    >
      <div className="space-y-4">
        {/* Hidden Canvas & File Input for native mobile capture */}
        <canvas ref={canvasRef} className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleNativeFileUpload}
          className="hidden"
        />

        {/* Camera Surface */}
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border-2 border-[#85431E]/40 bg-black shadow-inner flex items-center justify-center">
          {cameraError ? (
            <div className="p-6 text-center text-white space-y-3">
              <CameraOff className="h-12 w-12 mx-auto text-amber-400 opacity-80" />
              <p className="text-xs font-bold text-amber-200 leading-relaxed max-w-sm mx-auto">{cameraError}</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startCamera(facingMode)}
                  className="text-xs bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                  Retry Connection
                </Button>
                <Button
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs !bg-[#111111] !text-white hover:!bg-black font-bold"
                >
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  Upload Photo
                </Button>
              </div>
            </div>
          ) : isInitializing ? (
            <div className="p-6 text-center text-amber-300 space-y-2">
              <Camera className="h-10 w-10 mx-auto animate-pulse text-amber-400" />
              <p className="text-xs font-mono font-bold tracking-wider uppercase">
                Initializing Camera Feed…
              </p>
            </div>
          ) : capturedPhoto ? (
            <div className="relative w-full h-full">
              <img
                src={capturedPhoto}
                alt="Captured Disaster Observation"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 right-2.5 rounded-full bg-emerald-700/90 text-white px-2.5 py-0.5 text-[10px] font-bold flex items-center gap-1 shadow-md">
                <Check className="h-3 w-3" /> CAPTURED
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 rounded-full bg-red-600/90 text-white px-2.5 py-0.5 text-[10px] font-bold flex items-center gap-1.5 animate-pulse shadow-md">
                <div className="h-2 w-2 rounded-full bg-white" />
                LIVE OPTICAL FEED
              </div>

              {/* Camera Switch / Flip Button (Top Right of viewfinder) */}
              <button
                type="button"
                onClick={toggleFacingMode}
                title="Switch Front/Back Camera"
                className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 border border-white/30 text-white hover:bg-black/80 transition-all shadow-md cursor-pointer"
              >
                <SwitchCamera className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#85431E]/25">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              className="text-xs border-[#85431E]/40 text-[#2E120D] hover:bg-[#85431E]/18 font-bold cursor-pointer"
            >
              Cancel
            </Button>
            {!capturedPhoto && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs border-[#85431E]/40 text-[#2E120D] hover:bg-[#85431E]/18 font-bold gap-1.5 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload File</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {capturedPhoto ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRetake}
                  className="gap-1.5 text-xs text-[#2E120D] border-[#85431E]/45 hover:bg-[#85431E]/20 font-bold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleUsePhoto}
                  className="crowd-inspect-btn gap-1.5 text-xs font-black px-4 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  Use Photo
                </Button>
              </>
            ) : (
              <Button
                variant="default"
                size="sm"
                disabled={Boolean(cameraError) || isInitializing}
                onClick={handleCapture}
                className="crowd-inspect-btn gap-2 text-xs font-black tracking-wider uppercase h-9 px-4 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                Capture
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
