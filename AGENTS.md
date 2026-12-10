# AGENTS.md — plugin-compute

`@salesforce/plugin-compute` is a Salesforce CLI (`sf`) plugin, built on the
oclif plugin framework and `@salesforce/sf-plugins-core`, that adds
`sf compute deploy|display|generate|list|open app|get runtime-log|tail runtime-log|
get build-log|scale|list config|get config|set config|unset config|
list telemetry-drain|display telemetry-drain` — commands
for managing "compute apps"
(Heroku-backed `PlatformComputeApp` metadata invocable from Apex/Flow via
AppLink External Services).

## Package name: `@salesforce/plugin-compute`

The npm package name is **`@salesforce/plugin-compute`** (it was
`@heroku/plugin-compute` before the Beta; see the README for how testers switch). The CLI binary (`sf`) and
the `sf compute …` command surface don't depend on the npm scope. The package
name is load-bearing beyond
`package.json`: every `Messages.loadMessages(PLUGIN_NAME, …)` call in `src/`
must match it (or message loading throws at runtime), and
`command-snapshot.json`'s `plugin` field must match it (or `snapshot:compare`
fails). The `loadMessages` first arg is centralized in one place — the
`PLUGIN_NAME` const in `src/shared/plugin-name.ts` — so the message-bundle key
is a single edit, not a `src/`-wide sweep. If the package is ever renamed,
update all three in lockstep (`package.json` +
`package-lock.json` name, the `PLUGIN_NAME` const in
`src/shared/plugin-name.ts`, and the snapshot `plugin` field) plus the
README/CHANGELOG/CONTRIBUTING references.

Standard oclif/sf-plugins-core layout: commands in `src/commands/compute/`,
shared logic in `src/shared/`, user-facing strings in `messages/*.md`
(one file per command, keyed by section headers), tests mirror `src/` under
`test/`. Generated OpenAPI types live in `src/generated/` (see
`generate:types` script — regenerate via
`openapi-typescript api-specs/*.yaml -o src/generated/...`, do not hand-edit).

## Repo-wide standing rule

**AI agents must not commit or push in this repo without an explicit ask.**
Treat agent sessions as write-file-only unless told otherwise.

## Gotcha: `SfCommand.table()` styling is a no-op — don't chase it

If a bug report says a `list`/`display` table's border or header casing
"looks wrong," it is not a bug in this plugin — it's structural in
`@salesforce/sf-plugins-core`. In `lib/ux/ux.js`, `Ux.table(options)` calls
`printTable({...options, ...getDefaults(options)})` — `getDefaults()` is
spread LAST and unconditionally returns its own `borderStyle` (default
`'vertical-with-outline'`, box-drawn with corners) and
`headerOptions.formatter` (hardcoded `'capitalCase'`). Any `borderStyle` or
`headerOptions` passed from command code into `this.table({...})` is
silently discarded. The border style is only overridable by the _end user_
via the `SF_TABLE_BORDER_STYLE` env var — never by command code. Confirmed by
rendering a table with those options set and observing them ignored. Don't
"fix" this in `src/commands/compute/list.ts` or `display.ts` — there's
nothing to fix at this layer.

## Design decisions already made (don't re-litigate without a fresh explicit ask)

- **`sf compute deploy` is a migration-only error.** It performs no project,
  source, org, Connect API, or Metadata API work. It accepts the former
  `--target-org` and `--source-dir` flags without resolving them, then directs
  users to install `@salesforce/plugin-deploy-retrieve@compute` and use a
  scoped `sf project deploy start` command.
