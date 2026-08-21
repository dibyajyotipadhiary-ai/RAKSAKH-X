import * as React from "react";
import {
  Eye,
  Radio,
  ShieldCheck,
  Clock,
  MapPin,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import type { CrowdReportItem } from "./types";
import { toast } from "@/stores/toastStore";

interface CrowdContextMenuProps {
  report: CrowdReportItem | null;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onInspect: (report: CrowdReportItem) => void;
  onOpenMap: (report: CrowdReportItem) => void;
  onStatusChange?: (reportId: string, status: "verified" | "under_review") => void;
}

export function CrowdContextMenu({
  report,
  position,
  onClose,
  onInspect,
  onOpenMap,
  onStatusChange,
}: CrowdContextMenuProps) {
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  // Close on outside click
  React.useEffect(() => {
    if (!position) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const handleScroll = () => {
      onClose();
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [position, onClose]);

  if (!report || !position) return null;

  // Clamp position to viewport bounds
  const menuWidth = 240;
  const menuHeight = 260;
  const clampedX = Math.min(position.x, window.innerWidth - menuWidth - 10);
  const clampedY = Math.min(position.y, window.innerHeight - menuHeight - 10);

  const handleCopyId = () => {
    navigator.clipboard.writeText(report.id);
    setCopied(true);
    toast.success("Copied Report ID", { description: report.id });
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 400);
  };

  return (
    <div
      ref={menuRef}
      className="crowd-context-menu"
      style={{
        left: `${clampedX}px`,
        top: `${clampedY}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-3 py-1.5 border-b border-[#85431E]/20 mb-1">
        <p className="text-[10px] font-mono font-bold text-[#85431E] uppercase tracking-wider">
          Intelligence Actions
        </p>
        <p className="text-[11px] font-bold text-[#111111] truncate">{report.title}</p>
      </div>

      <button
        type="button"
        className="crowd-context-menu-item"
        onClick={() => {
          onInspect(report);
          onClose();
        }}
      >
        <Eye className="h-3.5 w-3.5 text-[#85431E]" />
        <span>Inspect Report</span>
      </button>

      <button
        type="button"
        className="crowd-context-menu-item"
        onClick={() => {
          onOpenMap(report);
          onClose();
        }}
      >
        <MapPin className="h-3.5 w-3.5 text-[#85431E]" />
        <span>Open Location in Map</span>
      </button>

      <div className="crowd-context-menu-divider" />

      <button
        type="button"
        className="crowd-context-menu-item"
        onClick={() => {
          if (onStatusChange) onStatusChange(report.id, "verified");
          toast.success("Report Verified", { description: `${report.title} marked verified.` });
          onClose();
        }}
      >
        <ShieldCheck className="h-3.5 w-3.5 text-[#166534]" />
        <span>Verify Report</span>
      </button>

      <button
        type="button"
        className="crowd-context-menu-item"
        onClick={() => {
          if (onStatusChange) onStatusChange(report.id, "under_review");
          toast.info("Report Flagged for Review", { description: `${report.title} marked under review.` });
          onClose();
        }}
      >
        <Clock className="h-3.5 w-3.5 text-[#1E3A8A]" />
        <span>Mark Under Review</span>
      </button>

      <div className="crowd-context-menu-divider" />

      <button type="button" className="crowd-context-menu-item" onClick={handleCopyId}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-[#166534]" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-[#85431E]" />
        )}
        <span>{copied ? "Copied!" : `Copy Report ID (${report.id})`}</span>
      </button>
    </div>
  );
}
