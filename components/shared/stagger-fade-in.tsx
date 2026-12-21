"use client";

import { cn } from "@/lib/utils";

// ============================================================
// StaggerFadeIn — Reusable fade-in + slide-up animation wrapper
// ============================================================

interface StaggerFadeInProps {
  /** Stagger order index (0, 1, 2…). Higher = later animation. */
  index?: number;
  /** Delay step per index in ms. Default 120ms. */
  delay?: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps children with a consistent fade-in + slide-up animation.
 *
 * Uses a CSS animation defined in globals.css (`stagger-fade-in`)
 * so we don't inject `<style>` tags at runtime.
 *
 * ```tsx
 * <StaggerFadeIn index={0}>Row 1</StaggerFadeIn>
 * <StaggerFadeIn index={1}>Row 2</StaggerFadeIn>
 * ```
 */
export function StaggerFadeIn({
  index = 0,
  delay = 120,
  children,
  className,
}: StaggerFadeInProps) {
  return (
    <div
      className={cn("stagger-fade-in", className)}
      style={{ animationDelay: `${index * delay}ms` }}
    >
      {children}
    </div>
  );
}
