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

import {Messages, type SfError} from '@salesforce/core';

import {PLUGIN_NAME} from './plugin-name.js';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages(PLUGIN_NAME, 'compute.errors');

export type FailureKind = 'apiVersion' | 'other' | 'permission';

// Error keys whose action list depends on what went wrong; each has `.permission.actions` and
// `.apiVersion.actions` variants alongside the generic `.actions`.
type ClassifiedErrorKey =
  | 'error.buildOutputFetchFailed'
  | 'error.connectApiRequestFailed'
  | 'error.herokuApiRequestFailed'
  | 'error.queryFailed';

const PERMISSION_PATTERN = /INSUFFICIENT_ACCESS|INVALID_SESSION_ID|insufficient access|forbidden|not authorized|\b403\b/iv;
const API_VERSION_PATTERN = /INVALID_TYPE|not supported|API version|sObject type .* is not supported/iv;

// Sorts a failure message into a permission problem, an unsupported API version / feature-not-enabled
// problem, or anything else, so the hint names the thing that is actually wrong.
export function classifyFailure(message: string): FailureKind {
  if (PERMISSION_PATTERN.test(message)) {
    return 'permission';
  }

  if (API_VERSION_PATTERN.test(message)) {
    return 'apiVersion';
  }

  return 'other';
}

export function createClassifiedError(key: ClassifiedErrorKey, cause: unknown): SfError {
  const message = cause instanceof Error ? cause.message : String(cause);
  const error = messages.createError(key, [message], [], cause instanceof Error ? cause : undefined);
  const kind = classifyFailure(message);
  if (kind !== 'other') {
    error.actions = messages.getMessages(`${key}.${kind}.actions`);
  }

  return error;
}
