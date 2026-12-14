import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import vm from 'node:vm';
const result = await build({ entryPoints: ['src/picks.ts'], bundle: true, write: false, format: 'cjs', platform: 'node' });
const module = { exports: {} };
vm.runInNewContext(result.outputFiles[0].text, { module, exports: module.exports });
const { rowPicks, toggleKept } = module.exports;
const key = item => item.path;
const hat = { path: 'Hat.md' }, watch = { path: 'Watch.md' }, scarf = { path: 'Scarf.md' };
const paths = items => Array.from(items, key);
test('a single centred pick still works on its own', () => {
 assert.deepEqual(paths(rowPicks([], hat, key)), ['Hat.md']);
 assert.deepEqual(paths(rowPicks([], null, key)), []);
});
test('kept pieces come first, then the centred piece', () => {
 assert.deepEqual(paths(rowPicks([hat, watch], scarf, key)), ['Hat.md', 'Watch.md', 'Scarf.md']);
 assert.deepEqual(paths(rowPicks([hat, watch], null, key)), ['Hat.md', 'Watch.md']);
});
test('a centred piece that is already kept is not repeated', () => {
 assert.deepEqual(paths(rowPicks([hat, watch], { path: 'Watch.md' }, key)), ['Hat.md', 'Watch.md']);
});
test('toggling keeps or releases a piece without changing the original', () => {
 const kept = [hat];
 assert.deepEqual(paths(toggleKept(kept, watch, key)), ['Hat.md', 'Watch.md']);
 assert.deepEqual(paths(toggleKept(kept, { path: 'Hat.md' }, key)), []);
 assert.deepEqual(paths(kept), ['Hat.md']);
});
