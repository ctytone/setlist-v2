"use client"; // runs in the browser: only a real visit counts, not Next.js loading the page ahead of a click

import { useEffect } from "react";

import { markFollowersSeen } from "@/server/follows/actions";

/** Shows nothing. Opening the page it's on clears the red dot on Friends. */
export function MarkFollowersSeen() {
  useEffect(() => {
    void markFollowersSeen();
  }, []);
  return null;
}
