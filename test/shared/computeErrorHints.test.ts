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

import {describe, expect, it} from 'vitest';

import {classifyFailure, createClassifiedError} from '../../src/shared/computeErrorHints.js';

// Mirrors jsforce's HttpApiError: the Salesforce code is the error's `name` and `errorCode`, and `data`
// holds the raw response body (an object, or an array of objects).
class HttpApiError extends Error {
  public readonly data?: unknown;
  public readonly errorCode: string;

  public constructor(message: string, errorCode: string, data?: unknown) {
    super(message);
    this.name = errorCode;
    this.errorCode = errorCode;
    this.data = data;
  }
}

function httpApiError(message: string, errorCode: string, data?: unknown): HttpApiError {
  return new HttpApiError(message, errorCode, data);
}

describe('computeErrorHints', () => {
  describe('classifyFailure', () => {
    it.each([
      'INSUFFICIENT_ACCESS',
      'INSUFFICIENT_ACCESS_OR_READONLY',
      'INSUFFICIENT_ACCESS_ON_CROSS_REFERENCE_ENTITY',
      'FORBIDDEN',
    ])('classifies the %s error code as permission, whatever the message says', code => {
      expect(classifyFailure(httpApiError('something unrelated', code))).toBe('permission');
    });

    it('reads the code from `data`, whether it is an object or an array', () => {
      const asObject = Object.assign(new Error('nope'), {data: {errorCode: 'INSUFFICIENT_ACCESS'}});
      const asArray = Object.assign(new Error('nope'), {data: [{errorCode: 'INSUFFICIENT_ACCESS_OR_READONLY'}]});

      expect(classifyFailure(asObject)).toBe('permission');
      expect(classifyFailure(asArray)).toBe('permission');
    });

    it('classifies INVALID_TYPE as an API version problem', () => {
      expect(classifyFailure(httpApiError('sObject type is gone', 'INVALID_TYPE'))).toBe('apiVersion');
    });

    it.each([
      [{status: 403}, 'a numeric status'],
      [{statusCode: 403}, 'a numeric statusCode'],
      [httpApiError('Forbidden-ish', 'ERROR_HTTP_403'), 'a jsforce ERROR_HTTP_403 name'],
    ])('classifies a 403 as permission (%#: %2$s)', (extra, _label) => {
      const error = Object.assign(new Error('nope'), extra);
      expect(classifyFailure(error)).toBe('permission');
    });

    it('trusts a structured code over the message', () => {
      // The message mentions permissions, but the code says the session expired.
      expect(classifyFailure(httpApiError('INSUFFICIENT_ACCESS in the text', 'INVALID_SESSION_ID'))).toBe('other');
    });

    it.each([
      ['INSUFFICIENT_ACCESS: no access', 'permission'],
      ['you are not authorized to do that', 'permission'],
      ["sObject type 'PlatformComputeApp' is not supported", 'apiVersion'],
      ['INVALID_TYPE: nope', 'apiVersion'],
      ['requires API version 68.0', 'apiVersion'],
    ] as const)('falls back to the message when there is no structured signal: %s -> %s', (message, kind) => {
      expect(classifyFailure(new Error(message))).toBe(kind);
    });

    it.each([
      'socket hang up',
      'INVALID_SESSION_ID: Session expired',
      'connect ECONNREFUSED 127.0.0.1:403',
      'request 4030 failed',
      'feature not supported by this proxy',
    ])('returns other for %s', message => {
      expect(classifyFailure(new Error(message))).toBe('other');
    });

    it('classifies a non-Error cause by its text', () => {
      expect(classifyFailure('INSUFFICIENT_ACCESS')).toBe('permission');
      expect(classifyFailure(undefined)).toBe('other');
    });
  });

  describe('createClassifiedError', () => {
    it('names the Develop Compute permission only for permission failures', () => {
      const permission = createClassifiedError('error.queryFailed', httpApiError('denied', 'INSUFFICIENT_ACCESS'));
      expect(permission.actions?.join(' ')).toContain('Develop Compute');

      const other = createClassifiedError('error.queryFailed', new Error('socket hang up'));
      expect(other.actions?.join(' ')).not.toContain('Develop Compute');
      expect(other.actions?.join(' ')).not.toContain('DeployCompute');
    });

    it.each(['error.connectApiRequestFailed', 'error.herokuApiRequestFailed', 'error.queryFailed'] as const)(
      'gives %s the one shared permission hint',
      key => {
        const shared = createClassifiedError('error.queryFailed', httpApiError('denied', 'INSUFFICIENT_ACCESS')).actions;
        const error = createClassifiedError(key, httpApiError('denied', 'INSUFFICIENT_ACCESS'));

        expect(error.actions).toEqual(shared);
        expect(error.actions?.join(' ')).toContain('Develop Compute');
      },
    );

    it('points at the API version for unsupported-version failures', () => {
      const error = createClassifiedError('error.connectApiRequestFailed', httpApiError('bad type', 'INVALID_TYPE'));

      expect(error.actions?.join(' ')).toContain('API version 68.0 or later');
      expect(error.message).toContain('bad type');
    });

    it('does not attach the cause, so --json cannot print a proxy URL carried on it', () => {
      const cause = Object.assign(new Error('bad proxy'), {input: 'http://user:p/ss@proxy:8080'});
      const error = createClassifiedError('error.queryFailed', cause);

      expect(error.cause).toBeUndefined();
      expect(JSON.stringify(error, Object.getOwnPropertyNames(error))).not.toContain('p/ss');
    });
  });
});
