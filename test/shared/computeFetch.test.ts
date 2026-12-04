/*
 * Copyright 2026, Salesforce, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {hasProxyEnv, proxyAwareFetch, resetProxyAgentForTests} from '../../src/shared/computeFetch.js';

// The error proxyAwareFetch rejects with (or a stand-in error if it unexpectedly resolves).
async function rejection(): Promise<Error> {
  try {
    await proxyAwareFetch('https://example.com/');
  } catch (error) {
    return error as Error;
  }

  return new Error('expected proxyAwareFetch to reject');
}

describe('computeFetch', () => {
  afterEach(() => {
    resetProxyAgentForTests();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each(['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy'])('detects %s', name => {
    expect(hasProxyEnv({[name]: 'http://proxy.example:8080'})).toBe(true);
  });

  it('reports no proxy when none is set or the value is empty', () => {
    expect(hasProxyEnv({})).toBe(false);
    expect(hasProxyEnv({HTTPS_PROXY: ''})).toBe(false);
  });

  it('uses the built-in fetch when no proxy variable is set', async () => {
    for (const name of ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy']) {
      vi.stubEnv(name, '');
    }

    const stub = vi.fn().mockResolvedValue(new Response('ok'));
    vi.stubGlobal('fetch', stub);

    await proxyAwareFetch('https://example.com/');

    expect(stub).toHaveBeenCalledOnce();
  });

  it('bypasses the built-in fetch and goes through the proxy when a proxy variable is set', async () => {
    vi.stubEnv('HTTPS_PROXY', 'http://127.0.0.1:9');
    const stub = vi.fn();
    vi.stubGlobal('fetch', stub);

    // Nothing listens on the proxy port, so the request fails -- which proves it was routed there.
    await expect(proxyAwareFetch('https://example.com/')).rejects.toThrow();

    expect(stub).not.toHaveBeenCalled();
  });

  it('throws a clean error that omits a malformed proxy URL and its credentials', async () => {
    vi.stubEnv('HTTPS_PROXY', 'http://user:p/ss@proxy:8080');

    const error = await rejection();

    expect(error.message).toContain('not a valid proxy URL');
    expect(error.message).not.toContain('p/ss');
    expect(error.message).not.toContain('user');
    expect(error.cause).toBeUndefined();
    expect(JSON.stringify(error, Object.getOwnPropertyNames(error))).not.toContain('p/ss');
  });

  it('keeps its proxy agent across calls and re-reads the proxy settings only after a reset', async () => {
    vi.stubEnv('HTTPS_PROXY', 'http://127.0.0.1:9');
    expect((await rejection()).message).not.toContain('not a valid proxy URL');

    // The agent already exists, so the now-malformed setting is not read again...
    vi.stubEnv('HTTPS_PROXY', 'http://user:p/ss@proxy:8080');
    expect((await rejection()).message).not.toContain('not a valid proxy URL');

    // ...until the agent is reset.
    resetProxyAgentForTests();
    expect((await rejection()).message).toContain('not a valid proxy URL');
  });
});
