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
import {Messages} from '@salesforce/core';
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';

import {PLUGIN_NAME} from '../../shared/plugin-name.js';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages(PLUGIN_NAME, 'beta.notice');

const MARKER_FILE = 'beta-notice-shown';

// Plugin hooks run for every sf command, so only act on this plugin's topic.
const isComputeCommand = (id: string): boolean => id === 'compute' || id.startsWith('compute:');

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
 */
const hook: Hook<'prerun'> = async function (options) {
  if (!isComputeCommand(options.Command.id)) return;

  if (await claimNotice(join(options.config.cacheDir, MARKER_FILE))) {
    ux.warn(messages.getMessage('notice'));
  }
};

export default hook;
