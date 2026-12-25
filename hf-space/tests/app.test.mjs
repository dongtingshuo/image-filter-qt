import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { applyFilter } from '../filters.js';

const sourceBytes = [30, 100, 200, 255, 200, 70, 20, 128, 88, 99, 55, 201, 255, 0, 150, 255];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

class ImageDataMock {
  constructor(bytes, width, height) {
    assert.equal(bytes.length, width * height * 4);
    this.data = bytes;
    this.width = width; this.height = height;
  }
}

function mockPage(WorkerImpl) {
  const pixels = new ImageDataMock(new Uint8ClampedArray(sourceBytes), 2, 2);
  const noOp = () => {};
  const context = {
    createLinearGradient: () => ({ addColorStop: noOp }),
    fillRect: noOp, beginPath: noOp, arc: noOp, fill: noOp, fillText: noOp,
    moveTo: noOp, lineTo: noOp, stroke: noOp, drawImage: noOp,
    getImageData: () => pixels,
    putImageData: data => { elements.result.rendered = data; },
  };
  const elements = Object.fromEntries(['original', 'result', 'download', 'status', 'mode', 'strength', 'value', 'upload'].map(id => [id, {}]));
  elements.mode.value = 'original'; elements.strength.value = '5';
  elements.original.getContext = elements.result.getContext = () => context;
  elements.result.toBlob = callback => callback(new Blob(['image'], { type: 'image/png' }));
  let filename;
  globalThis.document = {
    getElementById: id => elements[id],
    createElement: () => ({ click() { filename = this.download; } }),
  };
  globalThis.ImageData = ImageDataMock;
  globalThis.Worker = WorkerImpl;
  return { elements, filename: () => filename };
}

async function readApp() {
  await import('../app.js?' + Math.random());
}

async function waitForResult(elements) {
  for (let i = 0; i < 80 && elements.download.disabled; i++) await delay(10);
  assert.equal(elements.download.disabled, false);
  assert.equal(elements.status.textContent, '2 × 2 pixels • local processing');
}

function expected(mode, strength = 5) {
  return Array.from(applyFilter(new Uint8ClampedArray(sourceBytes), 2, 2, mode, strength));
}

test('a rejected Worker constructor preserves local filtering and PNG export', async () => {
  let attempts = 0;
  const { elements, filename } = mockPage(class {
    constructor() { attempts++; throw new Error('sandbox denied worker'); }
  });
  await readApp();
  await waitForResult(elements);
  assert.deepEqual(Array.from(elements.result.rendered.data), sourceBytes);
  elements.mode.value = 'gaussian'; elements.mode.onchange();
  elements.mode.value = 'invert'; elements.mode.onchange();
  await waitForResult(elements);
  assert.deepEqual(Array.from(elements.result.rendered.data), expected('invert'));
  assert.equal(attempts, 1);
  elements.download.onclick();
  assert.equal(filename(), 'filtered-invert.png');
});

test('a worker load error after transfer retries from the unmodified image bytes', async () => {
  let terminated = false, prevented = false;
  const { elements } = mockPage(class {
    postMessage(job, transfer) {
      structuredClone(job, { transfer });
      this.onerror({ preventDefault: () => { prevented = true; } });
    }
    terminate() { terminated = true; }
  });
  await readApp();
  await waitForResult(elements);
  assert.equal(terminated, true);
  assert.equal(prevented, true);
  assert.deepEqual(Array.from(elements.result.rendered.data), sourceBytes);
  elements.mode.value = 'gray'; elements.mode.onchange();
  await waitForResult(elements);
  assert.deepEqual(Array.from(elements.result.rendered.data), expected('gray'));
});

test('an asynchronous worker timeout retries on the main thread', async () => {
  let terminated = false;
  const { elements } = mockPage(class {
    postMessage() {}
    terminate() { terminated = true; }
  });
  const actualTimer = globalThis.setTimeout;
  globalThis.setTimeout = (fn, ms, ...args) => actualTimer(fn, ms === 10000 ? 10 : ms, ...args);
  try {
    await readApp(); await waitForResult(elements);
    assert.equal(terminated, true);
    assert.deepEqual(Array.from(elements.result.rendered.data), sourceBytes);
  } finally {
    globalThis.setTimeout = actualTimer;
  }
});

test('healthy worker results are retained and stale slider results are ignored', async () => {
  let target, jobs = [];
  const { elements } = mockPage(class {
    constructor() { target = this; }
    postMessage(job) { jobs.push(job); }
    terminate() { assert.fail('healthy worker was terminated'); }
  });
  await readApp();
  for (let i = 0; i < 40 && !jobs.length; i++) await delay(10);
  assert.equal(jobs.length, 1);
  elements.mode.value = 'cartoon'; elements.mode.onchange();
  elements.strength.value = '8'; elements.strength.oninput();
  for (let i = 0; i < 40 && jobs.length < 2; i++) await delay(10);
  assert.equal(jobs.length, 2);
  const reply = job => target.onmessage({ data: {
    id: job.id, w: job.w, h: job.h,
    buffer: applyFilter(new Uint8ClampedArray(job.buffer), job.w, job.h, job.mode, job.strength).buffer,
  } });
  reply(jobs[0]);
  assert.equal(elements.download.disabled, true);
  reply(jobs[1]);
  await waitForResult(elements);
  assert.deepEqual(Array.from(elements.result.rendered.data), expected('cartoon', 8));
});

test('the private iframe can run its single standalone script without requesting a worker', async () => {
  const entry = await readFile(new URL('../app.js', import.meta.url), 'utf-8');
  assert.doesNotMatch(entry, /^\s*import\s+.*from\s+/m);
  let attempts = 0;
  const { elements } = mockPage(class {
    constructor() { attempts++; throw new Error('iframe workers are denied'); }
  });
  globalThis.window = { self: {}, top: {} };
  try {
    await readApp();
    await waitForResult(elements);
    elements.mode.value = 'emboss'; elements.mode.onchange();
    await waitForResult(elements);
    assert.equal(attempts, 0);
    assert.deepEqual(Array.from(elements.result.rendered.data), expected('emboss'));
  } finally {
    delete globalThis.window;
  }
});
