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

import type {Command, Config, Plugin} from '@oclif/core';

import {ux} from '@oclif/core/ux';
import {
  chmodSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

import hook, {DISABLE_ENV_VAR} from '../../../src/hooks/prerun/beta-notice.js';
import {PLUGIN_NAME} from '../../../src/shared/plugin-name.js';

const NOTICE = 'Elastic Compute is a beta service that is subject to the Beta Services Terms';

describe('compute beta notice prerun hook', () => {
  let root: string;
  let cacheDir: string;
  let stderr: string[];
  let isTTY: boolean | undefined;

  const run = async (pluginName: null | string = PLUGIN_NAME, argv: string[] = []) => {
    const hookContext: Record<string, never> = {};
    const plugin: Pick<Plugin, 'name'> = {name: pluginName ?? ''};
    const command: Pick<Command.Class, 'plugin'> = {plugin: pluginName === null ? undefined : (plugin as Plugin)};
    const config: Pick<Config, 'cacheDir'> = {cacheDir};

    await hook.call(hookContext as never, {
      Command: command as Command.Class,
      argv,
      config: config as Config,
      context: hookContext as never,
    });
  };

  const markers = () => readdirSync(cacheDir).filter(name => name.startsWith('plugin-compute-beta-notice-'));

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'compute-beta-notice-'));
    cacheDir = root;
    stderr = [];
    isTTY = process.stderr.isTTY;
    // Tests act as an interactive terminal unless a case says otherwise.
    process.stderr.isTTY = true;
    vi.spyOn(ux, 'warn').mockImplementation(input => {
      stderr.push(String(input));
    });
  });

  afterEach(() => {
    process.stderr.isTTY = isTTY!;
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    chmodSync(root, 0o755);
    rmSync(root, {force: true, recursive: true});
  });

  it('warns with the approved Beta notice on the first compute command', async () => {
    await run();

    const output = stderr.join('');
    expect(output).toContain(NOTICE);
    expect(output).toContain('Use of this pilot or beta service is at the Customer’s sole discretion.');
  });

  it('prints the notice only once', async () => {
    await run();
    await run();

    expect(stderr.filter(line => line.includes(NOTICE))).toHaveLength(1);
  });

  it('stays silent for commands from other plugins and does not use up the one-time notice', async () => {
    await run('@salesforce/plugin-org');
    await run(null);
    expect(stderr).toEqual([]);
    expect(markers()).toEqual([]);

    await run();
    expect(stderr.join('')).toContain(NOTICE);
  });

  it('records the notice under a plugin-specific name tied to the wording', async () => {
    await run();

    expect(markers()).toHaveLength(1);
    expect(markers()[0]).toMatch(/^plugin-compute-beta-notice-[0-9a-f]{12}$/v);
  });

  it('shows the notice again when the recorded marker is for different wording', async () => {
    writeFileSync(join(cacheDir, 'plugin-compute-beta-notice-000000000000'), 'old wording');

    await run();

    expect(stderr.join('')).toContain(NOTICE);
  });

  it('stays silent when this wording was already shown', async () => {
    await run();
    stderr.length = 0;

    await run();

    expect(stderr).toEqual([]);
  });

  it('is silent when the opt-out environment variable is set', async () => {
    vi.stubEnv(DISABLE_ENV_VAR, 'true');

    await run();

    expect(stderr).toEqual([]);
    expect(markers()).toEqual([]);
  });

  it('still shows the notice but does not record it under --json', async () => {
    await run(PLUGIN_NAME, ['--json']);

    expect(stderr.join('')).toContain(NOTICE);
    expect(markers()).toEqual([]);

    await run();
    expect(stderr.filter(line => line.includes(NOTICE))).toHaveLength(2);
  });

  it('still shows the notice but does not record it when stderr is not a terminal', async () => {
    process.stderr.isTTY = false;

    await run();

    expect(stderr.join('')).toContain(NOTICE);
    expect(markers()).toEqual([]);
  });

  it('never writes to stdout', async () => {
    const stdout = vi.spyOn(process.stdout, 'write');

    await run(PLUGIN_NAME, ['--json']);

    expect(stdout).not.toHaveBeenCalled();
  });

  it('still shows the notice and does not throw when the cache dir cannot be created', async () => {
    // A file where the cache directory should be makes every write fail.
    const blocker = join(root, 'blocker');
    writeFileSync(blocker, 'x');
    cacheDir = blocker;

    await expect(run()).resolves.toBeUndefined();

    expect(stderr.join('')).toContain(NOTICE);
  });

  it('still shows the notice and does not throw when the marker cannot be written', async function () {
    // chmod does not restrict root or Windows, so the write would succeed there.
    if (process.platform === 'win32' || process.getuid?.() === 0) return;

    chmodSync(root, 0o555);

    await expect(run()).resolves.toBeUndefined();

    expect(stderr.join('')).toContain(NOTICE);
  });
});
