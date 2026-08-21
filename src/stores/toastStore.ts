import { create } from "zustand";
import { devtools } from "zustand/middleware";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type ToastVariant = "default" | "success" | "warning" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
  /** If true, toast stays until manually dismissed */
  persistent?: boolean;
}

export interface ToastOptions {
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  persistent?: boolean;
}

export type ToastHelperOptions = Omit<ToastOptions, "variant">;

interface ToastState {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => string;
  removeToast: (id: string) => void;
  clearAll: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Zustand store
// ─────────────────────────────────────────────────────────────────────────────

export const useToastStore = create<ToastState>()(
  devtools(
    (set) => ({
      toasts: [],

      addToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        set(
          (state) => ({ toasts: [...state.toasts, { ...toast, id }] }),
          false,
          "addToast",
        );
        return id;
      },

      removeToast: (id) =>
        set(
          (state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }),
          false,
          "removeToast",
        ),

      clearAll: () => set({ toasts: [] }, false, "clearAll"),
    }),
    { name: "ToastStore" },
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// Convenience toast() function
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_DURATION = 4000;

function toast(
  title: string,
  options: ToastOptions = {},
): string {
  return useToastStore.getState().addToast({
    title,
    description: options.description,
    variant: options.variant ?? "default",
    duration: options.duration ?? DEFAULT_DURATION,
    persistent: options.persistent,
  });
}

toast.success = (title: string, opts?: ToastHelperOptions) =>
  toast(title, { ...opts, variant: "success" });

toast.error = (title: string, opts?: ToastHelperOptions) =>
  toast(title, { ...opts, variant: "error", duration: opts?.duration ?? 6000 });

toast.warning = (title: string, opts?: ToastHelperOptions) =>
  toast(title, { ...opts, variant: "warning" });

toast.info = (title: string, opts?: ToastHelperOptions) =>
  toast(title, { ...opts, variant: "info" });

export { toast };