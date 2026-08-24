/**
 * src/pages/ProfilePage.tsx
 *
 * RAKSHAK-X / CRISIS CREW Admin & Operations Profile.
 * Master Whisky Sour Golden Glass Theme (#E8C89A → #D49D60 → #BA7B3C).
 * Typography: Palatino Linotype + Black (#000000).
 * Fully interactive profile view and edit modal with persistent state.
 */

import * as React from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Badge as BadgeIcon,
  Calendar,
  ShieldCheck,
  Edit3,
  CheckCircle2,
  X,
  Lock,
  Radio,
  Sparkles,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";
import { announceAction } from "@/services/voice";

interface ProfileData {
  fullName: string;
  emergencyHotline: string;
  commandRole: string;
  commandOperations: string;
  email: string;
  jurisdiction: string;
  accreditedSince: string;
  clearanceLevel: string;
}

const DEFAULT_PROFILE: ProfileData = {
  fullName: "CRISIS CREW TEAM",
  emergencyHotline: "6969696969",
  commandRole: "OFFICIAL COMMANDER",
  commandOperations: "CRISIS CREW 69",
  email: "crisiscrew69@gmail.com",
  jurisdiction: "PAN-INDIA DISASTER RESPONSE GRID",
  accreditedSince: "National Grid (Active)",
  clearanceLevel: "LEVEL 5 TOP SECRET / NDMA-NEOC",
};

const STORAGE_KEY = "rakshak_admin_profile_data";

