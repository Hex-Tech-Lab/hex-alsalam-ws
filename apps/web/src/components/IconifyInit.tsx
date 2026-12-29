"use client";

import { addCollection } from "@iconify/react";
import lucideIcons from "@iconify-json/lucide/icons.json";

// Register Lucide icon collection synchronously so every Icon renders offline with zero CDN flicker.
addCollection(lucideIcons as Parameters<typeof addCollection>[0]);

export function IconifyInit() {
  return null;
}
