import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  seqAdd,
  seqCmp,
  seqDiff,
  seqLt,
  seqLe,
  seqGt,
  seqGe,
} from '../src/index.js';

const MAX = 0xffffffff;

// --- seqAdd ---

test('seqAdd adds without wrap', () => {
  assert.equal(seqAdd(1, 2), 3);
  assert.equal(seqAdd(0, 0), 0);
});

test('seqAdd wraps at 2^32', () => {
  assert.equal(seqAdd(MAX, 1), 0);
  assert.equal(seqAdd(MAX, 2), 1);
  assert.equal(seqAdd(MAX - 1, 3), 1);
});

test('seqAdd rejects out-of-range inputs', () => {
  assert.throws(() => seqAdd(-1, 0), RangeError);
  assert.throws(() => seqAdd(0, -1), RangeError);
  assert.throws(() => seqAdd(2 ** 32, 0), RangeError);
  assert.throws(() => seqAdd(1.5, 0), RangeError);
  assert.throws(() => seqAdd('1', 0), RangeError);
});

// --- seqCmp ---

test('seqCmp orders values within a window', () => {
  assert.equal(seqCmp(100, 200), -1);
  assert.equal(seqCmp(200, 100), 1);
  assert.equal(seqCmp(100, 100), 0);
});

test('seqCmp handles wraparound: 0 is just after MAX', () => {
  // In serial arithmetic, 0 is 1 greater than MAX.
  assert.equal(seqCmp(0, MAX), 1);
  assert.equal(seqCmp(MAX, 0), -1);
});

test('seqCmp handles values on opposite sides of the wrap point', () => {
  // 5 is ahead of MAX-5 by 11 (wrapping through 0).
  assert.equal(seqCmp(5, MAX - 5), 1);
  assert.equal(seqCmp(MAX - 5, 5), -1);
});

test('seqCmp treats exactly half-range as less', () => {
  // 2^31 apart: the sign of the signed subtraction is negative for a-b = -2^31,
  // so a is considered less than b. This is the boundary of the window.
  const a = 0;
  const b = 0x80000000; // 2^31
  assert.equal(seqCmp(a, b), -1);
  assert.equal(seqCmp(b, a), -1);
});

test('seqCmp rejects out-of-range inputs', () => {
  assert.throws(() => seqCmp(-1, 0), RangeError);
  assert.throws(() => seqCmp(0, 2 ** 32), RangeError);
  assert.throws(() => seqCmp(NaN, 0), RangeError);
});

// --- seqDiff ---

test('seqDiff returns forward distance', () => {
  assert.equal(seqDiff(10, 3), 7);
  assert.equal(seqDiff(3, 10), (3 - 10) >>> 0);
});

test('seqDiff wraps correctly', () => {
  assert.equal(seqDiff(3, MAX - 2), 6); // 3 - (MAX-2) = 6 mod 2^32
  assert.equal(seqDiff(0, MAX), 1);
  assert.equal(seqDiff(MAX, 0), MAX);
});

test('seqDiff rejects out-of-range inputs', () => {
  assert.throws(() => seqDiff(-1, 0), RangeError);
  assert.throws(() => seqDiff(0, 2 ** 32), RangeError);
});

// --- comparisons ---

test('seqLt, seqLe, seqGt, seqGe agree with seqCmp', () => {
  const a = 5;
  const b = 10;
  assert.equal(seqLt(a, b), true);
  assert.equal(seqLe(a, b), true);
  assert.equal(seqGt(a, b), false);
  assert.equal(seqGe(a, b), false);

  assert.equal(seqLt(b, a), false);
  assert.equal(seqLe(b, a), false);
  assert.equal(seqGt(b, a), true);
  assert.equal(seqGe(b, a), true);

  assert.equal(seqLt(a, a), false);
  assert.equal(seqLe(a, a), true);
  assert.equal(seqGt(a, a), false);
  assert.equal(seqGe(a, a), true);
});

test('comparison helpers wrap around the boundary', () => {
  assert.equal(seqLt(MAX, 0), true);
  assert.equal(seqGt(0, MAX), true);
  assert.equal(seqLe(MAX, 0), true);
  assert.equal(seqGe(0, MAX), true);
});
