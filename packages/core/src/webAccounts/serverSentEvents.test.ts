import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serverSentEvents } from './serverSentEvents.ts';

async function events(text: string): Promise<Record<string, unknown>[]> {
  const read: Record<string, unknown>[] = [];
  for await (const event of serverSentEvents(new Response(text))) {
    read.push(event);
  }
  return read;
}

test('a final event without a trailing newline is still read when the stream ends', async () => {
  assert.deepEqual(await events('data: {"a":1}\n\ndata: {"b":2}'), [{ a: 1 }, { b: 2 }]);
  assert.deepEqual(await events('data: {"only":true}'), [{ only: true }]);
});

test('a stream ending in [DONE] reads its events and stops there', async () => {
  assert.deepEqual(await events('data: {"a":1}\n\ndata: [DONE]\n\ndata: {"b":2}\n\n'), [{ a: 1 }]);
});
