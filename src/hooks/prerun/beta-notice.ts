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

import type {Hook} from '@oclif/core';

import {ux} from '@oclif/core/ux';
import {env} from '@salesforce/kit';
import {createHash} from 'node:crypto';
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';

import {PLUGIN_NAME} from '../../shared/plugin-name.js';

/** Set to a truthy value to skip the notice, e.g. in CI images with a fresh cache dir every run. */
export const DISABLE_ENV_VAR = 'SF_COMPUTE_DISABLE_BETA_NOTICE';

/**
 * The cache dir is shared by every sf plugin, so the marker name is namespaced to this
 * plugin and keyed to the notice text: if the approved wording changes, the name changes
 * and users see the new version once.
 */
const markerName = (notice: string): string =>
  `plugin-compute-beta-notice-${createHash('sha256').update(notice).digest('hex').slice(0, 12)}`;

/**
 * Whether a person is likely to see stderr. Under --json, or when stderr is not a
 * terminal, the notice is still printed but is not recorded as shown, so an IDE
 * extension or script running first doesn't use up the notice for the next interactive run.
 */
const canBeSeen = (argv: string[]): boolean =>
  process.stderr.isTTY && !argv.includes('--json') && !process.argv.includes('--json');

/**
 * Tries to claim the one-time notice. Returns false only when the marker already
 * exists. Any other failure (read-only home, full disk) returns true so the
 * required notice is shown rather than silently dropped.
 */
async function claimNotice(markerPath: string): Promise<boolean> {
  try {
    await mkdir(dirname(markerPath), {recursive: true});
  } catch {
    return true;
  }

  try {
    // 'wx' fails if the file exists, so concurrent first runs show it only once.
    await writeFile(markerPath, new Date().toISOString(), {flag: 'wx'});
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'EEXIST';
  }
}

/**
 * Shows the approved Beta services notice the first time a compute command runs.
 * Warns on stderr (as the Heroku CLI's terms-of-service hook does) so JSON and piped stdout stay clean, never prompts, and never
 * fails the command, so it is safe in non-interactive and CI use.
 *
 * oclif runs every plugin's prerun hook for every sf command, so the cheap checks come
 * first and the message bundle is only loaded for compute commands.
 */
const hook: Hook<'prerun'> = async function (options) {
  // Matching the owning plugin (not the id prefix) also covers aliases and flexible-taxonomy permutations.
  if (options.Command.plugin?.name !== PLUGIN_NAME) return;
  if (env.getBoolean(DISABLE_ENV_VAR, false)) return;

  const {Messages} = await import('@salesforce/core');
  Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
  const notice = Messages.loadMessages(PLUGIN_NAME, 'beta.notice').getMessage('notice');

  if (!canBeSeen(options.argv) || (await claimNotice(join(options.config.cacheDir, markerName(notice))))) {
    ux.warn(notice);
  }
};

export default hook;
