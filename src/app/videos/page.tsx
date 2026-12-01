import type { Metadata } from "next";
import { VideoGrid } from "@/components/VideoGrid";
import { generatedAt, getAllVideos, getTopics } from "@/lib/feed";

export const metadata: Metadata = { title: "Videos" };

export default function VideosPage() {
  return <VideoGrid items={getAllVideos()} topics={getTopics()} now={generatedAt} />;
}
