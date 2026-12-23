/**
 * People who open the MCP address land on the page; clients keep the exact 405.
 * A call without a working key names that page.
 */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { keyRequiredMessage } from '../src/access.js';
import { AfriRateClient } from '../src/afrirate.js';
import { loadConfig } from '../src/config.js';
import { CONNECT_PAGE, isBrowserVisit } from '../src/page.js';
import { startStub } from './stub.js';

test('only a GET that asks for HTML, and not for a stream, is a browser visit', () => {
  const chrome = 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8';
  assert.equal(isBrowserVisit('GET', chrome), true);
  assert.equal(isBrowserVisit('GET', 'Text/HTML;q=0.9'), true);
  assert.equal(isBrowserVisit('GET', undefined), false);
  assert.equal(isBrowserVisit('GET', '*/*'), false);
  assert.equal(isBrowserVisit('GET', 'text/event-stream'), false);
  assert.equal(isBrowserVisit('GET', 'application/json, text/event-stream'), false);
  assert.equal(isBrowserVisit('GET', 'text/html, text/event-stream'), false);
  assert.equal(isBrowserVisit('POST', chrome), false);
  assert.equal(isBrowserVisit('DELETE', chrome), false);
});

test('a call with no key names the page', () => {
  assert.ok(keyRequiredMessage().includes(CONNECT_PAGE));
});

test('a call with a key AfriRate refuses names the page', async () => {
  const stub = await startStub(() => ({ status: 401, body: { error: { code: 'unauthorized', message: 'Invalid or inactive API key.' } } }));
  after(() => stub.close());
  const config = loadConfig({ AFRIRATE_API_BASE: stub.base } as NodeJS.ProcessEnv);
  const api = new AfriRateClient({ ...config, apiKey: `ar_${'0a'.repeat(16)}`, keyOwner: 'caller' });
  await assert.rejects(api.rates({ country: 'KE' }), (err: Error) => err.message.includes(CONNECT_PAGE));
});
