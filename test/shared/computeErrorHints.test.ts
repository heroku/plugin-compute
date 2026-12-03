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

describe('computeErrorHints', () => {
  it.each([
    ['INSUFFICIENT_ACCESS: no access', 'permission'],
    ['INVALID_SESSION_ID: Session expired', 'permission'],
    ['HTTP 403', 'permission'],
    ["sObject type 'PlatformComputeApp' is not supported", 'apiVersion'],
    ['INVALID_TYPE: nope', 'apiVersion'],
    ['socket hang up', 'other'],
  ] as const)('classifies %s as %s', (message, kind) => {
    expect(classifyFailure(message)).toBe(kind);
  });

  it('names the Develop Compute permission only for permission failures', () => {
    const permission = createClassifiedError('error.queryFailed', new Error('INSUFFICIENT_ACCESS'));
    expect(permission.actions?.join(' ')).toContain('Develop Compute');

    const other = createClassifiedError('error.queryFailed', new Error('socket hang up'));
    expect(other.actions?.join(' ')).not.toContain('Develop Compute');
    expect(other.actions?.join(' ')).not.toContain('DeployCompute');
  });

  it('points at the API version for unsupported-version failures', () => {
    const error = createClassifiedError('error.connectApiRequestFailed', new Error('INVALID_TYPE'));

    expect(error.actions?.join(' ')).toContain('API version 68.0 or later');
    expect(error.message).toContain('INVALID_TYPE');
  });
});
