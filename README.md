# mini-tcp-sequence-number-arithmetic

Compare and add TCP sequence numbers with unsigned 32-bit wraparound semantics.

```js
import { seqAdd, seqCmp, seqDiff, seqLt, seqGt } from 'mini-tcp-sequence-number-arithmetic';

// Sequence numbers wrap at 2^32-1.
seqAdd(0xffffffff, 1); // 0

// 0 is just after 0xffffffff in TCP sequence space.
seqCmp(0, 0xffffffff); // 1
seqLt(0xffffffff, 0);  // true

// Forward distance from 0xfffffffe to 3 is 5 (wrapping through 0).
seqDiff(3, 0xfffffffe); // 5

// The helpers are thin wrappers over seqCmp.
seqGt(5, 0xfffffff0); // true
```

## Why this exists

TCP sequence numbers are 32-bit unsigned values that wrap around. A naive
comparison such as `a < b` gives the wrong answer once the sequence space
wraps, which breaks window calculations (for example, deciding whether an
ACK acknowledges data past the current window). This library implements the
serial number arithmetic from RFC 1982 so those comparisons behave correctly
within a window smaller than 2^31.

The trade-off is that the ordering is only meaningful within a 2^31 window.
Two sequence numbers that differ by exactly 2^31 are ambiguous: this library
treats the one with the smaller signed difference as less. That matches the
common implementation trick of subtracting as signed 32-bit integers, and it
keeps the functions small and dependency-free.

## The awkward edge

Because the comparison is based on signed 32-bit subtraction, the ordering is
not transitive when values span more than 2^31. For example, `seqCmp(0, 0x80000000)`
is `-1` and `seqCmp(0x80000000, 0)` is `1`, but you cannot chain three values
that are each more than 2^31 apart and expect a consistent total order. Use
these functions only when all values you compare lie within a single 2^31
window, which is the normal case in TCP.

All functions validate their inputs and throw a `RangeError` for anything
that is not an integer in `[0, 2^32-1]`.