- **`sf compute open app` (design notes).**
  - *Domain:* the Compute Dashboard is an LWR site
    (`/lwr/application/heroku-compute_for_salesforce_dashboard[/apps/<DeveloperName>]`; the segment is the app's DeveloperName, resolved by a narrow tooling query that also requires `ExternalAppIdentifier`: no runtime app id means no dashboard page, so the command errors instead of opening an "app unavailable" page).
    LWR routes 404 on the My Domain host (`*.my.salesforce.com`, `*.my.pc-rnd.salesforce.com`)
    and only work on the Lightning host (`*.lightning.force.com`; orgfarm:
    `*.test1.lightning.pc-rnd.force.com`). `@salesforce/core`'s `SfdcUrl.toLightningDomain()`
    is wrong for orgfarm hosts (yields `<org>.lightning.force.com`, which doesn't resolve), so
    `src/shared/computeDashboardUrl.ts` delegates to core first and overrides only hosts with a
    non-empty `my.<infix>.salesforce.com` infix (orgfarm). TODO: drop the override once core is fixed.
  - *Frontdoor / `--url-only`:* `Org.getFrontDoorUrl()` (`singleaccess`) rejects an absolute
    `redirect_uri` (`Invalid_Param`) and returns a My Domain frontdoor, so the command mints it
    with the relative path and rewrites `startURL` to the absolute Lightning URL (verified:
    frontdoor chains through `/secur/contentDoor` to the Lightning host). `--url-only` prints the *plain* URL
    (never the single-use frontdoor token) and does not launch; so does container mode
    (`SF_CONTAINER_MODE`/`SFDX_CONTAINER_MODE`). `--json` now launches the browser like
    `sf org open --json` (reversal of the earlier "never launch" decision, per PR #97 review) and
    returns the plain URL. A failed launch exits non-zero with the URL in the error (a later spawn error warns instead). `--browser` is
    exclusive with `--url-only`. The frontdoor URL is passed in the launcher's argv, same as
    `sf org open` (accepted risk); `open` is called with `wait: false`.
  - *Flags/env:* `--name`/`-n` is defined like `display`'s (including `env: COMPUTE_APP_NAME`),
    so with that env var set a bare `open app` targets that app, same as sibling commands. No
    cwd-name fallback: with neither flag nor env var, it opens the dashboard home (no query).
    Browser launch uses the `open` package (direct dependency).
  - *`[ROUTE]`:* appended to the app page URL and only valid with an app name (`--name` or
    `COMPUTE_APP_NAME`); otherwise `error.routeRequiresName`. Accepted with or without a
    leading `/` (normalized to one); schemes/hosts, `//`, backslashes, control chars, empty and
    `..` escaping the base are rejected; query/fragment allowed; no route allowlist (routes
    change; the base path may move to a vanity URL). Validated before any query or browser
    launch. The DeveloperName must match the identifier grammar so `.`/`..` can't form the
    `/apps/<name>` segment.
  - *Known limitations:* legacy instance hosts (e.g. `na1.salesforce.com`) map to a Lightning host
    that may not resolve; a non-zero launcher exit is not
    detected (only spawn failures); very long routes can exceed OS command-line limits.
- **`sf compute list` has no `--verbose` flag** and always shows exactly 4
  columns (`name`, `masterLabel`, `status`, `statusReason`). Decision:
  "if the customer wants more details, they should use the display
  command." `sf compute display --name <app>` is the place for full
  single-app detail (description, external service registration, current
  build). Don't re-add `--verbose` to `list` without a fresh explicit ask.
- The original four commands (deploy/display/generate/list) were audited
  against the full Salesforce CLI Plugin Developer Guide
  (design-guidelines, conceptual-overview, patterns, flags, actions,
  common-actions, resources, topics, messages, interactivity, sub-actions).
  They match the canonical standard verbs in `common-actions.html`
  (list = simple table, display = full detail, deploy = push local source,
  generate = scaffold). None of the four need interactive prompts or
  sub-actions today. The commands added since (get runtime-log/tail
  runtime-log/get build-log/scale/list config/get config/set config/unset
  config/list telemetry-drain/display telemetry-drain) haven't been audited the
  same way — re-audit before assuming guide compliance.
- **`sf compute` commands follow verb-noun grammar (`<topic> <action>
  <resource>`), and the resource is the trailing singular noun.** The
  telemetry-drain commands (`list telemetry-drain`, `display telemetry-drain`,
  PR #37) and the config commands (`list config`, `get config`, `set config`,
  `unset config`, PR #38) were both deliberately migrated from
  the older noun-verb shape to this grammar. For config, the decision rule
  is: **the discrete unit is the config var** — `get config
  <key>` addresses individual vars by name — so enumerating every var is
  `list config` and fetching named vars is `get config`. There is deliberately
  **no `display config`**: a config var's entire detail is its value (unlike a
  telemetry drain, a multi-field record that earned `display telemetry-drain`),
  so single-key retrieval belongs with `get`, the read-only-data family that
  already hosts `get runtime-log` / `get build-log`. Don't reintroduce
  `compute config <verb>` as canonical ids or add a `display config` without a
  fresh explicit ask. The oclif command id is derived from the file path, so a
  command's id, its `src/commands/compute/<verb>/<resource>.ts` path, its
  `messages/compute.<verb>.<resource>.md` bundle + `loadMessages` key, and its
  `schemas/compute-<verb>-<resource>.json` must all move in lockstep.
- **The pre-migration config ids are kept as `hiddenAliases` (not `aliases`)
  with `deprecateAliases = true`.** The alias is NOT what keeps
  `compute config list|get|set|unset` working: `flexibleTaxonomy: true`
  (package.json) already makes oclif register every segment permutation of a
  canonical id — `getCommandIdPermutations('compute:list:config')`
  (`@oclif/core/lib/config/util.js`) returns all six orderings, including
  `compute:config:list`, each wired to the canonical command in
  `@oclif/core/lib/config/config.js`. So the old word order resolves on its
  own, alias or no alias. What the `hiddenAliases` + `deprecateAliases` pair
  adds is (a) the one-line deprecation WARNING steering users to the new id and
  (b) snapshot-tracking (below) — it does not, and cannot, gate resolution.
  Corollary: deleting the alias would NOT break the old ids (they'd just
  resolve silently, no warning); truly retiring the old grammar would mean
  turning OFF flexibleTaxonomy, which we don't want. The old ids are hidden
  from `--help` and the README reference (the per-command section and its `ALIASES` block both
  disappear). The deprecation warning still fires for a hidden alias because
  `@oclif/core`'s
  `warnIfCommandDeprecated()` checks `[...aliases, ...hiddenAliases]`. Under
  `--json` the warning routes into the JSON `warnings` array, so stdout stays
  valid JSON. **Gotcha — `hiddenAliases` do NOT disappear from
  `command-snapshot.json`; they change SHAPE.** The snapshot generator
  (`@oclif/plugin-command-snapshot/lib/snapshot-command.js`) enumerates
  `config.commands` and filters `!command.aliases.includes(command.id)`, then
  serializes each surviving command's visible `aliases` into the `alias` field.
  A *visible* alias is registered as a self-referential loadable (its own id is
  in its `aliases`), so the filter drops it and the old id shows up only inside
  the canonical command's `alias` array. A *hidden* alias is NOT in any
  `command.aliases` (that field is visible-only), so (a) the canonical
  command's `alias` array goes empty, and (b) the hidden alias's own loadable
  is not self-referential, survives the filter, and lands as a **standalone
  snapshot entry** (`compute:config:get` with `"alias": []`, etc.). Net: the
  old ids stay snapshot-tracked either way — switching visible→hidden just
  moves them from `alias:[...]` on the canonical command to four standalone
  `compute:config:*` entries. `snapshot:compare`/`schema:compare` stay clean
  after a regen; the four standalone entries are expected, not drift. (The
  telemetry-drain migration dropped its old ids outright with no aliases, since
  those commands were brand-new; config kept hidden aliases because its
  commands were already established.)

## `tsconfig.json` must stay comment-free (compiled output is `dist/`)

The compiled output dir is **`dist/`** (`tsconfig.json` `outDir`, mirrored by
`package.json` `files`/`oclif.commands`/`exports`, the `clean` scripts, and
`.gitignore`). Keep those in lockstep if the dir ever changes again.

**The root `tsconfig.json` must be strict JSON — no `//` comments.** The
`test:json-schema` gate (`@oclif/plugin-command-snapshot`'s `schema:compare`)
resolves each command's source `.ts` by reading `outDir`/`rootDir` out of
`tsconfig.json` with a plain `JSON.parse` (`SchemaGenerator.getDirs()` in
`node_modules/@oclif/plugin-command-snapshot/lib/commands/schema/generate.js`).
That parse throws on JSONC comments, and the tool **silently** swallows the
error and falls back to a hard-coded default `outDir: 'lib'`. While `outDir` was
`lib` that wrong default happened to match, so a commented tsconfig "worked by
accident"; with `outDir: 'dist'` the `dist`→`src` path map fails, the tool reads
the compiled `.js`, and `schema:compare` dies with
`No return type found for file …/dist/commands/compute/deploy.js`. So any `//`
comment re-added to the root `tsconfig.json` will silently re-break the schema
gate. (`test/tsconfig.json` is not read by that tool and may keep comments.)

Rationale for the non-obvious compiler options (kept here since the file can't
hold comments): `module`/`moduleResolution: NodeNext` tracks current Node
resolution semantics, fitting the `engines.node >=22` floor; `resolveJsonModule`
is required because `@salesforce/source-deploy-retrieve`'s own `.d.ts` imports a
co-located `.json` registry; `skipLibCheck` skips third-party `.d.ts` we don't
own (e.g. `@salesforce/core`'s `.d.ts` references `pino.TransportSingleOptions`,
which the resolved `pino` types no longer export) — see the `min-release-age`
section below. `ts-node.esm` is for `bin/dev.js` and the snapshot/schema steps.

## Environment quirk: `NODE_ENV=development` breaks oclif tooling

This environment has `NODE_ENV=development` set persistently in the shell.
It breaks oclif's `Config` module resolution during `npm run docs:generate`
(`oclif readme`) and can silently wipe the README.md `<!-- commands -->`
section, and can also affect `./bin/dev.js snapshot generate` /
`./bin/dev.js schema generate`. Always prefix these:

```bash
env -u NODE_ENV npm run docs:generate
env -u NODE_ENV ./bin/dev.js snapshot generate
env -u NODE_ENV ./bin/dev.js schema generate
```

Both generators emit their own formatted JSON, so no post-formatting step is
needed (this repo has no prettier — the test runner is vitest and lint is the
`@heroku-cli/test-utils` eslint-config).

## Environment quirk: `min-release-age` blocks lockfile regeneration

This repo is npm-based (not yarn): `package-lock.json` is committed and CI runs
`npm ci`. There is **no `.npmrc`** — the earlier yarn→npm peer-dep skew only
needed `legacy-peer-deps` because of a hard `@typescript-eslint/parser` conflict,
which is now fixed by pinning that parser as a direct devDep. The only remaining
skew is a harmless `peerOptional typescript@>=6` from `eslint-config-xo`, which
npm resolves with a warning.

If an `npm config` `min-release-age` guard is active (npm 11's supply-chain
feature, hiding versions published in the last N days), a **cold** `npm install`
(empty `node_modules` + no lockfile) can fail `ETARGET` on pinned pre-releases
like `@heroku-cli/test-utils@2.0.0-beta.0`. `npm ci` from a complete committed
lockfile is unaffected (it uses pinned tarball URLs). To regenerate the lockfile
from scratch when the guard is in effect, override it for that one command:

```bash
rm -rf node_modules package-lock.json
env -u NODE_ENV npm_config_min_release_age=0 npm install
```

A cold regen also re-resolves `^` ranges and can float third-party `@types` out
of step with the packages they describe (currently `@salesforce/core`'s `.d.ts`
references `pino.TransportSingleOptions`, which the resolved `pino` types no
longer export); both `tsconfig.json` and `test/tsconfig.json` set
`skipLibCheck: true` so upstream `.d.ts` drift we don't own can't break `tsc`.

## Test stack: vitest only — but `@types/sinon` stays (don't remove it)

Tests use vitest's built-in `vi` + global `expect`. The `sinon` and `chai`
**libraries** (and `@types/chai`) are intentionally NOT direct deps — no test
file imports them. Our own test doubles are `vi.fn()` / `vi.spyOn()`, and
assertions use the global vitest `expect`.

**But `@types/sinon` is a required devDep even though nothing imports `sinon`.**
`@salesforce/core`'s `TestContext` (`$$.SANDBOX.stub(...).returns(...)`,
`$$.fakeConnectionRequest`) and `@salesforce/sf-plugins-core`'s
`stubSfCommandUx` / `stubSpinner` return sinon-typed stubs, and the tests read
`.getCalls()` / `.firstCall` / `.lastCall` / `.returns` / `.stub` on them. Those
framework packages carry `@types/sinon` only as a *devDep*, so it isn't resolved
transitively for consumers — without our own direct `@types/sinon` the stub
types collapse to `any`. Plain `any` reads don't error under `tsc` on their own
(this is just how an unresolved type degrades — not something `skipLibCheck`
buys us; `noImplicitAny` only fires on un-annotated *declaration* positions,
which these stub property reads aren't), but the type-aware
`@typescript-eslint/no-unsafe-*` rules reject them across the whole suite
(70+ errors on every `.getCalls`/`.firstCall`/`.returns`/`.stub` access). It is
type-only (no runtime, no supply-chain surface), so keeping it is the correct
posture. We pin `^10` even though the transitively-present `sinon` runtime is
v17: `@salesforce/core` itself builds against `@types/sinon@^10`, so v10 matches
the stub shapes the framework exposes, and the runtime major is irrelevant to
type-only consumption — the version skew is harmless, not a hazard. The vitest `expect` matchers (`toHaveBeenCalledWith`, …) only work on
`vi.fn()` mocks — never on these framework sinon stubs; wrap sinon-stub property
reads in `expect(...)` instead (e.g. `expect(stub.firstCall.args[0]).to…`).

## Temporarily removed: `@salesforce/plugin-command-reference` (re-enable when upstream is clean)

The `test:command-reference` gate (`sf commandreference generate
--error-on-warnings`, which lint-checks every command's flags/args/examples
docs) and its backing devDependency `@salesforce/plugin-command-reference`
were **removed** — dropped from `devDependencies`, from `oclif.devPlugins`, from
the `test` `&&` chain, and the `test:command-reference` script deleted. It was a
dev-only doc-correctness check; it never shipped (`files[]` excludes
`node_modules`) and does not affect runtime.

**Why:** that single devDep owned ~47 of ~53 lockfile vulnerability alerts — its
nested tree bundles stale `nyc`/`istanbul-lib-processinfo`/`uuid`/`gaxios`/`yaml`.
It was already pinned at the latest published version, whose tree still carried
those advisories, so there was no bump that cleared them.

**Re-enable when** a `@salesforce/plugin-command-reference` release ships without
those transitive advisories (check `npm audit` after adding it back). To restore:
re-add the devDep, add `@salesforce/plugin-command-reference` back to
`oclif.devPlugins`, restore the `test:command-reference` script
(`node --loader ts-node/esm --no-warnings=ExperimentalWarning ./bin/dev.js
commandreference:generate --error-on-warnings`), splice it back into the `test`
chain between `test:only` and `test:deprecation-policy`, re-add it to the CI
comment in `.github/workflows/ci.yml`, and regenerate the lockfile.

## Verification workflow after changing any command's flags or output shape

1. `npx tsc -p .` and `npx tsc -p ./test`
2. `npm run lint`
3. `npx vitest run` (unit tests; add `--coverage` to mirror CI)
4. `env -u NODE_ENV npm run build && env -u NODE_ENV npm test` — `npm test` is a
   flat `&&` chain of `test:compile`, `test:only`,
   `test:deprecation-policy`, `test:json-schema`, `link-check`. Lint is NOT in
   this chain — it runs as its own `npm run lint` (step 2 above) and as a
   dedicated `lint` job in CI. `test:deprecation-policy` validates
   `command-snapshot.json` against actual flags; `test:json-schema` validates
   `schemas/*.json` against actual output shapes — both fail on stale artifacts.
5. If step 4 flags drift, regenerate per the section above, then re-run step
   4 to confirm green.
6. `env -u NODE_ENV npm run docs:generate` to regenerate README.md's
   `<!-- commands -->` section (`oclif readme`; the command reference lives in
   the README, there is no `docs/` folder). The `version` script runs the same
   step, and CI's `npm run docs:check` fails if the committed README is stale
   (it ignores the `/blob/v<version>/` source links, which release-please bumps).

`test:nuts` (`**/*.nut.ts`, e.g. `test/commands/compute/generate.nut.ts`) are
integration tests run separately via `npm run test:nuts` — not part of the
default `npm test` chain.
