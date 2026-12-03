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

export const proxyAwareFetch: typeof fetch = async (input, init) => {
  if (!hasProxyEnv()) {
    return fetch(input, init);
  }

  const response = await undiciFetch(input as Parameters<typeof undiciFetch>[0], {
    ...(init as Parameters<typeof undiciFetch>[1]),
    dispatcher: new EnvHttpProxyAgent(),
  });
  return response as unknown as Response;
};
