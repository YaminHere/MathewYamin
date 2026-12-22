import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

function formatTitle(filename: string) {
  return filename
    .replace(/\.mp3$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function GET() {
  const audioDir = path.join(process.cwd(), "public", "audio");

  if (!fs.existsSync(audioDir)) {
    return NextResponse.json([]);
  }

  const tracks = fs
    .readdirSync(audioDir)
    .filter((file) => file.toLowerCase().endsWith(".mp3"))
    .sort()
    .map((file) => ({
      title: formatTitle(file),
      src: `/audio/${encodeURIComponent(file)}`,
    }));

  return NextResponse.json(tracks);
}