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

import {hasProxyEnv, proxyAwareFetch} from '../../src/shared/computeFetch.js';

describe('computeFetch', () => {
  afterEach(() => {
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
});
