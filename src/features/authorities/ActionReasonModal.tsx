import * as React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, FileText } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { AuthorityActionType } from "./types";

interface ActionReasonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetId: string;
  targetType: "Alert" | "Report";
  action: AuthorityActionType;
  actionLabel: string;
  onConfirm: (reason: string) => void;
}

export function ActionReasonModal({
  open,
  onOpenChange,
  targetId,
  targetType,
  action,
  actionLabel,
  onConfirm,
}: ActionReasonModalProps) {
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    setReason("");
    setError("");
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || reason.trim().length < 5) {
      setError("Please provide a valid action reason (at least 5 characters)");
      return;
    }
    onConfirm(reason.trim());
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={`${actionLabel} - ${targetId}`}
      description={`Authority Action Confirmation • Required for immutable EOC audit log entry.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-1 text-xs">
          <div className="flex items-center justify-between font-mono font-bold text-foreground">
            <span>Target: {targetType} #{targetId}</span>
            <span className="text-primary uppercase font-bold">{action.replace("_", " ")}</span>
          </div>
          <p className="text-muted-foreground">Authorized Officer: Commander A. Sharma (NDMA Operations Cell)</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-primary" />
            Mandatory Action Reason / Directive Notes *
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Ground satellite pass corroborated radar reflectivity; field team dispatched to site."
            className="w-full rounded-lg border border-border bg-input p-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            autoFocus
          />
          {error && <p className="text-xs font-semibold text-severity-critical">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="default" size="sm" className="gap-2 gradient-saffron">
            <CheckCircle2 className="h-4 w-4" />
            Confirm Action & Log Audit
          </Button>
        </div>
      </form>
    </Modal>
  );
}
