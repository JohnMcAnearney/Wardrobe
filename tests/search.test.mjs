import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import vm from 'node:vm';
const result = await build({ entryPoints: ['src/search.ts'], bundle: true, write: false, format: 'cjs', platform: 'node' });
const module = { exports: {} };
vm.runInNewContext(result.outputFiles[0].text, { module, exports: module.exports });
const { matchesSearch } = module.exports;
const shirt = 'Gant-Navy-Corduroy-Oxford_Shirt';
test('an empty search shows every piece', () => {
 assert.equal(matchesSearch(shirt, ''), true);
 assert.equal(matchesSearch(shirt, '   '), true);
});
test('words match in any order, ignoring case and separators', () => {
 assert.equal(matchesSearch(shirt, 'navy shirt'), true);
 assert.equal(matchesSearch(shirt, 'SHIRT navy'), true);
 assert.equal(matchesSearch(shirt, 'oxford_shirt'), true);
 assert.equal(matchesSearch('H&M-Coolmax-White-T_Shirt-Boxy', 'h&m white'), true);
});
test('partial words match from the start of a word', () => {
 assert.equal(matchesSearch(shirt, 'cord'), true);
 assert.equal(matchesSearch(shirt, 'roy'), false);
});
test('every word must match', () => {
 assert.equal(matchesSearch(shirt, 'navy jumper'), false);
 assert.equal(matchesSearch('Levis-Regular_Fit-Blue-Jeans', 'black'), false);
});
test('accents are ignored', () => {
 assert.equal(matchesSearch('Café-Linen-Shirt', 'cafe'), true);
});
