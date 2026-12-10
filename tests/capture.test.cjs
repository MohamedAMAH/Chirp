const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

const source = readFileSync(
  require.resolve("../out/renderer/processor"),
  "utf8",
);

function capture() {
  const messages = [];
  let Processor;
  runInNewContext(source, {
    AudioWorkletProcessor: class {
      port = { postMessage: (message) => messages.push(message) };
    },
    registerProcessor: (_name, implementation) => (Processor = implementation),
  });
  return { messages, processor: new Processor() };
}

test("release captures the last microphone frame before ending", () => {
  const { processor, messages } = capture();
  processor.process([[new Float32Array(2000).fill(0.25)]]);
  processor.port.onmessage({ data: "end" });
  assert.equal(messages.length, 1);
  assert.equal(messages[0], "started");
  assert.equal(processor.process([[new Float32Array(128).fill(0.5)]]), false);

  const [, block, tail, end] = messages;
  assert.equal(block.length, 2048);
  assert.ok(block.slice(0, 2000).every((sample) => sample === 0.25));
  assert.ok(block.slice(2000).every((sample) => sample === 0.5));
  assert.equal(tail.length, 80);
  assert.ok(tail.every((sample) => sample === 0.5));
  assert.equal(end, "end");
  assert.equal(processor.process([[Float32Array.of(1)]]), false);
  assert.equal(messages.length, 4);
});

test("cancel discards audio even when a release is pending", () => {
  const { processor, messages } = capture();
  processor.process([[Float32Array.of(0.25)]]);
  processor.port.onmessage({ data: "end" });
  processor.port.onmessage({ data: "cancel" });
  assert.equal(processor.process([[Float32Array.of(0.5)]]), false);
  assert.deepEqual(messages, ["started"]);
});
