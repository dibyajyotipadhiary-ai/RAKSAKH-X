import * as React from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToastStore, type ToastItem, type ToastVariant } from "@/stores/toastStore";

// ─────────────────────────────────────────────────────────────────────────────
// Variant config
// ─────────────────────────────────────────────────────────────────────────────

const VARIANT_CONFIG: Record<ToastVariant, {
  icon: React.ElementType;
  containerCls: string;
  iconCls: string;
}> = {
  default: {
    icon: Info,
    containerCls: "border-border bg-card",
    iconCls: "text-muted-foreground",
  },
  success: {
    icon: CheckCircle2,
    containerCls: "border-severity-low-border bg-card",
    iconCls: "text-severity-low",
  },
  warning: {
    icon: AlertTriangle,
    containerCls: "border-severity-moderate-border bg-card",
    iconCls: "text-severity-moderate",
  },
  error: {
    icon: XCircle,
    containerCls: "border-severity-critical-border bg-card",
    iconCls: "text-severity-critical",
  },
  info: {
    icon: Info,
    containerCls: "border-severity-info-border bg-card",
    iconCls: "text-severity-info",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Single Toast
// ─────────────────────────────────────────────────────────────────────────────

interface ToastComponentProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

function ToastComponent({ toast: t, onDismiss }: ToastComponentProps) {
  const [visible, setVisible] = React.useState(true);
  const config = VARIANT_CONFIG[t.variant];
  const Icon = config.icon;

  // Auto-dismiss
  React.useEffect(() => {
    if (t.persistent) return;
    const hide = setTimeout(() => setVisible(false), t.duration - 300);
    const remove = setTimeout(() => onDismiss(t.id), t.duration);
    return () => { clearTimeout(hide); clearTimeout(remove); };
  }, [t.duration, t.id, t.persistent, onDismiss]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-xl",
        "transition-all duration-300",
        config.containerCls,
        visible ? "animate-fade-in opacity-100" : "opacity-0 translate-y-2",
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", config.iconCls)} aria-hidden="true" />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{t.title}</p>
        {t.description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>
        )}
      </div>

      <button
        onClick={() => { setVisible(false); setTimeout(() => onDismiss(t.id), 300); }}
        className={cn(
          "shrink-0 rounded-md p-0.5 text-muted-foreground",
          "hover:bg-accent hover:text-foreground transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toaster — mounts in AppLayout
// ─────────────────────────────────────────────────────────────────────────────

export function Toaster() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <ToastComponent key={t.id} toast={t} onDismiss={removeToast} />
      ))}
    </div>
  );
}

export { ToastComponent };
