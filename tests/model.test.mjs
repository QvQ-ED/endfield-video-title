import assert from 'node:assert/strict';
import { test } from 'node:test';
import { interval, titleOpacity, formats, canvasSize } from '../dist/model.js';

test('rejects invalid intervals and clamps to duration', () => {
  assert.equal(interval(6, 4, 10), null);
  assert.equal(interval('', 4, 10), null);
  assert.equal(interval(10, 20, 10), null);
  assert.deepEqual(interval(-2, 20, 10), { start: 0, end: 10 });
});

test('limits overlapping fades to half of the title interval', () => {
  const times = { start: 2, end: 4 };
  assert.equal(titleOpacity(1, times, 5), 0);
  assert.equal(titleOpacity(2.5, times, 5), 0.5);
  assert.equal(titleOpacity(3, times, 5), 1);
  assert.equal(titleOpacity(4, times, 5), 0);
  assert.equal(titleOpacity(4, times, 0), 0);
});

test('only offers supported encodings with audio', () => {
  assert.deepEqual(formats(type => type === 'video/webm;codecs=vp8,opus'), [
    { label: 'WebM', extension: 'webm', mime: 'video/webm;codecs=vp8,opus' },
  ]);
  assert.deepEqual(formats(() => false), []);
});

test('preserves portrait orientation and rounds dimensions to even pixels', () => {
  assert.deepEqual(canvasSize(2160, 3840), { width: 1080, height: 1920 });
  assert.deepEqual(canvasSize(641, 481), { width: 640, height: 480 });
});
