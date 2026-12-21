"use client";

import { useMemo } from "react";

/**
 * Detect whether the current device is mobile or iOS.
 * Uses `navigator.userAgent` / `navigator.platform` — safe for SSR
 * because values default to `false` when `window` is unavailable.
 */
export function useDeviceDetect() {
  return useMemo(() => {
    if (typeof window === "undefined") {
      return { isMobile: false, isIOS: false, shouldFallbackNewTab: false };
    }

    const ua = navigator.userAgent || "";
    const platform = (navigator as /* eslint-disable-line */ any).platform || "";

    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (platform === "MacIntel" && navigator.maxTouchPoints > 1);

    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        ua,
      ) || isIOS;

    return {
      isMobile,
      isIOS,
      /** On mobile / iOS we should open in a new tab instead of modal */
      shouldFallbackNewTab: isMobile || isIOS,
    };
  }, []);
}
