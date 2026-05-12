#!/usr/bin/env node

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const NON_FEATURE_SCOPES = new Set(["build", "chore", "ci", "docs", "test"]);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageJsonPath = path.join(__dirname, "../package.json");
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
const currentVersion = packageJson.version;
const projectRoot = path.join(__dirname, "..");

function parseVersion(version) {
  const [major, minor, patch] = version.split(".").map(Number);
  return { major, minor, patch };
}

function formatVersion(version) {
  return `${version.major}.${version.minor}.${version.patch}`;
}

function bumpVersion(version, bumpType) {
  if (bumpType === "major") {
    return { major: version.major + 1, minor: 0, patch: 0 };
  }

  if (bumpType === "minor") {
    return { major: version.major, minor: version.minor + 1, patch: 0 };
  }

  return {
    major: version.major,
    minor: version.minor,
    patch: version.patch + 1,
  };
}

function runGit(command) {
  return execSync(command, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function getLastTag() {
  try {
    return runGit("git describe --tags --abbrev=0");
  } catch {
    return null;
  }
}

function getCommitSubjects(lastTag) {
  const range = lastTag ? `${lastTag}..HEAD` : "HEAD";

  try {
    const output = runGit(`git log ${range} --pretty=format:%s`);
    return output
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function isMinorFeatureCommit(commit) {
  const match = /^feat(?:\(([^)]+)\))?:/.exec(commit);
  if (!match) {
    return false;
  }

  const scope = match[1]?.toLowerCase();
  if (!scope) {
    return true;
  }

  return !NON_FEATURE_SCOPES.has(scope);
}

function determineBumpType(commits) {
  if (commits.length === 0) {
    return "patch";
  }

  if (
    commits.some(
      (commit) =>
        commit.includes("BREAKING CHANGE") || /^[a-z]+(\(.+\))?!:/.test(commit),
    )
  ) {
    return "major";
  }

  if (commits.some(isMinorFeatureCommit)) {
    return "minor";
  }

  return "patch";
}

const lastTag = getLastTag();
const commits = getCommitSubjects(lastTag);
const lastCommit = commits.length > 0 ? commits[0] : null;
const bumpType = determineBumpType(lastCommit ? [lastCommit] : []);
const nextVersion = bumpVersion(parseVersion(currentVersion), bumpType);

console.log(`Project: ${packageJson.name}`);
console.log(`Current version: ${currentVersion}`);
console.log(`Recommended bump: ${bumpType}`);
console.log(`Recommended next version: ${formatVersion(nextVersion)}`);
console.log(`Base tag: ${lastTag ?? "none"}`);
console.log(`Commits analyzed: ${commits.length}`);

if (commits.length > 0) {
  console.log("");
  console.log("Commit summary:");
  commits.slice(0, 10).forEach((commit) => {
    console.log(`- ${commit}`);
  });
}
