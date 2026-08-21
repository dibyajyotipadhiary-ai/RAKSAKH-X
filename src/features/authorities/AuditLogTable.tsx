import * as React from "react";
import { ShieldCheck, User, Clock, FileText, Filter, Search } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { SearchBar } from "@/components/ui/search-bar";
import type { AuditLogEntry } from "./types";

interface AuditLogTableProps {
  logs: AuditLogEntry[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredLogs = React.useMemo(() => {
    if (!searchQuery.trim()) return logs;
    const q = searchQuery.toLowerCase();
    return logs.filter(
      (l) =>
        l.targetId.toLowerCase().includes(q) ||
        l.performedBy.toLowerCase().includes(q) ||
        l.actionLabel.toLowerCase().includes(q) ||
        l.reason.toLowerCase().includes(q),
    );
  }, [logs, searchQuery]);

  return (
    <Card className="border-border">
      <CardHeader className="border-b border-border/60 pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-base font-bold">Immutable Authority Audit Stream</CardTitle>
              <CardDescription className="text-xs">
                Real-time cryptographic verification log of all emergency officer directives
              </CardDescription>
            </div>
          </div>

          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search audit ID, officer, reason..."
              containerClassName="w-full"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No audit entries found.</div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-2 rounded-xl border border-border/70 bg-muted/20 p-4 transition-all hover:bg-muted/40"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-primary">{log.targetType} #{log.targetId}</span>
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary uppercase">
                    {log.actionLabel}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {log.timestamp}
                </span>
              </div>

              {/* Officers info */}
              <div className="text-xs space-y-0.5">
                <p className="text-muted-foreground">
                  Created by: <strong className="text-foreground">{log.createdBy}</strong>
                </p>
                <p className="text-muted-foreground">
                  Confirmed / Modified by: <strong className="text-primary font-semibold">{log.performedBy}</strong>
                </p>
              </div>

              {/* Reason box */}
              <div className="rounded-lg border border-border/50 bg-muted/40 p-2.5 text-xs text-foreground leading-relaxed">
                <strong className="text-primary font-semibold">Action Reason:</strong> {log.reason}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
