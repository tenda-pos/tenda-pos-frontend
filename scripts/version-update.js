#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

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

const versionFileContent = `export const APP_VERSION = '${currentVersion}'
export const BUILD_DATE = '${buildDate}'
`;

fs.writeFileSync(versionFilePath, versionFileContent);

console.log(`✅ Version updated to ${currentVersion} (${buildDate})`);
