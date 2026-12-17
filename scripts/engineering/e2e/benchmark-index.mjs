/**
 * Lighthouse's BenchmarkIndex, run inside the page: how fast this machine's
 * browser is right now. Copied from Lighthouse core/lib/page-functions.js
 * (computeBenchmarkIndex), unchanged.
 *
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * As of Chrome m86: 1000+ is a desktop-class device, 800+ a high-end Android
 * phone, 125+ a mid-tier Android phone (Moto G4), <125 a budget phone.
 * https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md
 */
export function computeBenchmarkIndex() {
  function benchmarkIndexGC() {
    const start = performance.now();
    let iterations = 0;

    while (performance.now() - start < 500) {
      let s = '';
      for (let j = 0; j < 10000; j++) s += 'a';
      if (s.length === 1) throw new Error('will never happen, but prevents compiler optimizations');

      iterations++;
    }

    const durationInSeconds = (performance.now() - start) / 1000;
    return Math.round(iterations / 10 / durationInSeconds);
  }

  function benchmarkIndexNoGC() {
    const arrA = [];
    const arrB = [];
    for (let i = 0; i < 100000; i++) arrA[i] = arrB[i] = i;

    const start = performance.now();
    let iterations = 0;

    while (iterations % 10 !== 0 || performance.now() - start < 500) {
      const src = iterations % 2 === 0 ? arrA : arrB;
      const tgt = iterations % 2 === 0 ? arrB : arrA;

      for (let j = 0; j < src.length; j++) tgt[j] = src[j];

      iterations++;
    }

    const durationInSeconds = (performance.now() - start) / 1000;
    return Math.round(iterations / 10 / durationInSeconds);
  }

  return (benchmarkIndexGC() + benchmarkIndexNoGC()) / 2;
}

/**
 * The phone we time on: a mid-tier phone, benchmark index 440. That is what
 * Lighthouse's default 4x slowdown makes of a high-end desktop (index
 * 1500-2000, middle 1760; throttling.md's multiplier table), and the 4x this
 * rig used on every machine before. A slower or busier machine needs less
 * slowdown to reach the same phone; it is never slowed more than 4x, so the
 * check is never looser than it was on a fast machine.
 */
export const PHONE_INDEX = 440;
export const MAX_SLOWDOWN = 4;

/** The CPU slowdown that turns a machine measuring `index` into that phone (1 to 4). */
export function slowdownFor(index) {
  if (!(index > 0)) return MAX_SLOWDOWN;
  return Math.min(MAX_SLOWDOWN, Math.max(1, index / PHONE_INDEX));
}
