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
import {access, realpath, stat} from 'node:fs/promises';
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from 'node:path';

import {PLUGIN_NAME} from './plugin-name.js';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages(PLUGIN_NAME, 'compute.errors');

// Mirrors Salesforce's DeveloperName grammar (starts with a letter, alphanumeric/underscore only,
// no trailing or double underscore) -- every --name is now resolved as a DeveloperName via SOQL,
// so this also guards against path traversal, since `name` is joined directly into a filesystem path.
const NAME_PATTERN = /^(?!.*__)(?!.*_$)[A-Za-z]\w*$/v;

// Mirrors Salesforce's namespace grammar (starts with a letter, alphanumeric/underscore only,
// 1-15 characters total, no double underscore).
// Salesforce caps a DeveloperName at 80 characters; checked on its own so the error can say so.
const MAX_DEVELOPER_NAME_LENGTH = 80;

const NAMESPACE_PATTERN = /^[A-Za-z](?!.*__)[A-Za-z0-9_]{0,14}$/v;

export type ParsedComputeAppName = {
  developerName: string;
  namespace?: string;
};

// Splits a --name value on its first "__" into { namespace, developerName } when it's a
// namespace-qualified metadata name (<namespace>__<developerName>), validating each part against
// its own Salesforce grammar; otherwise validates the whole string as a bare DeveloperName. A
// DeveloperName can never itself contain "__" (see NAME_PATTERN's lookahead), so any "__" in --name
// means everything before the first one is a namespace -- DeveloperName and Namespace are separate
// compound-key fields (see PLATFORMCOMPUTEAPP_ENTITY_SCHEMA.md), not one combined identifier.
export function parseName(name: string): ParsedComputeAppName {
  const separatorIndex = name.indexOf('__');
  if (separatorIndex === -1) {
    if (!NAME_PATTERN.test(name)) {
      throw messages.createError('error.invalidName', [name]);
    }

    assertDeveloperNameLength(name);
    return {developerName: name};
  }

  const namespace = name.slice(0, separatorIndex);
  const developerName = name.slice(separatorIndex + 2);
  if (!NAMESPACE_PATTERN.test(namespace) || !NAME_PATTERN.test(developerName)) {
    throw messages.createError('error.invalidName', [name]);
  }

  assertDeveloperNameLength(developerName);
  return {namespace, developerName};
}

function assertDeveloperNameLength(developerName: string): void {
  if (developerName.length > MAX_DEVELOPER_NAME_LENGTH) {
    throw messages.createError('error.nameTooLong', [developerName, String(MAX_DEVELOPER_NAME_LENGTH)]);
  }
}

// Shared by every command that takes --name, so the path-traversal/SOQL-injection guard has one
// source of truth. Delegates to parseName so a <namespace>__<developerName> value is accepted too.
export function validateName(name: string): void {
  parseName(name);
}

export function resolveAppDir(outputDir: string, name: string): string {
  return join(outputDir, name);
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

// The same "does this look like a compute app's own directory" check deploy.ts uses to derive
// its app name from cwd, reused here as the last resort in the --name/COMPUTE_APP_NAME/directory
// fallback chain shared by every other command that takes --name.
export async function resolveComputeAppNameFromDir(dir: string): Promise<string | undefined> {
  const name = basename(dir);
  return (await pathExists(join(dir, `${name}.computeApp-meta.xml`))) ? name : undefined;
}

// Shared by every command in the --name/COMPUTE_APP_NAME/directory fallback chain, so the
// "couldn't figure out which app" error is thrown identically everywhere instead of duplicated.
export function requireAppName(name: string | undefined): string {
  if (!name) {
    throw messages.createError('error.cannotResolveAppName');
  }

  return name;
}

// Resolves symlinks through the deepest ancestor that exists, so a not-yet-created output dir can
// still be compared against the (real) project root.
async function realpathOfNearestAncestor(path: string): Promise<string> {
  const absolute = resolve(path);
  try {
    return await realpath(absolute);
  } catch {
    const parent = dirname(absolute);
    if (parent === absolute) {
      return absolute;
    }

    return join(await realpathOfNearestAncestor(parent), basename(absolute));
  }
}

// Throws unless `outputDir` is inside `projectRoot`, or if it already exists as something other
// than a directory, so generate can't scatter files elsewhere or fail with a raw ENOTDIR.
export async function assertOutputDirUsable(projectRoot: string, outputDir: string): Promise<void> {
  const [root, target] = await Promise.all([realpathOfNearestAncestor(projectRoot), realpathOfNearestAncestor(outputDir)]);
  const rel = relative(root, target);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw messages.createError('error.outputDirOutsideProject', [outputDir, projectRoot]);
  }

  const info = await stat(outputDir).catch(() => undefined);
  if (info && !info.isDirectory()) {
    throw messages.createError('error.outputDirNotDirectory', [outputDir]);
  }
}

// Nearest ancestor (or `start` itself) holding sfdx-project.json; falls back to `start` so a check
// against the current directory still happens if the marker can't be found.
export async function findProjectRoot(start: string): Promise<string> {
  let dir = resolve(start);
  for (;;) {
    // eslint-disable-next-line no-await-in-loop -- each step depends on the previous miss
    if (await pathExists(join(dir, 'sfdx-project.json'))) {
      return dir;
    }

    const parent = dirname(dir);
    if (parent === dir) {
      return resolve(start);
    }

    dir = parent;
  }
}
