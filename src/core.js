/**
 * TCP sequence number arithmetic.
 *
 * TCP sequence numbers are unsigned 32-bit integers that wrap around.
 * The serial number arithmetic defined in RFC 1982 gives a total order on
 * sequence numbers within a window smaller than 2^31. This module implements
 * that arithmetic so that window calculations (e.g. "is this ACK ahead of
 * that one?") work correctly across the wrap point.
 *
 * The key decision: comparisons are made using signed 32-bit subtraction,
 * which is the standard trick for serial number arithmetic. Two sequence
 * numbers are considered equal only when they are bit-for-bit identical;
 * otherwise the one that is "closer" modulo 2^32 is greater. This means
 * that for any pair of distinct sequence numbers, exactly one is greater,
 * but the ordering is not transitive when values are spread more than 2^31
 * apart. That is inherent to TCP sequence arithmetic and is the awkward
 * edge users should be aware of.
 */

const UINT32 = 0xffffffff;

/**
 * Add two 32-bit sequence numbers modulo 2^32.
 *
 * @param {number} a - first sequence number (0..2^32-1)
 * @param {number} b - second sequence number (0..2^32-1)
 * @returns {number} (a + b) mod 2^32
 * @throws {RangeError} if either argument is not an integer in [0, 2^32-1]
 */
export function seqAdd(a, b) {
  validate(a);
  validate(b);
  return (a + b) >>> 0;
}

/**
 * Compare two sequence numbers using serial number arithmetic.
 *
 * @param {number} a - first sequence number
 * @param {number} b - second sequence number
 * @returns {number} -1 if a < b, 0 if a === b, 1 if a > b
 * @throws {RangeError} if either argument is not an integer in [0, 2^32-1]
 */
export function seqCmp(a, b) {
  validate(a);
  validate(b);
  if (a === b) return 0;
  // Signed subtraction: if the difference is positive, a is ahead of b.
  // The >>> 0 is not needed because we only inspect the sign.
  const diff = (a - b) | 0;
  return diff > 0 ? 1 : -1;
}

/**
 * Compute the forward distance from b to a modulo 2^32.
 *
 * This is the number of sequence numbers that must be added to b to reach a,
 * assuming a is within 2^31-1 ahead of b. If a is behind b, the result is a
 * large number close to 2^32 (i.e. it wraps).
 *
 * @param {number} a - target sequence number
 * @param {number} b - base sequence number
 * @returns {number} (a - b) mod 2^32
 * @throws {RangeError} if either argument is not an integer in [0, 2^32-1]
 */
export function seqDiff(a, b) {
  validate(a);
  validate(b);
  return (a - b) >>> 0;
}

/**
 * @param {number} a
 * @param {number} b
 * @returns {boolean} true if a < b in serial number arithmetic
 */
export function seqLt(a, b) {
  return seqCmp(a, b) < 0;
}

/**
 * @param {number} a
 * @param {number} b
 * @returns {boolean} true if a <= b in serial number arithmetic
 */
export function seqLe(a, b) {
  return seqCmp(a, b) <= 0;
}

/**
 * @param {number} a
 * @param {number} b
 * @returns {boolean} true if a > b in serial number arithmetic
 */
export function seqGt(a, b) {
  return seqCmp(a, b) > 0;
}

/**
 * @param {number} a
 * @param {number} b
 * @returns {boolean} true if a >= b in serial number arithmetic
 */
export function seqGe(a, b) {
  return seqCmp(a, b) >= 0;
}

function validate(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > UINT32) {
    throw new RangeError(`expected an integer in [0, 2^32-1], got ${n}`);
  }
}
