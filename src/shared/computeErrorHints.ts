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

// Error keys whose action list depends on what went wrong; each has an `.apiVersion.actions` variant
// alongside the generic `.actions`. The permission hint is shared (`error.permission.actions`) so the
// permission name lives in exactly one place.
type ClassifiedErrorKey = 'error.connectApiRequestFailed' | 'error.herokuApiRequestFailed' | 'error.queryFailed';

const PERMISSION_CODES = new Set([
  'FORBIDDEN',
  'INSUFFICIENT_ACCESS',
  'INSUFFICIENT_ACCESS_ON_CROSS_REFERENCE_ENTITY',
  'INSUFFICIENT_ACCESS_OR_READONLY',
]);
const API_VERSION_CODES = new Set(['INVALID_TYPE']);

// Only used when the error carries no structured signal (code or HTTP status).
const PERMISSION_PATTERN = /INSUFFICIENT_ACCESS|insufficient access|forbidden|not authorized/iv;
const API_VERSION_PATTERN = /INVALID_TYPE|API version|sObject type .* is not supported/iv;

function codeFrom(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function dataCodes(data: unknown): string[] {
  const items: unknown[] = Array.isArray(data) ? data : [data];
  return items.flatMap(item => {
    const code = codeFrom((item as undefined | {errorCode?: unknown})?.errorCode);
    return code === undefined ? [] : [code];
  });
}

function structuredCodes(cause: unknown): string[] {
  if (typeof cause !== 'object' || cause === null) {
    return [];
  }

  const error = cause as {data?: unknown; errorCode?: unknown; name?: unknown};
  return [codeFrom(error.errorCode), codeFrom(error.name), ...dataCodes(error.data)].filter(
    (code): code is string => code !== undefined,
  );
}

function statusFrom(cause: unknown): number | undefined {
  if (typeof cause !== 'object' || cause === null) {
    return undefined;
  }

  const error = cause as {status?: unknown; statusCode?: unknown};
  const status = error.status ?? error.statusCode;
  if (typeof status === 'number') {
    return status;
  }

  // jsforce names an HttpApiError for the status when the response body carries no Salesforce code.
  for (const code of structuredCodes(cause)) {
    const fromCode = /^ERROR_HTTP_(?<status>\d{3})$/v.exec(code);
    if (fromCode?.groups?.status !== undefined) {
      return Number(fromCode.groups.status);
    }
  }

  return undefined;
}

// Sorts a failure into a permission problem, an unsupported API version / feature-not-enabled problem,
// or anything else, so the hint names the thing that is actually wrong. Structured signals (error
// codes, HTTP status) decide first; the message is matched only when the error carries none.
export function classifyFailure(cause: unknown): FailureKind {
  const codes = structuredCodes(cause);
  if (codes.some(code => PERMISSION_CODES.has(code))) {
    return 'permission';
  }

  if (codes.some(code => API_VERSION_CODES.has(code))) {
    return 'apiVersion';
  }

  if (statusFrom(cause) === 403) {
    return 'permission';
  }

  // A recognised-but-unrelated code (e.g. INVALID_SESSION_ID) is a clear-cut "something else".
  if (codes.some(code => /^[A-Z][A-Z0-9_]+$/v.test(code))) {
    return 'other';
  }

  const message = cause instanceof Error ? cause.message : String(cause);
  if (PERMISSION_PATTERN.test(message)) {
    return 'permission';
  }

  if (API_VERSION_PATTERN.test(message)) {
    return 'apiVersion';
  }

  return 'other';
}

// Deliberately does not attach `cause`: under --json sf prints the cause, and a proxy/network error can
// carry the proxy URL (including credentials) in its fields.
export function createClassifiedError(key: ClassifiedErrorKey, cause: unknown): SfError {
  const message = cause instanceof Error ? cause.message : String(cause);
  const error = messages.createError(key, [message]);
  const kind = classifyFailure(cause);
  if (kind === 'permission') {
    error.actions = messages.getMessages('error.permission.actions');
  } else if (kind === 'apiVersion') {
    error.actions = messages.getMessages(`${key}.apiVersion.actions`);
  }

  return error;
}
