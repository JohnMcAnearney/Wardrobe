#!/usr/bin/env node
// One-command release: npm run release -- 1.3.0
//
// 1. Checks the version, the branch and that the tag is new.
// 2. Bumps manifest.json, package.json, package-lock.json and versions.json.
// 3. Renames the CHANGELOG "## Unreleased" heading to the new version.
// 4. Runs `npm run release:prepare` (lint, tests, build, release validation).
// 5. Commits, tags (bare, no v prefix) and pushes the commit and tag together.
//    The tag starts .github/workflows/release.yml, which makes a draft release.
//
// If anything fails before the commit, the version files are put back as they were.
// Flags: --dry-run (bump and check, then undo; nothing is committed or pushed)
//        --yes     (don't ask about uncommitted changes)
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';

const RELEASE_FILES = ['manifest.json', 'package.json', 'package-lock.json', 'versions.json', 'CHANGELOG.md'];
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const assumeYes = args.includes('--yes') || args.includes('-y');
const positional = args.filter(a => !a.startsWith('-'));

class ReleaseError extends Error {}
const fail = message => { throw new ReleaseError(message); };
const step = message => console.log(`\n> ${message}`);

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const gitOk = (...a) => spawnSync('git', a, { stdio: 'ignore' }).status === 0;
const run = (cmd, a, what) => {
 const npm = process.platform === 'win32' && cmd === 'npm' ? 'npm.cmd' : cmd;
 const result = spawnSync(npm, a, { stdio: 'inherit', shell: process.platform === 'win32' });
 if (result.status !== 0) fail(`${what} failed (exit code ${result.status ?? result.signal}). See the output above.`);
};
const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const writeJson = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n');
const compare = (a, b) => {
 const [x, y] = [a, b].map(v => v.match(SEMVER).slice(1).map(Number));
 for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
 return 0;
};

async function confirm(question) {
 if (assumeYes) return true;
 if (!process.stdin.isTTY) fail(`${question}\nNo terminal to answer in. Re-run with --yes to continue anyway.`);
 const rl = createInterface({ input: process.stdin, output: process.stdout });
 const answer = await rl.question(`${question} [y/N] `);
 rl.close();
 return /^y(es)?$/i.test(answer.trim());
}

