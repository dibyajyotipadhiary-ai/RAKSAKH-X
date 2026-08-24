import * as React from "react";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Users,
  Share2,
  Copy,
  MessageCircle,
  Phone,
  PhoneCall,
  Mail,
  ExternalLink,
  Navigation,
  Check,
  Plus,
  Trash2,
  X,
  AlertTriangle,
  Radio,
  Clock,
  Compass,
  Sparkles,
  HeartHandshake,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserLocation, calculateHaversineKm } from "@/hooks/useUserLocation";
import type { DashboardAlert } from "@/data/mockDashboardData";
import { toast } from "@/stores/toastStore";

export interface FamilyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

const STORAGE_KEY = "rakshak_family_contacts";

function getStoredContacts(): FamilyContact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredContacts(contacts: FamilyContact[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.warn("Failed to persist family contacts to localStorage", e);
  }
}

function useAnimatedCounter(target: number, durationMs = 1100) {
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = current;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / durationMs, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(startValue + (target - startValue) * ease));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [target, durationMs]);

  return current;
}

interface FamilySafetyRiskPanelProps {
  alerts?: DashboardAlert[];
  className?: string;
}

export function FamilySafetyRiskPanel({ alerts = [], className = "" }: FamilySafetyRiskPanelProps) {
  const navigate = useNavigate();
  const userLocation = useUserLocation();

  // Family Contacts State
  const [contacts, setContacts] = React.useState<FamilyContact[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [copiedSuccess, setCopiedSuccess] = React.useState(false);
  const [shareFeedback, setShareFeedback] = React.useState<string | null>(null);

  // Form state for adding a family contact
  const [newContactName, setNewContactName] = React.useState("");
  const [newContactRelation, setNewContactRelation] = React.useState("Spouse");
  const [newContactPhone, setNewContactPhone] = React.useState("");
  const [newContactEmail, setNewContactEmail] = React.useState("");

  // Load saved contacts on mount
  React.useEffect(() => {
    setContacts(getStoredContacts());
  }, []);

  const hasRealCoords =
    userLocation.coords !== null &&
    typeof userLocation.coords.latitude === "number" &&
    typeof userLocation.coords.longitude === "number";

  const lat = userLocation.coords?.latitude;
  const lng = userLocation.coords?.longitude;
  const areaName =
    userLocation.areaInfo?.locality && userLocation.areaInfo?.district
      ? `${userLocation.areaInfo.locality}, ${userLocation.areaInfo.district}`
      : userLocation.areaInfo?.formattedAddress ||
        (hasRealCoords ? `${lat?.toFixed(4)}°N, ${lng?.toFixed(4)}°E` : "Location Unset");

  const stateName = userLocation.areaInfo?.state || "National Region";

  // Dynamic Risk Level Calculation based on nearest alerts
  const riskAssessment = React.useMemo(() => {
    if (!hasRealCoords || !lat || !lng) {
      return {
        level: "MODERATE" as const,
        score: 42,
        isSimulation: true,
        summary: "Standard safety vigilance advised across regional sectors.",
        nearestEventName: "Regional Advisory",
        distanceKm: null,
      };
    }

    const validAlerts = alerts.filter(
      (a) => a && a.coordinates && typeof a.coordinates.lat === "number" && typeof a.coordinates.lng === "number"
    );

    if (validAlerts.length === 0) {
      return {
        level: "LOW" as const,
        score: 18,
        isSimulation: false,
        summary: "No immediate high-severity hazard events detected in your direct vicinity.",
        nearestEventName: "Clear Sector",
        distanceKm: null,
      };
    }

    let minDistance = Infinity;
    let closestAlert: DashboardAlert | null = null;

    for (const a of validAlerts) {
      const dist = calculateHaversineKm(lat, lng, a.coordinates.lat, a.coordinates.lng);
      if (dist < minDistance) {
        minDistance = dist;
        closestAlert = a;
      }
    }

    if (minDistance < 25) {
      const isCritical = (closestAlert?.severity || "").toLowerCase() === "critical";
      return {
        level: isCritical ? ("CRITICAL" as const) : ("HIGH" as const),
        score: isCritical ? 92 : 78,
        isSimulation: false,
        summary: `Active hazard "${closestAlert?.title || "Severe Alert"}" detected within ${Math.round(minDistance)} km.`,
        nearestEventName: closestAlert?.title || "Local Alert",
        distanceKm: Math.round(minDistance),
      };
    } else if (minDistance < 75) {
      return {
        level: "MODERATE" as const,
        score: 54,
        isSimulation: false,
        summary: `Secondary alert zone active ${Math.round(minDistance)} km away (${closestAlert?.title || "Regional Warning"}).`,
        nearestEventName: closestAlert?.title || "Regional Warning",
        distanceKm: Math.round(minDistance),
      };
    } else {
      return {
        level: "LOW" as const,
        score: 22,
        isSimulation: false,
        summary: `Nearest active event is ${Math.round(minDistance)} km away. Your current perimeter is clear.`,
        nearestEventName: closestAlert?.title || "Clear",
        distanceKm: Math.round(minDistance),
      };
    }
  }, [hasRealCoords, lat, lng, alerts]);

  // Map Navigation
  const handleViewOnLiveMap = () => {
    if (hasRealCoords) {
      navigate("/live-map", {
        state: { centerLat: lat, centerLng: lng, zoom: 12 },
      });
      toast.info("Navigating to Live Map", {
        description: `Centered on your live coordinates: ${lat?.toFixed(4)}°N, ${lng?.toFixed(4)}°E`,
      });
    } else {
      userLocation.requestLocation(true).then((success) => {
        if (success) {
          navigate("/live-map");
        } else {
          navigate("/live-map");
        }
      });
    }
  };

  // Generate location share text
  const getShareMessage = () => {
    const locText = hasRealCoords
      ? `${areaName} (Lat: ${lat?.toFixed(5)}, Lng: ${lng?.toFixed(5)})`
      : "Current Region (Pending GPS Fix)";
    const mapUrl = hasRealCoords
      ? `https://www.google.com/maps?q=${lat},${lng}`
      : "https://rakshak-x.gov.in";
    return `🚨 RAKSHAK-X FAMILY SAFETY UPDATE\n\n📍 My Live Location: ${locText}\n🛡️ Current Risk Level: ${riskAssessment.level} (${riskAssessment.isSimulation ? "Simulation Mode" : "Live Assessed"})\n🕒 Status Time: ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}\n🔗 View on Live Map: ${mapUrl}\n\n[Shared via Rakshak-X Citizen Safety]`;
  };

  // 1. WhatsApp Sharing
  const handleShareWhatsApp = (phone?: string) => {
    const message = encodeURIComponent(getShareMessage());
    const targetUrl = phone
      ? `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${message}`
      : `https://api.whatsapp.com/send?text=${message}`;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
    setShareFeedback("LOCATION LINK READY TO SHARE");
    toast.success("WhatsApp Sharing Interface Opened", {
      description: "Location link prepared for your family contact.",
    });
  };

  // 2. SMS Sharing
  const handleShareSms = (phone?: string) => {
    const message = encodeURIComponent(getShareMessage());
    const smsUrl = phone ? `sms:${phone}?body=${message}` : `sms:?body=${message}`;
    window.location.href = smsUrl;
    setShareFeedback("LOCATION LINK READY TO SHARE");
    toast.success("SMS Messaging Interface Opened", {
      description: "Live safety coordinates ready to dispatch.",
    });
  };

  // 3. Email Sharing
  const handleShareEmail = (email?: string) => {
    const subject = encodeURIComponent(`Emergency Safety Location Update: ${areaName}`);
    const body = encodeURIComponent(getShareMessage());
    const mailtoUrl = email
      ? `mailto:${email}?subject=${subject}&body=${body}`
      : `mailto:?subject=${subject}&body=${body}`;
    window.location.href = mailtoUrl;
    setShareFeedback("LOCATION LINK READY TO SHARE");
    toast.success("Email Client Opened", {
      description: "Safety status and map link formatted.",
    });
  };

  // 4. Phone Call Action
  const handleCallAction = (phone?: string) => {
    const targetPhone = phone || (contacts.length > 0 ? contacts[0].phone : "112");
    window.location.href = `tel:${targetPhone.replace(/[^0-9+]/g, "")}`;
    setShareFeedback("EMERGENCY CALL INITIATED");
    toast.info("Connecting Emergency Call", {
      description: `Dialing: ${targetPhone}`,
    });
  };

  // Copy Location Action
  const handleCopyLocation = async () => {
    try {
      await navigator.clipboard.writeText(getShareMessage());
      setCopiedSuccess(true);
      setShareFeedback("LOCATION LINK READY TO SHARE");
      toast.success("Location Copied to Clipboard", {
        description: "Ready to paste into WhatsApp, SMS, or Telegram.",
      });
      setTimeout(() => setCopiedSuccess(false), 3000);
    } catch {
      toast.error("Failed to copy", { description: "Please copy coordinates manually." });
    }
  };

  // Add Family Contact
  const handleAddContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) {
      toast.error("Required Details Missing", { description: "Please enter both a name and phone number." });
      return;
    }

    const newContact: FamilyContact = {
      id: "fam_" + Date.now(),
      name: newContactName.trim(),
      relationship: newContactRelation,
      phone: newContactPhone.trim(),
      email: newContactEmail.trim() || undefined,
    };

    const updated = [...contacts, newContact];
    setContacts(updated);
    saveStoredContacts(updated);
    setNewContactName("");
    setNewContactPhone("");
    setNewContactEmail("");
    setIsAddModalOpen(false);

    toast.success("Family Contact Saved", {
      description: `${newContact.name} (${newContact.relationship}) added to your safety circle.`,
    });
  };

  const handleDeleteContact = (id: string, name: string) => {
    const updated = contacts.filter((c) => c.id !== id);
    setContacts(updated);
    saveStoredContacts(updated);
    toast.info("Contact Removed", { description: `${name} removed from your safety circle.` });
  };

  // Risk Color & Badge Logic
  const getRiskBadgeDetails = (level: string) => {
    switch (level) {
      case "CRITICAL":
        return {
          bg: "bg-[#8A2B18]/30",
          border: "border-[#8A2B18]",
          text: "text-black",
          dot: "bg-red-700",
          label: "CRITICAL RISK",
          progressColor: "bg-gradient-to-r from-[#BA7B3C] to-[#8A2B18]",
        };
      case "HIGH":
        return {
          bg: "bg-[#A65B20]/30",
          border: "border-[#A65B20]",
          text: "text-black",
          dot: "bg-amber-700",
          label: "ELEVATED RISK",
          progressColor: "bg-gradient-to-r from-[#D49D60] to-[#A65B20]",
        };
      case "MODERATE":
        return {
          bg: "bg-[#85431E]/20",
          border: "border-[#85431E]/60",
          text: "text-black",
          dot: "bg-[#85431E]",
          label: "MODERATE RISK",
          progressColor: "bg-gradient-to-r from-[#E8C89A] to-[#BA7B3C]",
        };
      default:
        return {
          bg: "bg-black/10",
          border: "border-black/30",
          text: "text-black",
          dot: "bg-emerald-800",
          label: "LOW / SAFE PERIMETER",
          progressColor: "bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C]",
        };
    }
  };

  const riskBadge = getRiskBadgeDetails(riskAssessment.level);
  const animatedScore = useAnimatedCounter(riskAssessment.score);

  return (
    <section
      aria-label="Family Safety & Risk Panel"
      className={`luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-6 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none transition-all duration-300 ${className}`}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      {/* =========================================================================
          PANEL HEADER: Main Heading + Live Location Status Indicator
         ========================================================================= */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] border border-black/30 shadow-md">
            <HeartHandshake className="h-6 w-6 text-black stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/75">
                CITIZEN RESILIENCE & PROTECTION
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
              <span className="text-[10px] font-bold text-black/80">SAFETY PORTAL</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-black uppercase leading-tight">
              FAMILY SAFETY & RISK
            </h2>
          </div>
        </div>

        {/* Live Location Status Indicator */}
        <div className="flex items-center gap-2">
          {hasRealCoords ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-700 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-800" />
              </span>
              <span className="text-[11px] font-black text-black tracking-wide uppercase">
                LIVE LOCATION ACTIVE
              </span>
            </div>
          ) : userLocation.isLoading ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-sm animate-pulse">
              <Radio className="h-3.5 w-3.5 text-black animate-spin" />
              <span className="text-[11px] font-black text-black tracking-wide uppercase">
                ACQUIRING GPS FIX...
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => userLocation.requestLocation(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-black/30 bg-black/10 hover:bg-black/15 transition-all shadow-xs cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-black" />
              <span className="text-[11px] font-black text-black tracking-wide uppercase">
                LOCATION UNAVAILABLE • TAP TO ACTIVATE
              </span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          MAIN 3-ZONE DESKTOP GRID (LEFT: Family Safety | CENTER: Current Location | RIGHT: My Risk Area)
          100% Solid Whisky-Sour Golden Glass — Zero White / Light-Blue Containers
         ========================================================================= */}
      <div className="relative z-10 mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* ──────────────────────────────────────────────────────────────────────
            ZONE 1 (LEFT): FAMILY SAFETY OVERVIEW & CONTACTS
           ────────────────────────────────────────────────────────────────────── */}
        <div className="luxury-lightning-card stagger-1 flex flex-col justify-between rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_8px_20px_rgba(80,40,15,0.15)] backdrop-blur-md">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-black stroke-[2.5]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-black">
                  FAMILY SAFETY
                </h3>
              </div>
              <span className="text-[10px] font-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 text-black">
                {contacts.length} {contacts.length === 1 ? "Contact" : "Contacts"}
              </span>
            </div>

            {/* Keep Your Family Connected text rendered directly on rich golden glass surface */}
            <p className="text-[11px] font-bold text-black leading-relaxed">
              Keep your family connected with your live safety location during hazard warnings.
            </p>

            {/* Saved Contacts List or Darker Transparent Golden Glass Inset */}
            <div className="mt-2 space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
              {contacts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/30 bg-black/10 p-3 text-center shadow-inner">
                  <p className="text-[11px] font-black text-black">NO FAMILY CONTACTS ADDED</p>
                  <p className="text-[10px] font-bold text-black/75 mt-0.5">
                    Add your trusted family members for 1-tap live broadcast.
                  </p>
                </div>
              ) : (
                contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-black/20 bg-black/10 px-2.5 py-1.5 shadow-2xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-black text-black truncate">{c.name}</p>
                      <p className="text-[9.5px] font-bold text-black/75 truncate">
                        {c.relationship} • {c.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(c.phone)}
                        title={`Send WhatsApp to ${c.name}`}
                        className="p-1 rounded-lg border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-black" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareSms(c.phone)}
                        title={`Send SMS to ${c.name}`}
                        className="p-1 rounded-lg border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer"
                      >
                        <Phone className="h-3.5 w-3.5 text-black" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteContact(c.id, c.name)}
                        title="Remove Contact"
                        className="p-1 rounded-lg border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-black" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-black/20 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="luxury-glass-button flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/35 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 px-3 py-2 text-xs font-black text-black shadow-xs transition-all cursor-pointer active:scale-98"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>ADD FAMILY CONTACT</span>
            </button>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────────────────────
            ZONE 2 (CENTER): EXACT LOCATION & DIRECT MAP CONNECTION
           ────────────────────────────────────────────────────────────────────── */}
        <div className="luxury-lightning-card stagger-2 flex flex-col justify-between rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_8px_20px_rgba(80,40,15,0.15)] backdrop-blur-md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-black stroke-[2.5]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-black">
                  CURRENT LOCATION
                </h3>
              </div>
              <span className="text-[10px] font-black text-black bg-black/10 px-2 py-0.5 rounded-md border border-black/20">
                {hasRealCoords ? "LIVE GEODESIC FIX" : "ESTIMATED REGION"}
              </span>
            </div>

            {/* Coordinates Display Grid in Darker Golden Glass Insets */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 shadow-inner">
                <span className="text-[9.5px] font-black uppercase tracking-wider text-black/75 block">
                  LATITUDE
                </span>
                <span className="text-sm font-black text-black tracking-tight font-mono">
                  {lat !== undefined ? `${lat.toFixed(5)}°N` : "28.6139°N"}
                </span>
              </div>
              <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 shadow-inner">
                <span className="text-[9.5px] font-black uppercase tracking-wider text-black/75 block">
                  LONGITUDE
                </span>
                <span className="text-sm font-black text-black tracking-tight font-mono">
                  {lng !== undefined ? `${lng.toFixed(5)}°E` : "77.2090°E"}
                </span>
              </div>
            </div>

            {/* Locality & Last Updated in Darker Golden Glass Inset */}
            <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 space-y-1 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] font-black uppercase tracking-wider text-black/75">
                  AREA / LOCALITY
                </span>
                <span className="text-[9px] font-black text-black bg-black/15 px-1.5 py-0.5 rounded border border-black/25">
                  {userLocation.accuracy ? `±${userLocation.accuracy}m GPS` : "Active Grid"}
                </span>
              </div>
              <p className="text-xs font-black text-black truncate">{areaName}</p>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-black pt-0.5">
                <Clock className="h-3 w-3 text-black stroke-[2.2]" />
                <span>
                  Last Updated:{" "}
                  {userLocation.lastUpdated
                    ? userLocation.lastUpdated.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                    : new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Live Map Connection Action */}
          <div className="mt-3 pt-3 border-t border-black/20 flex items-center gap-2">
            <button
              type="button"
              onClick={handleViewOnLiveMap}
              className="luxury-glass-button w-full inline-flex items-center justify-center gap-2 rounded-xl border border-black/40 bg-black text-[#E8C89A] hover:bg-black/90 px-4 py-2 text-xs font-black shadow-md transition-all cursor-pointer"
            >
              <Navigation className="h-4 w-4 stroke-[2.5]" />
              <span>VIEW ON LIVE MAP</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </button>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────────────────────
            ZONE 3 (RIGHT): MY RISK AREA & DYNAMIC RISK ASSESSMENT
           ────────────────────────────────────────────────────────────────────── */}
        <div className="luxury-lightning-card stagger-3 flex flex-col justify-between rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_8px_20px_rgba(80,40,15,0.15)] backdrop-blur-md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-black stroke-[2.5]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-black">
                  MY RISK AREA
                </h3>
              </div>
              <span className="text-[9.5px] font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20">
                {riskAssessment.isSimulation ? "SIMULATION MODE" : "DISASTER TELEMETRY"}
              </span>
            </div>

            {/* Current Region Name & Status in Darker Golden Glass Inset */}
            <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 space-y-1.5 shadow-inner">
              <span className="text-[9.5px] font-black uppercase tracking-wider text-black/75 block">
                CURRENT ZONE
              </span>
              <p className="text-sm font-black text-black truncate leading-snug">
                "{stateName} • {areaName.split(",")[0]}"
              </p>

              {/* Risk Level Badge */}
              <div className="pt-1 flex items-center justify-between">
                <span className="text-[10px] font-black text-black uppercase">
                  CURRENT RISK
                </span>
                <div
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${riskBadge.border} ${riskBadge.bg}`}
                >
                  <span className={`h-2 w-2 rounded-full ${riskBadge.dot} animate-pulse`} />
                  <span className={`text-[11px] font-black ${riskBadge.text} tracking-wide`}>
                    {riskBadge.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Score Progress Bar & Context in Darker Golden Glass Inset */}
            <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 space-y-1.5 shadow-inner">
              <div className="flex items-center justify-between text-[10px] font-black text-black">
                <span>Vulnerability Index</span>
                <span className="font-mono font-black">{animatedScore} / 100</span>
              </div>
              <div className="h-2 w-full rounded-full bg-black/20 overflow-hidden p-0.5 border border-black/15">
                <div
                  className={`h-full rounded-full ${riskBadge.progressColor} transition-all duration-700 ease-out`}
                  style={{ width: `${Math.max(12, Math.min(animatedScore, 100))}%` }}
                />
              </div>
              <p className="text-[10px] font-bold text-black leading-tight pt-0.5">
                {riskAssessment.summary}
              </p>
            </div>
          </div>

          {/* Mini Status Timestamp */}
          <div className="mt-3 pt-3 border-t border-black/20 flex items-center justify-between text-[10px] font-black text-black">
            <span>Perimeter: {riskAssessment.distanceKm ? `${riskAssessment.distanceKm} km to event` : "No near alerts"}</span>
            <span className="font-mono">{new Date().toISOString().split("T")[0]}</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ZONE 4 (BOTTOM): SHARE LIVE LOCATION BAR (WHISKY SOUR GOLDEN GLASS)
          Four Communication Actions: WHATSAPP, SMS, EMAIL, CALL + COPY LOCATION
         ========================================================================= */}
      <div className="luxury-lightning-card stagger-4 relative z-10 mt-4 rounded-2xl border border-black/25 bg-gradient-to-r from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_8px_20px_rgba(80,40,15,0.15)] backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Share2 className="h-4 w-4 text-black stroke-[2.5]" />
              <h3 className="text-xs font-black uppercase tracking-wider text-black">
                SHARE LIVE LOCATION
              </h3>
              {shareFeedback && (
                <span className="text-[10px] font-black text-black bg-black/15 px-2 py-0.5 rounded border border-black/30 animate-fade-in">
                  ✓ {shareFeedback}
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-black">
              Send your current location directly to your family through verified communication channels.
            </p>
          </div>

          {/* Four Direct Communication Actions + Copy Location */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. WHATSAPP */}
            <button
              type="button"
              onClick={() => handleShareWhatsApp()}
              className="luxury-glass-button flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 active:scale-95 text-xs font-black text-black shadow-xs transition-all cursor-pointer"
            >
              <MessageCircle className="h-4 w-4 text-black stroke-[2.5]" />
              <span>WHATSAPP</span>
            </button>

            {/* 2. SMS */}
            <button
              type="button"
              onClick={() => handleShareSms()}
              className="luxury-glass-button flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 active:scale-95 text-xs font-black text-black shadow-xs transition-all cursor-pointer"
            >
              <Phone className="h-4 w-4 text-black stroke-[2.5]" />
              <span>SMS</span>
            </button>

            {/* 3. EMAIL */}
            <button
              type="button"
              onClick={() => handleShareEmail()}
              className="luxury-glass-button flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 active:scale-95 text-xs font-black text-black shadow-xs transition-all cursor-pointer"
            >
              <Mail className="h-4 w-4 text-black stroke-[2.5]" />
              <span>EMAIL</span>
            </button>

            {/* 4. CALL */}
            <button
              type="button"
              onClick={() => handleCallAction()}
              className="luxury-glass-button flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 active:scale-95 text-xs font-black text-black shadow-xs transition-all cursor-pointer"
            >
              <PhoneCall className="h-4 w-4 text-black stroke-[2.5]" />
              <span>CALL</span>
            </button>

            {/* COPY LOCATION */}
            <button
              type="button"
              onClick={handleCopyLocation}
              className={`luxury-glass-button flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/40 text-xs font-black shadow-xs active:scale-95 transition-all cursor-pointer ${
                copiedSuccess
                  ? "bg-black text-[#E8C89A]"
                  : "bg-black text-[#E8C89A] hover:bg-black/90"
              }`}
            >
              {copiedSuccess ? <Check className="h-4 w-4 stroke-[3]" /> : <Copy className="h-4 w-4" />}
              <span>{copiedSuccess ? "COPIED!" : "COPY LOCATION"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ADD FAMILY CONTACT MODAL (Pop-up Dialog in Whisky-Sour Golden Glass)
         ========================================================================= */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Family Contact"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
        >
          <div
            className="w-full max-w-md rounded-3xl border-2 border-black/40 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-6 shadow-2xl text-black space-y-4"
            style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
          >
            <div className="flex items-center justify-between border-b border-black/25 pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-black stroke-[2.5]" />
                <h3 className="text-base font-black uppercase text-black">
                  ADD FAMILY CONTACT
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-xl border border-black/30 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddContactSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-black text-black block mb-1">
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3.5 py-2 rounded-xl border border-black/35 bg-black/10 text-black placeholder:text-black/60 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-black text-black block mb-1">
                    RELATIONSHIP
                  </label>
                  <select
                    value={newContactRelation}
                    onChange={(e) => setNewContactRelation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/35 bg-black/10 text-black text-sm font-black focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Child">Child</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Friend">Friend</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black text-black block mb-1">
                    PHONE NUMBER *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl border border-black/35 bg-black/10 text-black placeholder:text-black/60 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-black block mb-1">
                  EMAIL ADDRESS (OPTIONAL)
                </label>
                <input
                  type="email"
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  placeholder="e.g. contact@domain.com"
                  className="w-full px-3.5 py-2 rounded-xl border border-black/35 bg-black/10 text-black placeholder:text-black/60 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-black/30 bg-black/10 hover:bg-black/20 text-xs font-bold text-black transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl border border-black/40 bg-black text-[#E8C89A] hover:bg-black/90 text-xs font-black shadow-md transition-all cursor-pointer"
                >
                  SAVE CONTACT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
