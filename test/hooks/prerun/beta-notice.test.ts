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

import type {Command, Config} from '@oclif/core';

import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

import hook from '../../../src/hooks/prerun/beta-notice.js';

const NOTICE = 'Elastic Compute is a beta service that is subject to the Beta Services Terms';

describe('compute beta notice prerun hook', () => {
  let root: string;
  let dataDir: string;
  let stderr: string[];

  const run = async (commandId: string) => {
    const hookContext: Record<string, never> = {};
    const command: Pick<Command.Class, 'id'> = {id: commandId};
    const config: Pick<Config, 'dataDir'> = {dataDir};

    await hook.call(hookContext as never, {
      Command: command as Command.Class,
      argv: [],
      config: config as Config,
      context: hookContext as never,
    });
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'compute-beta-notice-'));
    dataDir = root;
    stderr = [];
    vi.spyOn(process.stderr, 'write').mockImplementation((chunk: string | Uint8Array) => {
      stderr.push(String(chunk));
      return true;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(root, {force: true, recursive: true});
  });

  it('prints the approved Beta notice to stderr on the first compute command', async () => {
    await run('compute:list');

    const output = stderr.join('');
    expect(output).toContain(NOTICE);
    expect(output).toContain('Use of this pilot or beta service is at the Customer’s sole discretion.');
  });

  it('prints the notice only once', async () => {
    await run('compute:list');
    await run('compute:deploy');

    expect(stderr.filter(line => line.includes(NOTICE))).toHaveLength(1);
  });

  it('stays silent for commands outside the compute topic and does not use up the one-time notice', async () => {
    await run('org:list');
    expect(stderr).toEqual([]);

    await run('compute:list');
    expect(stderr.join('')).toContain(NOTICE);
  });

  it('does not match topics that merely start with the word compute', async () => {
    await run('computer:list');

    expect(stderr).toEqual([]);
  });

  it('records that the notice was shown', async () => {
    await run('compute:list');

    expect(readFileSync(join(dataDir, 'beta-notice-shown'), 'utf8')).not.toEqual('');
  });

  it('stays silent when the notice was already shown', async () => {
    writeFileSync(join(dataDir, 'beta-notice-shown'), 'shown');

    await run('compute:list');

    expect(stderr).toEqual([]);
  });

  it('still shows the notice and does not throw when it cannot record that it was shown', async () => {
    // A file where the data directory should be makes every write fail.
    const blocker = join(root, 'blocker');
    writeFileSync(blocker, 'x');
    dataDir = blocker;

    await expect(run('compute:list')).resolves.toBeUndefined();

    expect(stderr.join('')).toContain(NOTICE);
  });
});
