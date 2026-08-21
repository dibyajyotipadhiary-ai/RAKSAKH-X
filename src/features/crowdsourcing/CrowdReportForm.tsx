import * as React from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Waves, Flame, Activity, Construction, Building, AlertTriangle,
  CloudRain, Zap, HelpCircle, Navigation, Upload, Camera, Video,
  CheckCircle2, Loader2, MapPin,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { crowdReportSchema, type CrowdReportFormValues } from "./reportSchema";
import { INDIAN_STATES } from "@/data/constants";
import { crowdReportService } from "@/services/crowdReportService";
import { toast } from "@/stores/toastStore";
import { useUserLocation } from "@/hooks/useUserLocation";
import type { CrowdReportCategory } from "./types";

interface CrowdReportFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  initialPhoto?: string | null;
  onOpenCamera?: () => void;
}

const CATEGORY_ITEMS: { value: CrowdReportCategory; label: string; icon: React.ElementType }[] = [
  { value: "flood", label: "Flood", icon: Waves },
  { value: "fire", label: "Fire", icon: Flame },
  { value: "earthquake", label: "Earthquake", icon: Activity },
  { value: "road_blockage", label: "Road Blockage", icon: Construction },
  { value: "building_damage", label: "Building Damage", icon: Building },
  { value: "bridge_damage", label: "Bridge Damage", icon: Construction },
  { value: "landslide", label: "Landslide", icon: AlertTriangle },
  { value: "cyclone_damage", label: "Cyclone Damage", icon: CloudRain },
  { value: "power_failure", label: "Power Failure", icon: Zap },
  { value: "other", label: "Other", icon: HelpCircle },
];