// Moves "## Unreleased" to "## <version>". Returns the new text, or null if already done.
function moveChangelog(text, version) {
 const lines = text.split('\n');
 const heading = new RegExp(`^##\\s+\\[?${version.replace(/\./g, '\\.')}\\]?\\s*$`);
 const unreleased = lines.findIndex(l => /^##\s+\[?unreleased\]?\s*$/i.test(l));
 const already = lines.some(l => heading.test(l));
 if (unreleased === -1) {
  if (already) return null;
  fail(`CHANGELOG.md has no "## Unreleased" section. Add one with the changes in ${version}, then run this again.`);
 }
 if (already) fail(`CHANGELOG.md has both "## Unreleased" and "## ${version}". Merge them by hand, then run this again.`);
 const next = lines.findIndex((l, i) => i > unreleased && /^##\s/.test(l));
 const body = lines.slice(unreleased + 1, next === -1 ? undefined : next).join('\n').trim();
 if (!body) fail('The "## Unreleased" section in CHANGELOG.md is empty. Describe the changes first.');
 lines[unreleased] = `## ${version}`;
 return lines.join('\n');
}

async function main() {
 if (positional.length !== 1) fail('Usage: npm run release -- <version> [--dry-run] [--yes]\nExample: npm run release -- 1.3.0');
 const version = positional[0].replace(/^v/, '');
 if (!SEMVER.test(version)) fail(`"${positional[0]}" isn't a version like 1.3.0 (three numbers, no v prefix).`);

 step('Checking git');
 if (!gitOk('rev-parse', '--git-dir')) fail('Run this from inside the Wardrobe git checkout.');
 process.chdir(git('rev-parse', '--show-toplevel'));
 const manifest = await readJson('manifest.json');
 const current = manifest.version;
 const prepared = current === version;
 if (!prepared && compare(version, current) <= 0) fail(`${version} must be higher than the current version ${current}.`);
 const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
 if (branch !== 'main') fail(`You're on "${branch}". Switch to main first: git switch main`);
 if (gitOk('rev-parse', '-q', '--verify', `refs/tags/${version}`)) fail(`Tag ${version} already exists locally. Pick a new version.`);
 try { git('fetch', '--quiet', 'origin', 'main', '--tags'); }
 catch (e) { fail(`Couldn't reach GitHub (git fetch failed):\n${e.stderr || e.message}`); }
 if (gitOk('rev-parse', '-q', '--verify', `refs/tags/${version}`)) fail(`Tag ${version} already exists on GitHub. Pick a new version.`);
 const behind = Number(git('rev-list', '--count', 'HEAD..origin/main'));
 if (behind > 0) fail(`Your main is ${behind} commit(s) behind GitHub. Run git pull first.`);

 const dirty = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).split('\n').filter(Boolean);
 const otherDirty = dirty.filter(l => !RELEASE_FILES.includes(l.slice(3)));
 if (otherDirty.length) {
  console.log('\nThese files have uncommitted changes:');
  for (const l of otherDirty) console.log(`  ${l}`);
  console.log('They will NOT be in the release commit, but the checks below run with them in place,');
  console.log('so the build you test may differ from what gets tagged.');
  if (!await confirm(dryRun ? 'Continue the dry run?' : 'Release anyway?')) fail('Stopped. Commit or stash those changes, then run this again.');
 }


 const backup = new Map();
 for (const f of RELEASE_FILES) backup.set(f, await readFile(f, 'utf8'));
 const restore = async () => { for (const [f, text] of backup) await writeFile(f, text); };

 try {
  step(prepared ? `Version files already say ${version}; checking the rest` : `Bumping ${current} -> ${version}`);
  if (!prepared) {
   manifest.version = version;
   await writeJson('manifest.json', manifest);
   run('npm', ['version', version, '--no-git-tag-version', '--allow-same-version'], 'npm version');
  }
  const versions = await readJson('versions.json');
  if (versions[version] !== manifest.minAppVersion) {
   versions[version] = manifest.minAppVersion;
   await writeJson('versions.json', versions);
  }

  step('Updating CHANGELOG.md');
  const changelog = moveChangelog(backup.get('CHANGELOG.md'), version);
  if (changelog === null) console.log(`  Already has a "## ${version}" section.`);
  else { await writeFile('CHANGELOG.md', changelog); console.log(`  "## Unreleased" is now "## ${version}".`); }

  step('Running lint, tests, build and release validation (npm run release:prepare)');
  run('npm', ['run', 'release:prepare'], 'npm run release:prepare');

  if (dryRun) {
   await restore();
   console.log(`\nDry run passed for ${version}. Version files put back; nothing committed or pushed.`);
   return;
  }

  step('Committing');
  git('add', '--', ...RELEASE_FILES);
  if (gitOk('diff', '--cached', '--quiet')) console.log('  Nothing to commit; tagging the current commit.');
  else git('commit', '-m', `Release ${version}`);
 } catch (e) {
  await restore();
  console.error('\nVersion files were put back as they were.');
  throw e;
 }

 step(`Tagging ${version} and pushing`);
 git('tag', '-a', version, '-m', `Wardrobe ${version}`);
 const push = spawnSync('git', ['push', '--atomic', 'origin', 'HEAD:refs/heads/main', `refs/tags/${version}`], { stdio: 'inherit' });
 if (push.status !== 0) {
  fail(`Push failed. The release commit and tag ${version} exist locally only.\n` +
   `Fix the problem, then run: git push --atomic origin main ${version}\n` +
   `Or undo with: git tag -d ${version} && git reset --hard HEAD~1`);
 }

 const remote = git('remote', 'get-url', 'origin').replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '');
 console.log(`\nReleased ${version}. GitHub is building the draft release now:`);
 console.log(`  Progress: ${remote}/actions`);
 console.log(`  Draft:    ${remote}/releases`);
 console.log('Check it in a test vault, then publish the draft on GitHub.');
}

main().catch(e => {
 console.error(`\nRelease stopped: ${e instanceof ReleaseError ? e.message : e.stack || e}`);
 process.exit(1);
});
