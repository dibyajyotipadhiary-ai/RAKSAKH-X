import * as React from "react";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Modal } from "./modal";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export type UploadStep = "idle" | "uploading" | "processing" | "validating" | "completed" | "error";

interface UploadProcessingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  step: UploadStep;
  title?: string;
  errorMessage?: string;
  onComplete?: () => void;
  onRetry?: () => void;
}

const STEP_DETAILS: Record<UploadStep, { label: string; subtext: string }> = {
  idle: {
    label: "Ready to Upload",
    subtext: "Preparing document and field telemetry payload",
  },
  uploading: {
    label: "Transmitting to National Grid…",
    subtext: "Uploading encrypted media and hazard observations to SEOC",
  },
  processing: {
    label: "Processing Disaster Telemetry…",
    subtext: "Parsing geospatial coordinates, hazard tags, and reporter verification",
  },
  validating: {
    label: "Validating Ground Truth…",
    subtext: "Matching against active IMD & CWC telemetry clusters",
  },
  completed: {
    label: "Report Verified & Logged ✓",
    subtext: "Incident broadcasted to State Emergency Operations Centre",
  },
  error: {
    label: "Upload Failed",
    subtext: "Could not synchronize with the National Intelligence Grid",
  },
};

export function UploadProcessingModal({
  open,
  onOpenChange,
  step,
  title = "Field Intelligence Dispatch",
  errorMessage,
  onComplete,
  onRetry,
}: UploadProcessingModalProps) {
  const current = STEP_DETAILS[step];
  const isFinished = step === "completed";
  const isFailed = step === "error";
  const inProgress = !isFinished && !isFailed;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      hideClose={inProgress}
      footer={
        isFinished ? (
          <div className="flex w-full justify-end">
            <Button
              variant="default"
              onClick={() => {
                onOpenChange(false);
                onComplete?.();
              }}
              className="gap-2 font-bold px-6 shadow-lg shadow-primary/20"
            >
              Done & Return to Grid
            </Button>
          </div>
        ) : isFailed ? (
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            {onRetry && (
              <Button variant="default" onClick={onRetry}>
                Retry Dispatch
              </Button>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col items-center justify-center p-4 text-center space-y-6">
        {/* Animated Central Orb */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div
            className={cn(
              "absolute inset-0 rounded-full blur-xl transition-all duration-500",
              isFinished
                ? "bg-emerald-500/30 scale-110"
                : isFailed
                ? "bg-destructive/30 scale-110"
                : "bg-primary/25 animate-pulse scale-100"
            )}
          />

          <div
            className={cn(
              "relative flex h-20 w-20 items-center justify-center rounded-3xl border transition-all duration-300 shadow-xl",
              isFinished
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500"
                : isFailed
                ? "border-destructive/50 bg-destructive/10 text-destructive"
                : "border-primary/40 liquid-glass text-primary"
            )}
          >
            {isFinished ? (
              <CheckCircle2 className="h-10 w-10 animate-scale-in" />
            ) : isFailed ? (
              <AlertCircle className="h-10 w-10 animate-scale-in" />
            ) : (
              <UploadCloud className="h-9 w-9 animate-bounce" />
            )}
          </div>
        </div>

        {/* Status Texts */}
        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-base font-bold text-foreground sm:text-lg">
            {isFailed ? "Dispatch Unsuccessful" : current.label}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {isFailed && errorMessage ? errorMessage : current.subtext}
          </p>
        </div>

        {/* Step Progression Indicators */}
        <div className="flex w-full items-center justify-center gap-2 pt-2">
          {(["uploading", "processing", "validating", "completed"] as const).map((s, idx) => {
            const stepOrder = ["uploading", "processing", "validating", "completed"];
            const currentIdx = stepOrder.indexOf(step);
            const thisIdx = idx;
            const isPassed = currentIdx >= thisIdx;
            const isCurrent = step === s;

            return (
              <div key={s} className="flex items-center gap-1.5">
                <div
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    isCurrent
                      ? "w-8 bg-primary shadow-sm shadow-primary/50"
                      : isPassed
                      ? "w-4 bg-emerald-500/70"
                      : "w-2 bg-muted-foreground/30"
                  )}
                />
              </div>
            );
          })}
        </div>

        {inProgress && (
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold text-primary">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>SECURE QUANTUM TRANSMISSION</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
