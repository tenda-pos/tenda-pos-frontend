#!/usr/bin/env node

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceIcon = path.join(
  __dirname,
  "../public/assets/tenda-pos-app-icon.png",
);
const publicDir = path.join(__dirname, "../public");

// Icon sizes to generate
const icons = [
  { name: "pwa-192x192.png", size: 192 },
  { name: "pwa-512x512.png", size: 512 },
  { name: "apple-touch-icon.png", size: 180 },
  { name: "favicon.png", size: 32 },
];

console.log("🎨 Generating PWA icons from source...\n");

// Check if source file exists
if (!fs.existsSync(sourceIcon)) {
  console.error(`❌ Source icon not found: ${sourceIcon}`);
  process.exit(1);
}

// Get source image metadata
const metadata = await sharp(sourceIcon).metadata();
console.log(`📐 Source image: ${metadata.width}x${metadata.height}\n`);

for (const icon of icons) {
  const outputPath = path.join(publicDir, icon.name);

  try {
    await sharp(sourceIcon)
      .resize(icon.size, icon.size, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toFile(outputPath);

    console.log(`✅ Generated: ${icon.name} (${icon.size}x${icon.size})`);
  } catch (error) {
    console.error(`❌ Failed to generate ${icon.name}:`, error.message);
  }
}

console.log("\n✨ Icon generation complete!");
