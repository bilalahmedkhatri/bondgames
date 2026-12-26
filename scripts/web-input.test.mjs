import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blogLinkRel } from '../lib/blog/sponsorship.ts';
import { choiceInput, emailInput, readJsonInput, textInput } from '../lib/api-input.ts';

test('sponsored content and explicitly marked links qualify only external links', () => {
  assert.equal(blogLinkRel(true, true, undefined), 'sponsored noopener noreferrer');
  assert.equal(blogLinkRel(true, false, 'nofollow, SPONSORED'), 'sponsored noopener noreferrer');
  assert.equal(blogLinkRel(true, false, 'untrusted-attribute'), 'nofollow noopener noreferrer');
  assert.equal(blogLinkRel(false, true, 'sponsored'), 'noopener noreferrer');
});

function jsonRequest(body, type = 'application/json') {
  return new Request('https://www.bondsgame.click/api/submissions', {
    method: 'POST', headers: { 'Content-Type': type }, body,
  });
}

test('JSON input rejects incorrect type, malformed bodies and oversized bodies', async () => {
  assert.deepEqual(await readJsonInput(jsonRequest('{"type":"contact"}')), { type: 'contact' });
  await assert.rejects(readJsonInput(jsonRequest('{}', 'text/plain')), { status: 415 });
  await assert.rejects(readJsonInput(jsonRequest('[')), { status: 400 });
  await assert.rejects(readJsonInput(jsonRequest('[]')), { status: 400 });
  await assert.rejects(readJsonInput(jsonRequest(JSON.stringify({ text: '界'.repeat(11000) }))), { status: 413 });
});

test('field helpers normalize supported values and reject invalid input', () => {
  assert.equal(emailInput(' person@example.com '), 'person@example.com');
  assert.equal(choiceInput('game', 'target type', ['game', 'article']), 'game');
  assert.equal(textInput(undefined, 'Subject', 255, false), '');
  assert.throws(() => textInput({}, 'Name', 128), { status: 400 });
  assert.throws(() => emailInput('invalid'), { status: 400 });
  assert.throws(() => choiceInput('unknown', 'target type', ['game', 'article']), { status: 400 });
});
