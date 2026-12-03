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

import {Args} from '@oclif/core';
import {Messages} from '@salesforce/core';
import {Flags, SfCommand} from '@salesforce/sf-plugins-core';

import {requireAppName, resolveComputeAppNameFromDir, validateName} from '../../../shared/computeApp.js';
import {formatConfigVarLines, requireConfigVar} from '../../../shared/computeConfig.js';
import {resolveHerokuAppId} from '../../../shared/computeQuery.js';
import {fetchComputeConfigVarsViaProxy} from '../../../shared/herokuProxyApi.js';
import {PLUGIN_NAME} from '../../../shared/plugin-name.js';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages(PLUGIN_NAME, 'compute.get.config');

export type ComputeConfigGetResult = {
  name: string;
  values: Record<string, string>;
};

export default class ConfigGet extends SfCommand<ComputeConfigGetResult> {
  public static readonly args = {
    key: Args.string({
      multiple: true,
      summary: messages.getMessage('args.key.summary'),
    }),
  };

  public static readonly deprecateAliases = true;
  public static readonly description = messages.getMessage('description');
  public static readonly examples = messages.getMessages('examples');
  public static readonly flags = {
    name: Flags.string({
      char: 'n',
      env: 'COMPUTE_APP_NAME',
      summary: messages.getMessage('flags.name.summary'),
    }),
    'target-org': Flags.requiredOrg({char: 'o'}),
    'api-version': Flags.orgApiVersion(),
  };

  // Back-compat: the command was `compute config get` before the verb-noun migration (W-24542276).
  // Kept as a hidden deprecated alias -- deprecateAliases above still prints a one-line warning
  // steering users to the new id, and the old id stays out of --help and docs/. (It stays tracked
  // in command-snapshot.json, but as its own `compute:config:get` entry rather than in this
  // command's alias array -- see the hiddenAliases snapshot gotcha in AGENTS.md.)
  public static readonly hiddenAliases = ['compute:config:get'];

  // Org-mediated lookup by --name -- no local project files are read.
  public static readonly requiresProject = false;

  public static readonly summary = messages.getMessage('summary');

  public async run(): Promise<ComputeConfigGetResult> {
    const {args, flags} = await this.parse(ConfigGet);
    const name = requireAppName(flags.name ?? (await resolveComputeAppNameFromDir(process.cwd())));
    validateName(name);

    // A declarative `required: true`/minimum-count arg would enforce this earlier, during
    // this.parse() -- deliberately not used so the error can carry
    // error.configGetNoKeysSpecified's exact wording instead of oclif's generic missing-arg text.
    const tokens = args.key ?? [];
    if (tokens.length === 0) {
      throw messages.createError('error.configGetNoKeysSpecified');
    }

    const keys = [...new Set(tokens)];

    const connection = flags['target-org'].getConnection(flags['api-version']);
    const appId = await resolveHerokuAppId(connection, name);
    const configVars = await fetchComputeConfigVarsViaProxy(connection, {name, appId});

    // fromEntries (not `values[key] = ...`) so a var named `__proto__` isn't silently dropped.
    const values: Record<string, string> = Object.fromEntries(
      keys.map(key => [key, requireConfigVar(configVars, name, key)]),
    );

    if (keys.length === 1) {
      this.log(values[keys[0]]);
    } else {
      for (const line of formatConfigVarLines(values)) {
        this.log(line);
      }
    }

    return {name, values};
  }
}