export function CrowdReportForm({
  open,
  onOpenChange,
  onSuccess,
  initialPhoto,
  onOpenCamera,
}: CrowdReportFormProps) {
  const [isLocating, setIsLocating] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [attachedPhoto, setAttachedPhoto] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initialPhoto) {
      setAttachedPhoto(initialPhoto);
    }
  }, [initialPhoto]);

  const userLocation = useUserLocation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CrowdReportFormValues>({
    resolver: zodResolver(crowdReportSchema) as any,
    defaultValues: {
      category: "flood",
      severity: "high",
      location: userLocation.areaInfo?.locality || "",
      district: userLocation.areaInfo?.district || "",
      state: userLocation.areaInfo?.state || "Odisha",
      latitude: userLocation.coords ? Number(userLocation.coords.latitude.toFixed(4)) : 0,
      longitude: userLocation.coords ? Number(userLocation.coords.longitude.toFixed(4)) : 0,
      description: "",
      reporterName: "",
    },
  });

  // Sync real device location on mount or when location changes
  React.useEffect(() => {
    if (open && userLocation.coords) {
      setValue("latitude", Number(userLocation.coords.latitude.toFixed(4)));
      setValue("longitude", Number(userLocation.coords.longitude.toFixed(4)));
      if (userLocation.areaInfo) {
        if (userLocation.areaInfo.district) setValue("district", userLocation.areaInfo.district);
        if (userLocation.areaInfo.state) setValue("state", userLocation.areaInfo.state);
        if (userLocation.areaInfo.locality && !watch("location")) {
          setValue("location", userLocation.areaInfo.locality);
        }
      }
    }
  }, [open, userLocation.coords, userLocation.areaInfo, setValue]);

  const selectedCategory = watch("category");
  const selectedSeverity = watch("severity");

  // GPS Auto locate using real device location service
  const handleAutoLocate = async () => {
    setIsLocating(true);
    const success = await userLocation.requestLocation(true);
    if (success && userLocation.coords) {
      setValue("latitude", Number(userLocation.coords.latitude.toFixed(4)));
      setValue("longitude", Number(userLocation.coords.longitude.toFixed(4)));
      if (userLocation.areaInfo?.district) setValue("district", userLocation.areaInfo.district);
      if (userLocation.areaInfo?.state) setValue("state", userLocation.areaInfo.state);
      if (userLocation.areaInfo?.locality) setValue("location", userLocation.areaInfo.locality);
    }
    setIsLocating(false);
  };

  const onSubmit: SubmitHandler<CrowdReportFormValues> = async (values) => {
    setIsSubmitting(true);
    try {
      await crowdReportService.submitReport(values);
      setIsSubmitting(false);
      toast.success("Crowd Report Submitted", {
        description: "Your report has been queued for validation by EOC field controllers.",
      });
      reset();
      setAttachedPhoto(null);
      onOpenChange(false);
      onSuccess();
    } catch (e) {
      setIsSubmitting(false);
      toast.error("Failed to submit report");
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Submit Field Hazard Report"
      description="Report live observations directly to the National Disaster Intelligence Grid."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* 1. Hazard Category Grid */}
        <div className="space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-[#34150F]">
            1. Select Hazard Type *
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CATEGORY_ITEMS.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.value;

              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setValue("category", cat.value)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center text-xs transition-all ${
                    isSelected
                      ? "border-[#85431E] bg-[#85431E]/25 text-[#111111] font-black ring-1 ring-[#85431E] shadow-xs"
                      : "border-[#85431E]/35 bg-[#85431E]/12 text-[#2E120D] hover:border-[#85431E]/60 hover:bg-[#85431E]/20"
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#85431E]" />
                  <span className="text-[11px] leading-tight font-bold">{cat.label}</span>
                </button>
              );
            })}
          </div>
          {errors.category && <p className="text-xs text-severity-critical font-bold">{errors.category.message}</p>}
        </div>

        {/* 2. Severity Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-[#34150F]">
            2. Observed Severity *
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { val: "critical", label: "Critical", cls: "border-severity-critical text-severity-critical" },
              { val: "high", label: "High", cls: "border-severity-high text-severity-high" },
              { val: "medium", label: "Moderate", cls: "border-severity-moderate text-severity-moderate" },
              { val: "low", label: "Normal", cls: "border-severity-low text-severity-low" },
            ].map((sev) => (
              <button
                key={sev.val}
                type="button"
                onClick={() => setValue("severity", sev.val as any)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-black transition-all ${
                  selectedSeverity === sev.val
                    ? `${sev.cls} bg-[#85431E]/25 ring-1 ring-current shadow-xs`
                    : "border-[#85431E]/35 bg-[#85431E]/12 text-[#2E120D] hover:border-[#85431E]/60 hover:bg-[#85431E]/20"
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Location & GPS */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">Landmark / Specific Location *</label>
            <input
              type="text"
              {...register("location")}
              placeholder="e.g. Balasore Town Road / Baitarani Basin"
              className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-3 text-xs font-bold text-[#111111] placeholder:text-[#34150F]/70 focus:outline-none focus:ring-2 focus:ring-[#85431E]"
            />
            {errors.location && <p className="text-xs text-severity-critical font-bold">{errors.location.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">District *</label>
            <input
              type="text"
              {...register("district")}
              placeholder="e.g. Balasore"
              className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-3 text-xs font-bold text-[#111111] placeholder:text-[#34150F]/70 focus:outline-none focus:ring-2 focus:ring-[#85431E]"
            />
            {errors.district && <p className="text-xs text-severity-critical font-bold">{errors.district.message}</p>}
          </div>
        </div>

        {/* State & GPS Auto-Locate */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">State *</label>
            <select
              {...register("state")}
              className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-2 text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#85431E]"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s.code} value={s.name} className="bg-[#D49D60] text-[#111111] font-bold">{s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">Latitude</label>
            <input
              type="number"
              step="0.0001"
              {...register("latitude")}
              className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-3 text-xs font-mono font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#85431E]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">Longitude</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                step="0.0001"
                {...register("longitude")}
                className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-3 text-xs font-mono font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#85431E]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoLocate}
                disabled={isLocating}
                className="shrink-0 border-[#85431E]/40 bg-[#85431E]/15 hover:bg-[#85431E]/25 text-[#85431E]"
                title="Get current GPS coordinates"
              >
                {isLocating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4 text-[#85431E]" />}
              </Button>
            </div>
          </div>
        </div>

        {/* 4. Description */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-[#2E120D]">Observation Description *</label>
          <textarea
            rows={3}
            {...register("description")}
            placeholder="Describe what you observed (water depth, road blockage extent, structural damage, trapped persons...)"
            className="w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 p-3 text-xs font-bold text-[#111111] placeholder:text-[#34150F]/70 focus:outline-none focus:ring-2 focus:ring-[#85431E]"
          />
          {errors.description && <p className="text-xs text-severity-critical font-bold">{errors.description.message}</p>}
        </div>

        {/* 5. Reporter Name & Media Slot */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2E120D]">Reporter Name / Call Sign *</label>
            <input
              type="text"
              {...register("reporterName")}
              placeholder="Your full name or volunteer ID"
              className="h-9 w-full rounded-lg border border-[#85431E]/45 bg-[#85431E]/18 px-3 text-xs font-bold text-[#111111] placeholder:text-[#34150F]/70 focus:outline-none focus:ring-2 focus:ring-[#85431E]"
            />
            {errors.reporterName && <p className="text-xs text-severity-critical font-bold">{errors.reporterName.message}</p>}
          </div>

          {/* Media Attach Slot */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Field Photographic Proof</label>
            {attachedPhoto ? (
              <div className="flex items-center justify-between rounded-xl border border-[#166534]/50 bg-[#14532D]/10 p-2 text-xs">
                <div className="flex items-center gap-2">
                  <img
                    src={attachedPhoto}
                    alt="Attached Evidence"
                    className="h-10 w-10 rounded-lg object-cover border border-[#166534]/40"
                  />
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#14532D] flex items-center gap-1 uppercase tracking-wider">
                      <CheckCircle2 className="h-3 w-3 text-[#166534]" />
                      FIELD EVIDENCE ATTACHED
                    </span>
                    <span className="text-[11px] text-[#2E120D] font-bold">1 Optical Proof Ready</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedPhoto(null)}
                  className="text-[10px] font-bold text-[#991B1B] hover:underline px-2 py-1"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex h-9 items-center justify-between rounded-lg border border-dashed border-[#85431E]/40 bg-[#85431E]/8 px-3 text-xs text-[#2E120D]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Camera className="h-3.5 w-3.5 text-[#85431E]" />
                  Capture / Attach Photo
                </span>
                <div className="flex items-center gap-1">
                  {onOpenCamera && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={onOpenCamera}
                      className="text-xs font-bold text-[#85431E] hover:bg-[#85431E]/15 h-7 px-2"
                    >
                      Open Camera
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-[#85431E]/20 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs text-[#2E120D] border-[#85431E]/30"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={isSubmitting}
            className="crowd-inspect-btn gap-2 text-xs font-black tracking-wider uppercase h-9 px-4"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Submit Field Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}