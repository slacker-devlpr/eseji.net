import assert from 'node:assert/strict';
import test from 'node:test';
import { validateAnalysisContext, MAX_TOPIC_LENGTH, MAX_TARGET_WORDS } from './analysis-context.js';
import handler from '../api/analyze.js';

test('accepts optional context and valid boundaries', () => {
  for (const context of [
    {},
    { topic: null, length: null },
    { topic: '', length: 1 },
    { topic: 'a'.repeat(MAX_TOPIC_LENGTH), length: MAX_TARGET_WORDS },
  ]) {
    assert.equal(validateAnalysisContext(context), null);
  }
});

test('rejects oversized or incorrectly typed context', () => {
  for (const context of [
    { topic: 'a'.repeat(MAX_TOPIC_LENGTH + 1) },
    { topic: {} },
    { topic: 123 },
    ...[0, -1, 1.5, '200', {}, [], Infinity, NaN, MAX_TARGET_WORDS + 1].map(
      (length) => ({ length }),
    ),
  ]) {
    assert.ok(validateAnalysisContext(context));
  }
});

test('serverless endpoint rejects invalid context before verification', async () => {
  let status;
  let body;
  const res = {
    status(code) { status = code; return this; },
    json(value) { body = value; return this; },
  };
  for (const context of [
    { topic: 'a'.repeat(1_000_000), length: 200 },
    { topic: 'Test', length: -1 },
  ]) {
    status = undefined;
    body = undefined;
    await handler({
      method: 'POST',
      headers: {},
      socket: { remoteAddress: 'context-test' },
      body: { type: 'text', text: 'Test', ...context },
    }, res);
    assert.equal(status, 400);
    assert.ok(body.error);
  }
});
