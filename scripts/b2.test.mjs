import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKey,
  contentHash,
  encodeB2Path,
  normalizePrefix,
  publicUrlFor,
} from './lib/b2.mjs';

test('normalizePrefix keeps a single trailing slash', () => {
  assert.equal(normalizePrefix('games'), 'games/');
  assert.equal(normalizePrefix('/games/'), 'games/');
  assert.equal(normalizePrefix(''), '');
});

test('encodeB2Path preserves slashes and encodes spaces', () => {
  assert.equal(encodeB2Path('games/a b.webp'), 'games/a%20b.webp');
  assert.equal(encodeB2Path('games/a/b.webp'), 'games/a/b.webp');
});

test('buildKey uses prefix, slug, hash, kind', () => {
  assert.equal(
    buildKey({ prefix: 'games', slug: 'crimson-desert', kind: 'cover', hash: 'abc123' }),
    'games/crimson-desert-abc123-cover.webp',
  );
});

test('publicUrlFor joins without a double slash', () => {
  assert.equal(
    publicUrlFor('https://example.com/file/bucket/', 'games/crimson-desert-abc123-cover.webp'),
    'https://example.com/file/bucket/games/crimson-desert-abc123-cover.webp',
  );
});

test('contentHash is a stable 12-char sha256 prefix', () => {
  const first = contentHash(Buffer.from('same'));
  const second = contentHash(Buffer.from('same'));
  assert.equal(first, second);
  assert.equal(first.length, 12);
  assert.notEqual(first, contentHash(Buffer.from('different')));
});
