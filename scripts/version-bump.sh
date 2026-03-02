#!/bin/bash

# Automated version bumping based on conventional commits
# Usage: ./scripts/version-bump.sh

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the current version from package.json
CURRENT_VERSION=$(node -p "require('./package.json').version")
echo -e "${BLUE}Current version: ${CURRENT_VERSION}${NC}"

# Get the last tag (if any)
LAST_TAG=$(git describe --tags --abbrev=0 2>/dev/null || echo "")

if [ -z "$LAST_TAG" ]; then
  echo -e "${YELLOW}No previous tag found. Using initial commit.${NC}"
  COMMIT_RANGE="HEAD"
else
  echo -e "${BLUE}Last tag: ${LAST_TAG}${NC}"
  COMMIT_RANGE="${LAST_TAG}..HEAD"
fi

# Get commit messages since last tag
COMMITS=$(git log ${COMMIT_RANGE} --pretty=format:"%s" 2>/dev/null || echo "")

if [ -z "$COMMITS" ]; then
  echo -e "${YELLOW}No new commits since last tag. No version bump needed.${NC}"
  exit 0
fi

echo -e "${BLUE}Analyzing commits...${NC}"

# Determine version bump type
BUMP_TYPE="none"

# Check for BREAKING CHANGE (major version)
if echo "$COMMITS" | grep -qE "^[a-z]+(\(.+\))?!:|BREAKING CHANGE:"; then
  BUMP_TYPE="major"
  echo -e "${RED}Found BREAKING CHANGE → MAJOR version bump${NC}"
# Check for feat (minor version)
elif echo "$COMMITS" | grep -qE "^feat(\(.+\))?:"; then
  BUMP_TYPE="minor"
  echo -e "${GREEN}Found feat → MINOR version bump${NC}"
# Check for fix (patch version)
elif echo "$COMMITS" | grep -qE "^fix(\(.+\))?:"; then
  BUMP_TYPE="patch"
  echo -e "${GREEN}Found fix → PATCH version bump${NC}"
else
  echo -e "${YELLOW}No version-bumping commits found (chore, docs, style, refactor, test)${NC}"
  echo -e "${YELLOW}No version bump needed.${NC}"
  exit 0
fi

# Parse current version
IFS='.' read -r -a VERSION_PARTS <<< "$CURRENT_VERSION"
MAJOR="${VERSION_PARTS[0]}"
MINOR="${VERSION_PARTS[1]}"
PATCH="${VERSION_PARTS[2]}"

# Calculate new version
case $BUMP_TYPE in
  major)
    MAJOR=$((MAJOR + 1))
    MINOR=0
    PATCH=0
    ;;
  minor)
    MINOR=$((MINOR + 1))
    PATCH=0
    ;;
  patch)
    PATCH=$((PATCH + 1))
    ;;
esac

NEW_VERSION="${MAJOR}.${MINOR}.${PATCH}"

echo -e "${GREEN}Bumping version: ${CURRENT_VERSION} → ${NEW_VERSION}${NC}"

# Update package.json
npm version ${NEW_VERSION} --no-git-tag-version

# Update version in main.ts (if exists)
if [ -f "src/main.ts" ]; then
  sed -i.bak "s/version: '[^']*'/version: '${NEW_VERSION}'/" src/main.ts
  rm -f src/main.ts.bak
  echo -e "${GREEN}Updated version in src/main.ts${NC}"
fi

# Update version in App.vue (if exists)
if [ -f "src/App.vue" ]; then
  sed -i.bak "s/const APP_VERSION = '[^']*'/const APP_VERSION = '${NEW_VERSION}'/" src/App.vue
  rm -f src/App.vue.bak
  echo -e "${GREEN}Updated version in src/App.vue${NC}"
fi

echo -e "${GREEN}✓ Version bumped to ${NEW_VERSION}${NC}"
echo -e "${YELLOW}Don't forget to commit the version changes and create a git tag!${NC}"
echo -e "${BLUE}Suggested commands:${NC}"
echo -e "  git add package.json src/main.ts src/App.vue"
echo -e "  git commit -m 'chore: bump version to ${NEW_VERSION}'"
echo -e "  git tag v${NEW_VERSION}"
