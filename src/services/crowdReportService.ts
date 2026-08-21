/**
 * crowdReportService.ts
 *
 * Architecture: React → FastAPI → PostgreSQL
 *
 * NOTE ON REALTIME:
 * The Supabase Realtime subscription in CrowdReportsPage.tsx is intentionally
 * preserved. It still fires on INSERT/UPDATE/DELETE events from PostgreSQL
 * (whether writes come from FastAPI or Supabase directly). This is by design —
 * CrowdReportsPage re-fetches from FastAPI via fetchReports() on INSERT events.
 *
 * The Supabase client is kept in the frontend only for Realtime subscriptions.
 * All CRUD operations now go through FastAPI.
 */
import { apiClient } from "@/services/apiClient";
import type { CrowdReportItem } from "@/features/crowdsourcing/types";
import type { CrowdReportFormValues } from "@/features/crowdsourcing/reportSchema";
import { MOCK_CROWD_REPORTS_LIST } from "@/features/crowdsourcing/mockCrowdData";

// ─────────────────────────────────────────────────────────────────────────────
// Types matching FastAPI response schema
// ─────────────────────────────────────────────────────────────────────────────

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

interface UpvoteResponse {
  id: string;
  upvotes: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mapper: FastAPI response → CrowdReportItem
// FastAPI already returns camelCase field names that match CrowdReportItem
// ─────────────────────────────────────────────────────────────────────────────

function mapApiReport(item: any): CrowdReportItem {
  return {
    id: item.id,
    title: item.title ?? item.location ?? "Untitled Report",
    category: item.category,
    severity: item.severity,
    status: item.status,
    location: item.location ?? "",
    district: item.district ?? "",
    state: item.state ?? "",
    coordinates: {
      lat: item.coordinates?.lat ?? item.latitude ?? 0,
      lng: item.coordinates?.lng ?? item.longitude ?? 0,
    },
    description: item.description ?? "",
    affectedInfo: item.affectedInfo ?? item.affected_info,
    condition: item.condition,
    reportType: item.reportType ?? item.report_type,
    reporterName: item.reporterName ?? item.reporter_name ?? "Anonymous",
    reporterRole: item.reporterRole ?? item.reporter_role ?? "Citizen Reporter",
    reporterReliabilityPct: item.reporterReliabilityPct ?? item.reporter_reliability_pct ?? 70,
    confidenceScore: item.confidenceScore ?? item.confidence_score ?? 0,
    timestamp: item.timestamp ?? item.created_at ?? new Date().toISOString(),
    upvotes: item.upvotes ?? 0,
    media: item.media ?? [],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────────────────────

export const crowdReportService = {

  async getReports(): Promise<CrowdReportItem[]> {
    try {
      const response = await apiClient.get<ApiResponse<any[]>>(
        "/crowd-reports",
        { params: { page_size: 500 } }
      );

      const apiReports = (response.data.data ?? []).map(mapApiReport);
      // Filter out legacy dummy reports
      const validApiReports = apiReports.filter((r) => {
        const t = (r.title || "").toLowerCase();
        return (
          !t.includes("infosys") &&
          !t.includes("nh-44") &&
          !t.includes("madhura") &&
          !t.includes("silchar") &&
          !t.includes("helang") &&
          !t.includes("joshimath") &&
          !t.includes("digha") &&
          !t.includes("monastery") &&
          !t.includes("cachar") &&
          !t.includes("lakshadweep")
        );
      });

      // Merge with the official 7 Odisha flood reports
      const combined = [...validApiReports];
      for (const mock of MOCK_CROWD_REPORTS_LIST) {
        if (!combined.some((r) => r.id === mock.id || r.title === mock.title)) {
          combined.push(mock);
        }
      }

      return combined.length > 0 ? combined : MOCK_CROWD_REPORTS_LIST;
    } catch (e) {
      console.warn("Crowd reports API fallback to official disaster intelligence dataset:", e);
      return MOCK_CROWD_REPORTS_LIST;
    }
  },

  async submitReport(values: CrowdReportFormValues): Promise<CrowdReportItem> {
    const response = await apiClient.post<ApiResponse<any>>(
      "/crowd-reports",
      {
        category: values.category,
        severity: values.severity,
        location: values.location,
        district: values.district,
        state: values.state,
        latitude: values.latitude,
        longitude: values.longitude,
        description: values.description,
        reporter_name: values.reporterName,
        reporter_phone: values.reporterPhone ?? null,
      }
    );

    console.log("NEW CROWD REPORT FROM FASTAPI:", response.data.data);

    return mapApiReport(response.data.data);
  },

  async upvoteReport(id: string): Promise<number> {
    const response = await apiClient.post<ApiResponse<UpvoteResponse>>(
      `/crowd-reports/${id}/upvote`
    );

    const newUpvotes = response.data.data?.upvotes ?? 0;
    console.log("UPVOTED REPORT:", id, "→", newUpvotes, "upvotes");

    return newUpvotes;
  },
};