export default function ProfilePage() {
  const [profile, setProfile] = React.useState<ProfileData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
      }
    } catch {}
    return DEFAULT_PROFILE;
  });

  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [editFormData, setEditFormData] = React.useState<ProfileData>(profile);

  const handleOpenEdit = () => {
    setEditFormData(profile);
    setIsEditOpen(true);
    announceAction("Profile editor opened.");
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(editFormData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(editFormData));
    } catch {}
    setIsEditOpen(false);
    toast.success("Crisis Crew credentials updated successfully!");
    announceAction("Profile credentials updated successfully.");
  };

  return (
    <div
      className="rakshak-page3-container space-y-6 pb-12 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* =========================================================================
          HEADER PANEL: Whiskey Sour Golden Glass Plate with Specular Accent
         ========================================================================= */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border-2 border-black/30 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black animate-fade-in">
        {/* Specular light sweep */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />

        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/40 shadow-lg shadow-black/25 shrink-0">
            <ShieldCheck className="h-6 w-6 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-black uppercase">
                Officer Profile & Credentials
              </h1>
              <span className="rounded-full bg-black text-[#E8C89A] border border-black/30 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-xs">
                OFFICIAL IDENTITY
              </span>
            </div>
            <p className="text-xs sm:text-sm font-black text-black/85 mt-0.5">
              Verified Crisis Crew Command Credentials, Jurisdiction & Tactical Security Tokens
            </p>
          </div>
        </div>

        {/* Quick telemetry badge */}
        <div className="flex items-center gap-2 self-start sm:self-center bg-black/15 px-3 py-1.5 rounded-xl border border-black/20 shadow-inner">
          <span className="h-2 w-2 rounded-full bg-emerald-800 animate-ping" />
          <span className="text-[11px] font-black text-black uppercase tracking-wider font-mono">
            COMMAND ACTIVE • DISPATCH 69
          </span>
        </div>
      </div>

      {/* =========================================================================
          MAIN GRID: Identity Card & Credentials Matrix
         ========================================================================= */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Card: Crisis Crew Officer Profile Badge */}
        <div className="relative overflow-hidden rounded-3xl p-6 text-center border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1.5px_2px_rgba(255,255,255,0.7)] flex flex-col items-center gap-4 lg:col-span-1 text-black">
          {/* Specular line */}
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-80" />

          {/* Official Crisis Crew Logo Avatar */}
          <div className="relative group">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-black border-2 border-black/40 shadow-xl overflow-hidden p-1.5 transition-transform duration-300 group-hover:scale-105">
              <img
                src="/crisis_crew_logo.png"
                alt="CRISIS CREW Official Emblem"
                className="h-full w-full object-cover rounded-2xl"
              />
            </div>
            <span
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black text-[#E8C89A] border-2 border-[#E8C89A] shadow-md"
              title="Verified Administrator"
            >
              <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
          </div>

          <div>
            <h2 className="text-xl font-black text-black uppercase tracking-tight">
              {profile.fullName}
            </h2>
            <p className="text-xs font-black text-black/80 uppercase tracking-wider mt-0.5">
              {profile.commandOperations}
            </p>
          </div>

          {/* Role Pill */}
          <div className="flex flex-col gap-1 w-full items-center">
            <span className="rounded-full bg-black text-[#E8C89A] border border-black/40 px-4 py-1 text-xs font-black uppercase tracking-wider shadow-sm">
              {profile.commandRole}
            </span>
            <span className="text-[10px] font-black text-black/75 uppercase tracking-widest font-mono mt-0.5">
              NATIONAL EMERGENCY RESPONSE
            </span>
          </div>

          <div className="w-full h-px bg-black/20 my-1" />

          {/* Quick Hotline Highlight */}
          <div className="w-full p-3 rounded-2xl bg-black/10 border border-black/20 text-center shadow-inner">
            <span className="text-[10px] font-black uppercase tracking-wider text-black/70 block">
              DIRECT EMERGENCY HOTLINE
            </span>
            <p className="text-base font-black text-black tracking-widest font-mono">
              📞 {profile.emergencyHotline}
            </p>
          </div>

          {/* Fully Functional Edit Profile Button */}
          <Button
            variant="outline"
            size="sm"
            id="edit-profile-btn"
            onClick={handleOpenEdit}
            className="w-full h-10 bg-black text-[#E8C89A] font-black border-2 border-black hover:bg-black/90 active:scale-95 shadow-md rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Edit3 className="h-4 w-4 stroke-[2.4]" />
            <span>EDIT PROFILE CREDENTIALS</span>
          </Button>
        </div>

        {/* Right Card: Verified Account Information Matrix */}
        <div className="relative overflow-hidden rounded-3xl p-6 border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1.5px_2px_rgba(255,255,255,0.7)] lg:col-span-2 space-y-4 text-black">
          {/* Specular line */}
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-80" />

          <div className="pb-3 border-b border-black/20 flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-black text-black uppercase tracking-tight">
                Account Information
              </h3>
              <p className="text-xs font-black text-black/75">
                Verified National Command & Dispatch Identity
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-lg bg-black text-[#E8C89A] border border-black/30 shadow-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 stroke-[2.5]" />
              VERIFIED SECURE
            </span>
          </div>

          {/* 8 Field Credentials Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {[
              {
                icon: User,
                label: "FULL NAME",
                value: profile.fullName,
              },
              {
                icon: Phone,
                label: "EMERGENCY HOTLINE",
                value: profile.emergencyHotline,
                highlight: true,
              },
              {
                icon: BadgeIcon,
                label: "COMMAND ROLE",
                value: profile.commandRole,
              },
              {
                icon: ShieldCheck,
                label: "OFFICIAL COMMAND / OPERATIONS",
                value: profile.commandOperations,
              },
              {
                icon: Mail,
                label: "OFFICIAL EMAIL",
                value: profile.email,
              },
              {
                icon: MapPin,
                label: "OPERATIONAL JURISDICTION",
                value: profile.jurisdiction,
              },
              {
                icon: Calendar,
                label: "ACCREDITED SINCE",
                value: profile.accreditedSince,
              },
              {
                icon: Lock,
                label: "SECURITY CLEARANCE",
                value: profile.clearanceLevel,
              },
            ].map(({ icon: Icon, label, value, highlight }) => (
              <div
                key={label}
                className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all duration-200 hover:scale-[1.01] shadow-xs ${
                  highlight
                    ? "bg-black text-[#E8C89A] border-black shadow-md"
                    : "bg-black/10 border-black/25 text-black hover:bg-black/15"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-inner ${
                    highlight
                      ? "bg-[#E8C89A] text-black border-black/30"
                      : "bg-black text-[#E8C89A] border-black/30"
                  }`}
                >
                  <Icon className="h-4 w-4 stroke-[2.4]" />
                </div>
                <div className="overflow-hidden">
                  <p
                    className={`text-[9.5px] font-black uppercase tracking-wider ${
                      highlight ? "text-[#E8C89A]/80" : "text-black/75"
                    }`}
                  >
                    {label}
                  </p>
                  <p
                    className={`text-xs font-black truncate font-mono ${
                      highlight ? "text-[#E8C89A]" : "text-black"
                    }`}
                  >
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          EDIT PROFILE MODAL: Luxury Whisky Sour Golden Glass Interface
         ========================================================================= */}
      {isEditOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in"
        >
          <div
            className="luxury-lightning-panel relative flex flex-col w-full max-w-xl max-h-[90vh] rounded-[2rem] border-2 border-black/40 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black overflow-hidden"
            style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
          >
            {/* Specular highlight border overlay */}
            <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-black/25 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] shadow-md border border-black/30">
                  <Edit3 className="h-5 w-5 stroke-[2.4]" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-black/75 block font-mono">
                    CRISIS CREW ADMIN IDENTITY
                  </span>
                  <h2
                    id="edit-profile-title"
                    className="text-lg sm:text-xl font-black uppercase tracking-tight text-black"
                  >
                    Edit Profile Credentials
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseEdit}
                aria-label="Close modal"
                className="p-2 rounded-xl border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <X className="h-4 w-4 text-black stroke-[2.5]" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEdit} className="relative z-10 flex-1 overflow-y-auto my-4 space-y-3.5 pr-1">
              {/* Full Name */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner"
                />
              </div>

              {/* Emergency Hotline */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                  EMERGENCY HOTLINE (DIRECT CONTACT)
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.emergencyHotline}
                  onChange={(e) => setEditFormData({ ...editFormData, emergencyHotline: e.target.value })}
                  className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner font-mono"
                />
              </div>

              {/* Grid: Role & Operations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                    COMMAND ROLE
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.commandRole}
                    onChange={(e) => setEditFormData({ ...editFormData, commandRole: e.target.value })}
                    className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                    OFFICIAL COMMAND / OPERATIONS
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.commandOperations}
                    onChange={(e) => setEditFormData({ ...editFormData, commandOperations: e.target.value })}
                    className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner font-mono"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                  OFFICIAL EMAIL
                </label>
                <input
                  type="email"
                  required
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner font-mono"
                />
              </div>

              {/* Operational Jurisdiction */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1">
                  OPERATIONAL JURISDICTION
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.jurisdiction}
                  onChange={(e) => setEditFormData({ ...editFormData, jurisdiction: e.target.value })}
                  className="w-full rounded-xl border border-black/30 bg-black/10 px-3.5 py-2 text-xs font-black text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black shadow-inner"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-black/25 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleCloseEdit}
                  className="rounded-xl border border-black/30 bg-black/10 hover:bg-black/20 px-4 py-2 text-xs font-black text-black transition-all cursor-pointer active:scale-95 shadow-xs"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-black bg-black text-[#E8C89A] hover:bg-black/90 px-5 py-2 text-xs font-black transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <Save className="h-4 w-4 stroke-[2.4]" />
                  <span>SAVE CHANGES</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
