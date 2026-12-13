"use client";

import { Toaster as SonnerToaster } from "sonner";
import type { ToasterProps } from "sonner";

/**
 * Host for every `toast()` call. Mount once, near the app root.
 * `unstyled` drops sonner's own shell so `<Toast />` is the only visual.
 */
export const Toaster = (props: ToasterProps) => (
  <SonnerToaster
    position="bottom-right"
    offset={16}
    toastOptions={{ unstyled: true }}
    {...props}
  />
);
