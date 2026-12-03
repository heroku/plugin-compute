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

import {Messages} from '@salesforce/core';

import {PLUGIN_NAME} from './plugin-name.js';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages(PLUGIN_NAME, 'compute.errors');

// Shared by `get config` and `unset config` -- both validate requested keys against the same
// fetched map and must raise byte-identical text for a missing key, so this is the one source of
// truth for that check rather than duplicating the message in each command's own .md file.
export function requireConfigVar(configVars: Record<string, string>, name: string, key: string): string {
  if (!Object.hasOwn(configVars, key)) {
    throw messages.createError('error.configVarNotFound', [name, key]);
  }

  return configVars[key];
}

// Right-pads each key to the widest key's width (plus the runtime's own two-space minimum gap) so
// values line up in a column -- shared by `list config` and multi-key `get config` so the two
// commands agree visually when run back-to-back.
export function formatConfigVarLines(configVars: Record<string, string>): string[] {
  const keys = Object.keys(configVars);
  const width = Math.max(0, ...keys.map(key => key.length));
  return keys.map(key => `${key}:${' '.repeat(width - key.length + 2)}${configVars[key]}`);
}

// AppLink's add-on injects an access token and an API URL, named after the add-on attachment:
// HEROKU_APPLINK_TOKEN and HEROKU_APPLINK_API_URL by default, or HEROKU_APPLINK_<NAME>_TOKEN and
// _API_URL for an additional attachment. The platform sets them rather than the user, so listings
// hide them (`get config <key>` is the deliberate way to read one). Matching the whole shape, not
// just the prefix, keeps a var the user set themselves (e.g. HEROKU_APPLINK_DEBUG) visible. This is
// the one definition of "platform-injected" -- extend it here if more platform-set names appear.
const PLATFORM_CONFIG_VAR_PATTERN = /^HEROKU_APPLINK(?:_[A-Z0-9_]+)?_(?:TOKEN|API_URL)$/v;

export function isPlatformConfigVar(key: string): boolean {
  return PLATFORM_CONFIG_VAR_PATTERN.test(key);
}
