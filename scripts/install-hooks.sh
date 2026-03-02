#!/bin/bash

# Install Git hooks for automated versioning
# Usage: ./scripts/install-hooks.sh

set -e

HOOK_DIR=".git/hooks"
PRE_PUSH_HOOK="${HOOK_DIR}/pre-push"

echo "Installing Git hooks..."

# Create pre-push hook
cat > "${PRE_PUSH_HOOK}" << 'EOF'
#!/bin/bash

# Pre-push hook for automated version bumping
# This runs before git push and bumps version based on conventional commits

echo "Running pre-push hook: checking for version bump..."

# Run version bump script
if [ -f "./scripts/version-bump.sh" ]; then
  bash ./scripts/version-bump.sh
  
  # Check if version was bumped (package.json changed)
  if git diff --quiet package.json; then
    echo "No version bump needed."
  else
    echo ""
    echo "⚠️  Version has been bumped but NOT committed yet!"
    echo ""
    echo "Please review the changes and commit them:"
    echo "  git add package.json src/main.ts src/App.vue"
    echo "  git commit -m 'chore: bump version'"
    echo "  git push"
    echo ""
    read -p "Do you want to abort this push? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      echo "Push aborted. Please commit version changes first."
      exit 1
    fi
  fi
fi

exit 0
EOF

# Make hook executable
chmod +x "${PRE_PUSH_HOOK}"

echo "✓ Pre-push hook installed successfully!"
echo ""
echo "The hook will automatically:"
echo "  1. Analyze commits since last tag"
echo "  2. Determine version bump type (major/minor/patch)"
echo "  3. Update package.json and source files"
echo "  4. Remind you to commit version changes"
echo ""
echo "To use conventional commits:"
echo "  fix: bug fixes → PATCH (0.0.X)"
echo "  feat: new features → MINOR (0.X.0)"
echo "  BREAKING CHANGE: or ! → MAJOR (X.0.0)"
