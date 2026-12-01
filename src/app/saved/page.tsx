import type { Metadata } from "next";
import { SavedGrid } from "@/components/SavedGrid";
import { getAllShorts } from "@/lib/feed";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return <SavedGrid items={getAllShorts()} />;
}
