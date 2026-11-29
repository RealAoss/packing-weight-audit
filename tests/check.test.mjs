import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transform } from '../transform.mjs';

const sample = readFileSync(new URL('../example.txt', import.meta.url), 'utf8');
const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));
test('worked example and standard input', () => {
  const result = transform(sample);
  assert.ok(result.includes("Remaining: 3.00 kg"), result);
  const run = spawnSync(process.execPath, [cli, '-'], { input: sample, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, result + '\n');
});
test('empty input is rejected', () => {
  assert.throws(() => transform('  '));
  assert.notEqual(spawnSync(process.execPath, [cli], {input: ''}).status, 0);
});
test('remaining weight is rounded and overweight is reported', () => {
  assert.ok(transform('0.3\nA | 1 | 0.1\nB | 1 | 0.2').endsWith('Remaining: 0.00 kg'));
  assert.ok(transform('5\nBooks | 3 | 2').endsWith('Over by 1.00 kg'));
});
