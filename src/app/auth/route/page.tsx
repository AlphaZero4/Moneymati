"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Phase 1: no sessions exist, so the post-login router just goes home.
export default function AuthRoutePage() {
  const router = useRouter();
  useEffect(() => router.replace("/"), [router]);
  return null;
}
