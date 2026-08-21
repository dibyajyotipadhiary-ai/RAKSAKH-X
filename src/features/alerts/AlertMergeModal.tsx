import * as React from "react";
import { Layers, ShieldAlert, CheckCircle2, ArrowRight } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/ui/badge";
import type { DetailedAlert } from "./types";

interface AlertMergeModalProps {
  selectedAlerts: DetailedAlert[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmMerge: (mergedTitle: string, selectedIds: string[]) => void;
  isMerging?: boolean;
}

export function AlertMergeModal({
  selectedAlerts,
  open,
  onOpenChange,
  onConfirmMerge,
  isMerging = false,
}: AlertMergeModalProps) {
  const [mergedTitle, setMergedTitle] = React.useState("");

  React.useEffect(() => {
    if (selectedAlerts.length > 0) {
      const primary = selectedAlerts[0];
      setMergedTitle(`Unified Alert: ${primary.hazardType.toUpperCase()} Event in ${primary.state}`);
    }
  }, [selectedAlerts]);

  if (selectedAlerts.length === 0) return null;

  const isSubmitDisabled = isMerging || !mergedTitle.trim() || selectedAlerts.length < 2;

  return (
    <Modal
      open={open}
      onOpenChange={(isOpen) => {
        if (!isMerging) {
          onOpenChange(isOpen);
        }
      }}
      size="lg"
      title="Merge Multi-Signal Observations"
      description="Combine selected alerts into a single consolidated national emergency event."
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={isMerging}
            onClick={() => onOpenChange(false)}
            className="rounded-xl font-semibold"
          >
            Cancel
          </Button>
          <Button
            variant="default"
            size="sm"
            disabled={isSubmitDisabled}
            onClick={() => {
              onConfirmMerge(mergedTitle.trim(), selectedAlerts.map((a) => a.id));
            }}
            className="gap-2 gradient-saffron rounded-xl font-bold"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isMerging ? "Merging Signals…" : `Consolidate ${selectedAlerts.length} Signals`}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Title Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground">Merged Event Title</label>
          <input
            type="text"
            value={mergedTitle}
            onChange={(e) => setMergedTitle(e.target.value)}
            className="w-full h-10 rounded-xl border border-border/80 liquid-glass-subtle px-3.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
          />
        </div>

        {/* Selected Items List */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Observations to consolidate ({selectedAlerts.length})
          </p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {selectedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <SeverityBadge severity={alert.severity} size="sm" />
                  <div>
                    <p className="font-bold text-foreground">{alert.title}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{alert.state} • {alert.issuedBy}</p>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold text-muted-foreground shrink-0">{alert.id}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-severity-info-border/40 bg-severity-info-bg/20 p-3.5 text-xs text-muted-foreground leading-relaxed font-medium">
          <strong className="text-severity-info font-bold">Note:</strong> Merging combines confidence scores, cross-verifies evidence timelines, and unifies response directives for operational teams.
        </div>
      </div>
    </Modal>
  );
}

