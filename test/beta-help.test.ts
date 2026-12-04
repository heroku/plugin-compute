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

import {readFileSync} from 'node:fs';

type Pjson = {
  oclif: {state?: string; topics: Record<string, {description: string}>};
}

describe('beta labelling', () => {
  const pjson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as Pjson;

  it('labels the compute topic as beta', () => {
    expect(pjson.oclif.topics.compute.description).toMatch(/\(Beta\)$/v);
  });

  // A plugin-level oclif.state wins over every command's own state in help, which
  // would hide any command-level state such as deprecation notices.
  it('does not set a plugin-level state that would override commands', () => {
    expect(pjson.oclif.state).toBeUndefined();
  });
});
