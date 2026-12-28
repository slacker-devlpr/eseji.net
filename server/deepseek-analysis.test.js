import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeEssayWithDeepSeek } from './essay-analysis.js';
import { generateTopic } from './deepseek.js';
import { validAnalysisImages } from './analysis-context.js';

test('DeepSeek Flash handles topics, text and handwritten image inputs', async (t) => {
  const previousKey = process.env.DEEPSEEK_API_KEY;
  process.env.DEEPSEEK_API_KEY = 'test-key';
  t.after(() => {
    if (previousKey === undefined) delete process.env.DEEPSEEK_API_KEY;
    else process.env.DEEPSEEK_API_KEY = previousKey;
  });
  const calls = [];
  const responses = [
    { topic: 'Tema', instructions: 'Navodila' },
    { annotated_text: 'Besedilo' },
    { grade: 4, analysis: 'Analiza', improvements: 'Predlogi' },
    { annotated_text: 'Prepis s slike' },
    { grade: 3, analysis: 'Analiza', improvements: 'Predlogi' },
  ];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.deepseek.com/chat/completions');
    const body = JSON.parse(options.body);
    calls.push(body);
    assert.equal(body.model, 'deepseek-flash');
    assert.deepEqual(body.response_format, { type: 'json_object' });
    return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(responses.shift()) } }] });
  });
  assert.equal((await generateTopic()).topic, 'Tema');
  assert.equal((await analyzeEssayWithDeepSeek({ type: 'text', text: 'Besedilo', topic: 'Tema', length: 200 })).grade, 4);
  const images = [{ mimeType: 'image/jpeg', data: 'YWJj' }, { mimeType: 'image/png', data: 'ZGVm' }];
  const result = await analyzeEssayWithDeepSeek({ type: 'image', images, topic: 'Tema', length: 200 });
  assert.equal(result.annotated_text, 'Prepis s slike');
  assert.deepEqual(calls[3].messages[1].content.slice(1), [
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,YWJj' } },
    { type: 'image_url', image_url: { url: 'data:image/png;base64,ZGVm' } },
  ]);
  assert.match(calls[4].messages[1].content, /Prepis s slike/);
  assert.equal(responses.length, 0);
});

test('image input validation rejects unsupported types and malformed base64', () => {
  assert.equal(validAnalysisImages([{ mimeType: 'image/jpeg', data: 'YWJj' }]), true);
  assert.equal(validAnalysisImages([{ mimeType: 'application/pdf', data: 'YWJj' }]), false);
  assert.equal(validAnalysisImages([{ mimeType: 'image/jpeg', data: 'invalid!' }]), false);
  assert.equal(validAnalysisImages([]), false);
});
