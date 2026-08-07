"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { CartDrawer } from "./CartDrawer";
import { useCartStore } from "@/lib/store/cart";

/**
 * Client-side shell: smooth scrolling, global overlays and toasts.
 *
 * Kept as one component so the root layout stays a Server Component and only
 * this subtree ships to the browser.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Zustand's persist middleware hydrates asynchronously; flag it so
    // cart-dependent UI can avoid a server/client count mismatch.
    if (!useCartStore.getState().hasHydrated) {
      useCartStore.setState({ hasHydrated: true });
    }
  }, []);

  return (
    <SmoothScroll>
      <ScrollProgress />
      {mounted && <CustomCursor />}
      {children}
      <CartDrawer />
      <Toaster
        position="bottom-right"
        closeButton
        richColors={false}
        toastOptions={{
          className: "!bg-cream-50 !border-border-soft !text-ink-800 !rounded-xl !shadow-[var(--shadow-lift)]",
          duration: 4000,
        }}
      />
    </SmoothScroll>
  );
}
