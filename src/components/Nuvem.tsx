"use client";

import { useEffect } from "react";
import { iniciarNuvem } from "@/lib/nuvem";

export function Nuvem() {
  useEffect(() => iniciarNuvem(), []);
  return null;
}
