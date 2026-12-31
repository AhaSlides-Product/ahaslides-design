#!/usr/bin/env bash
# Usage: bump-consumer.sh <fresh checkout of the app's BASE> <design-system checkout at the release tag> <new version>
# Env, from the app's entry in ds-consumers.json: REPO BASE PACKAGE_DIR LOCKFILE_DIR PACKAGE_MANAGER LOCKFILE
# Needs a `gh` login and git credentials that can write to the app, and npm `read:packages` access.
set -euo pipefail

consumer_dir=$1
design_dir=$2
new_version=$3
package_name='@ahaslides-product/design'
bump_branch='ds/auto-bump'
design_repo_url="https://github.com/AhaSlides-Product/ahaslides-design"

cd "$consumer_dir"
package_json="$PACKAGE_DIR/package.json"
old_version=$(node -e '
  const manifest = require(require("path").resolve(process.argv[1]));
  const sections = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];
  const range = sections.map((section) => (manifest[section] || {})[process.argv[2]]).find(Boolean) || "";
  process.stdout.write(range.replace(/^[^0-9]*/, ""));
' "$package_json" "$package_name")

if [ -z "$old_version" ]; then
  echo "$REPO does not depend on $package_name in $package_json; skipping."
  exit 0
fi
if [ "$old_version" = "$new_version" ]; then
  echo "$REPO already pins $package_name@$new_version on $BASE; nothing to bump."
  exit 0
fi

title="chore(deps): bump $package_name $old_version → $new_version"
raised_titles=$(gh api --paginate "repos/$REPO/pulls?state=all&head=${REPO%%/*}:$bump_branch&base=$BASE&per_page=100" --jq '.[].title')
if grep -q "→ ${new_version//./\\.}$" <<< "$raised_titles"; then
  echo "$REPO already has a pull request for $new_version, open or closed; nothing to do."
  exit 0
fi

sed -E -i "s#(\"$package_name\"[[:space:]]*:[[:space:]]*\")[^\"]*\"#\1$new_version\"#" "$package_json"

(
  cd "$LOCKFILE_DIR"
  case "$PACKAGE_MANAGER" in
    npm)  npm install --package-lock-only --ignore-scripts --no-audit --no-fund ;;
    # CI=true makes pnpm default to a frozen lockfile, which is the opposite of what a bump needs.
    pnpm*) corepack "$PACKAGE_MANAGER" install --lockfile-only --ignore-scripts --no-frozen-lockfile ;;
    # Yarn 1 has no lockfile-only mode, so this is a full install.
    yarn) yarn install --ignore-scripts --ignore-engines --non-interactive --network-timeout 600000 ;;
    *)    echo "Unknown package manager '$PACKAGE_MANAGER' for $REPO" >\&2; exit 1 ;;
  esac
)

git checkout -B "$bump_branch"
git add "$package_json" "$LOCKFILE"
git commit -m "chore(deps): bump $package_name to $new_version"
git push --force origin "$bump_branch"

entries_file=$(mktemp)
node "$design_dir/.github/scripts/changelog-between.mjs" "$design_dir/CHANGELOG.md" "$old_version" "$new_version" > "$entries_file"
body_file=$(mktemp)
{
  echo "Design system bump, opened by \`bump-consumer.sh\` in \`ahaslides-design\`."
  echo
  echo "1. \`$package_name\`: \`$old_version\` → \`$new_version\` (exact pin), lockfile regenerated with $PACKAGE_MANAGER."
  echo "2. Changelog: [CHANGELOG.md at v$new_version]($design_repo_url/blob/v$new_version/CHANGELOG.md) · [diff v$old_version...v$new_version]($design_repo_url/compare/v$old_version...v$new_version)"
  echo "3. A newer DS release force-pushes \`$bump_branch\` and refreshes this PR; closing it declines this version."
  echo
  echo "<details><summary>Changelog entries $old_version → $new_version</summary>"
  echo
  # PR bodies are capped at 65536 characters.
  head -c 55000 "$entries_file"
  echo
  echo "</details>"
} > "$body_file"

existing_pr=$(gh pr list --repo "$REPO" --head "$bump_branch" --base "$BASE" --state open --json number --jq '.[0].number // empty')
if [ -n "$existing_pr" ]; then
  # `gh pr edit` also needs read:org.
  gh api -X PATCH "repos/$REPO/pulls/$existing_pr" -f title="$title" -F body=@"$body_file" --silent
  echo "Updated $REPO#$existing_pr"
else
  gh pr create --repo "$REPO" --base "$BASE" --head "$bump_branch" --title "$title" --body-file "$body_file"
fi
