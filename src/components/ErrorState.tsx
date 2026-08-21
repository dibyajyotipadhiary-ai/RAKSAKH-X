import { AlertTriangle, RefreshCw, ServerOff, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ─────────────────────────────────────────────────────────────────────────────
// ErrorState
// ─────────────────────────────────────────────────────────────────────────────

type ErrorType = "generic" | "network" | "not-found" | "server" | "permission";

interface ErrorStateProps {
  type?: ErrorType;
  title?: string;
  description?: string;
  error?: Error | string | null;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  compact?: boolean;
}

const ERROR_CONFIGS: Record<ErrorType, {
  Icon: React.ElementType;
  defaultTitle: string;
  defaultDesc: string;
  iconCls: string;
}> = {
  generic:     { Icon: AlertTriangle, defaultTitle: "Something went wrong",  defaultDesc: "An unexpected error occurred. Please try again.",                       iconCls: "text-severity-critical bg-severity-critical-bg" },
  network:     { Icon: WifiOff,       defaultTitle: "No connection",         defaultDesc: "Check your internet connection and try again.",                         iconCls: "text-severity-high bg-severity-high-bg" },
  "not-found": { Icon: AlertTriangle, defaultTitle: "Data not found",        defaultDesc: "The requested resource could not be found or has been removed.",        iconCls: "text-severity-moderate bg-severity-moderate-bg" },
  server:      { Icon: ServerOff,     defaultTitle: "Server error",          defaultDesc: "The server encountered an error. Our team has been notified.",           iconCls: "text-severity-critical bg-severity-critical-bg" },
  permission:  { Icon: AlertTriangle, defaultTitle: "Access denied",         defaultDesc: "You do not have permission to view this data.",                          iconCls: "text-muted-foreground bg-muted" },
};

function ErrorState({
  type = "generic", title, description, error,
  onRetry, retryLabel = "Try again",
  className, compact,
}: ErrorStateProps) {
  const config = ERROR_CONFIGS[type];
  const Icon = config.Icon;

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-muted/20 text-center",
        compact ? "min-h-[160px] p-6" : "min-h-[300px] p-10",
        className,
      )}
    >
      <div className={cn("flex h-14 w-14 items-center justify-center rounded-2xl", config.iconCls)}>
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>

      <div className="space-y-1.5 max-w-sm">
        <h3 className="text-base font-semibold text-foreground">{title ?? config.defaultTitle}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description ?? config.defaultDesc}
        </p>
      </div>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export { ErrorState };
