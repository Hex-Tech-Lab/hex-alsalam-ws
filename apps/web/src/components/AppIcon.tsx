"use client";

import { Icon as IconifyIcon, type IconProps } from "@iconify/react";
import "./IconifyInit";

/**
 * Zero-CLS Iconify wrapper: ensures the selective Lucide subset is registered
 * before SSR and passes `ssr` so static HTML ships exact-size SVGs instead of
 * empty <span></span> placeholders.
 */
export function Icon(props: IconProps) {
  return <IconifyIcon ssr {...props} />;
}
