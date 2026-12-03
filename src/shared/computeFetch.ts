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

import {EnvHttpProxyAgent, fetch as undiciFetch} from 'undici';

const PROXY_VARS = ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy'] as const;

// Node's built-in fetch ignores HTTP(S)_PROXY, so behind a corporate proxy the plugin's direct
// calls (starter-source download, log streaming) would fail while the rest of sf works. When a
// proxy variable is set, route through undici's env-aware agent (which also honors NO_PROXY);
// otherwise use the built-in fetch unchanged.
export function hasProxyEnv(env: NodeJS.ProcessEnv = process.env): boolean {
  return PROXY_VARS.some(name => (env[name] ?? '') !== '');
}

let proxyAgent: EnvHttpProxyAgent | undefined;

// Built lazily and reused so every request shares one connection pool. The agent reads the proxy
// environment once, when it is first created. A malformed proxy URL makes undici throw an error
// whose fields can echo the URL (and any credentials in it), so the original error is dropped.
function getProxyAgent(): EnvHttpProxyAgent {
  if (proxyAgent === undefined) {
    try {
      proxyAgent = new EnvHttpProxyAgent();
    } catch {
      throw new Error('The HTTPS_PROXY/HTTP_PROXY environment variable is not a valid proxy URL. Check its value and try again.');
    }
  }

  return proxyAgent;
}

// For tests that change the proxy environment between cases.
export function resetProxyAgentForTests(): void {
  proxyAgent = undefined;
}

export async function proxyAwareFetch(url: string | URL, init?: RequestInit): Promise<Response> {
  if (!hasProxyEnv()) {
    return fetch(url, init);
  }

  // The built-in and undici fetch share the same wire types, but their TypeScript declarations are
  // distinct, so these casts only bridge that declaration gap; they change nothing at runtime.
  const response = await undiciFetch(url, {
    ...(init as Parameters<typeof undiciFetch>[1]),
    dispatcher: getProxyAgent(),
  });
  return response as unknown as Response;
}
