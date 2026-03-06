#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get version from package.json
const packageJsonPath = path.join(__dirname, "../package.json");
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
const currentVersion = packageJson.version;

// Update version constants file
const versionFilePath = path.join(
  __dirname,
  "../src/constants/version.ts",
);
const buildDate = new Date().toISOString().split("T")[0];
const buildTimestamp = new Date().toISOString();

const versionFileContent = `export const APP_VERSION = '${currentVersion}'
export const BUILD_DATE = '${buildDate}'
export const BUILD_TIMESTAMP = '${buildTimestamp}'
`;

fs.writeFileSync(versionFilePath, versionFileContent);

console.log(`✅ Version updated to ${currentVersion} (${buildDate})`);
