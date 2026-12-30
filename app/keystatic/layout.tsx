import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { keystaticEnabled } from "@/lib/keystatic-enabled";
import KeystaticApp from "./keystatic";

// Content admin for staff (Keystatic). Keep it out of search results.
export const metadata: Metadata = { title: "Content admin", robots: { index: false, follow: false } };

export default function KeystaticLayout() {
  if (!keystaticEnabled) notFound();
  return <KeystaticApp />;
}
