# plugin-compute

[![NPM](https://img.shields.io/npm/v/@salesforce/plugin-compute.svg?label=@salesforce/plugin-compute)](https://www.npmjs.com/package/@salesforce/plugin-compute) [![Downloads/week](https://img.shields.io/npm/dw/@salesforce/plugin-compute.svg)](https://npmjs.org/package/@salesforce/plugin-compute) [![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](https://opensource.org/license/apache-2-0)

`sf compute` -- the CLI for Elastic Compute: generate, deploy, and operate
org-resident custom app logic invocable from Apex/Flow via
AppLink External Services.

## Learn about `sf` plugins

Salesforce CLI plugins are based on the [oclif plugin framework](https://oclif.io/docs/introduction). Read the [plugin developer guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_plugins.meta/sfdx_cli_plugins/cli_plugins_architecture_sf_cli.htm) to learn about Salesforce CLI plugin development.

This repository contains a lot of additional scripts and tools to help with general Salesforce node development and enforce coding standards. You should familiarize yourself with some of the [node developer packages](#tooling) used by Salesforce. There is also a default circleci config using the [release management orb](https://github.com/forcedotcom/npm-release-management-orb) standards.

Additionally, there are some additional tests that the Salesforce CLI will enforce if this plugin is ever bundled with the CLI. These test are included by default under the `posttest` script and it is required to keep these tests active in your plugin if you plan to have it bundled.

### Tooling

- [@salesforce/core](https://github.com/forcedotcom/sfdx-core)
- [@salesforce/kit](https://github.com/forcedotcom/kit)
- [@salesforce/sf-plugins-core](https://github.com/salesforcecli/sf-plugins-core)
- [@salesforce/ts-types](https://github.com/forcedotcom/ts-types)
- [@salesforce/ts-sinon](https://github.com/forcedotcom/ts-sinon)

This plugin is bundled with the [Salesforce CLI](https://developer.salesforce.com/tools/sfdxcli). For more information on the CLI, read the [getting started guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_intro.htm).

We always recommend using the latest version of these commands bundled with the CLI, however, you can install a specific version or tag if needed.

## Install

```bash
sf plugins install @salesforce/plugin-compute@x.y.z
```

### Switching from `@heroku/plugin-compute`

The plugin now ships as `@salesforce/plugin-compute`. The `sf compute` commands are unchanged. If you installed the old Heroku-scoped package, uninstall it first, then install the new one:

```bash
sf plugins uninstall @heroku/plugin-compute
sf plugins install @salesforce/plugin-compute
```

### Before you install

- **Update `sf` first.** Run `sf update` (or `npm update -g @salesforce/cli` if you installed `sf` with npm) so the CLI is current.
- **If the install is blocked by a minimum release age**, npm's `min-release-age` setting can hold back a recently published version. It is an npm setting, so set it to `0` through npm's environment variable for this one command:

  ```bash
  # bash / zsh
  NPM_CONFIG_MIN_RELEASE_AGE=0 sf plugins install @salesforce/plugin-compute
  ```

  ```powershell
  # PowerShell
  $env:NPM_CONFIG_MIN_RELEASE_AGE=0; sf plugins install @salesforce/plugin-compute
  ```

  ```bat
  :: cmd
  set NPM_CONFIG_MIN_RELEASE_AGE=0 && sf plugins install @salesforce/plugin-compute
  ```

  This bypasses a supply-chain guard that your organization may have set on purpose, so only use it if you trust the release.

- **Install the Compute build of the deploy-retrieve plugin** so `sf project deploy start` recognizes `ComputeApp` metadata. See [Deploy and retrieve a compute app](#deploy-and-retrieve-a-compute-app) for the command.

## Beta notice

Elastic Compute is a beta service. The first time you run an `sf compute` command in an interactive terminal, the plugin prints the Beta services notice once. To skip it (for example in CI images that start with an empty cache), set `SF_COMPUTE_DISABLE_BETA_NOTICE=true`.

## Issues

Please report any issues at https://github.com/forcedotcom/cli/issues

## Contributing

1. Please read our [Code of Conduct](CODE_OF_CONDUCT.md)
2. Create a new issue before starting your project so that we can keep track of
   what you are trying to add/fix. That way, we can also offer suggestions or
   let you know if there is already an effort in progress.
3. Fork this repository.
4. [Build the plugin locally](#build)
5. Create a _topic_ branch in your fork. Note, this step is recommended but technically not required if contributing using a fork.
6. Edit the code in your fork.
7. Write appropriate tests for your changes. Try to achieve at least 95% code coverage on any new code. No pull request will be accepted without unit tests.
8. Sign CLA (see [CLA](#cla) below).
9. Send us a pull request when you are done. We'll review your code, suggest any needed changes, and merge it in.

### CLA

External contributors will be required to sign a Contributor's License
Agreement. You can do so by going to https://cla.salesforce.com/sign-cla.

### Build

To build the plugin locally, run the following commands:

```bash
# Clone the repository
git clone git@github.com:salesforcecli/plugin-compute

# Install the dependencies and compile
npm ci && npm run build
```

To use your plugin, run using the local `./bin/dev` or `./bin/dev.cmd` file.

```bash
# Run using local run file.
./bin/dev compute generate --name MyComputeApp
```

There should be no differences when running via the Salesforce CLI or using the local run file. However, it can be useful to link the plugin to do some additional testing or run your commands from anywhere on your machine.

```bash
# Link your plugin to the sf cli
sf plugins link .
# To verify
sf plugins
```

## Deploy and retrieve a compute app

Compute apps are deployed and retrieved with the standard project commands, run from your Salesforce DX project. Until a stable `sf` release includes Compute support, install the Compute build of the deploy-retrieve plugin once:

```sh
sf plugins install @salesforce/plugin-deploy-retrieve@compute
```

Then deploy and retrieve:

```sh
sf project deploy start --metadata ComputeApp:<app-name> --target-org <org>
sf project retrieve start --metadata ComputeApp:<app-name> --target-org <org>
```

`sf project deploy validate` and `sf project deploy start --dry-run` only work for an app that has been deployed to the org at least once. For a brand-new app, run a real deploy first.

## Commands

<!-- commands -->
* [`sf compute create telemetry-drain`](#sf-compute-create-telemetry-drain)
* [`sf compute delete telemetry-drain ID`](#sf-compute-delete-telemetry-drain-id)
* [`sf compute deploy`](#sf-compute-deploy)
* [`sf compute display`](#sf-compute-display)
* [`sf compute display telemetry-drain ID`](#sf-compute-display-telemetry-drain-id)
* [`sf compute generate`](#sf-compute-generate)
* [`sf compute get build-log`](#sf-compute-get-build-log)
* [`sf compute get config [KEY]`](#sf-compute-get-config-key)
* [`sf compute get runtime-log`](#sf-compute-get-runtime-log)
* [`sf compute list`](#sf-compute-list)
* [`sf compute list config`](#sf-compute-list-config)
* [`sf compute list telemetry-drain`](#sf-compute-list-telemetry-drain)
* [`sf compute open app [ROUTE]`](#sf-compute-open-app-route)
* [`sf compute scale`](#sf-compute-scale)
* [`sf compute set config [PAIR]`](#sf-compute-set-config-pair)
* [`sf compute source retrieve`](#sf-compute-source-retrieve)
* [`sf compute tail runtime-log`](#sf-compute-tail-runtime-log)
* [`sf compute unset config [KEY]`](#sf-compute-unset-config-key)
* [`sf compute update telemetry-drain ID`](#sf-compute-update-telemetry-drain-id)

## `sf compute create telemetry-drain`

Add a telemetry drain to a compute app.

```
USAGE
  $ sf compute create telemetry-drain --url <value> -o <value> [--json] [--flags-dir <value>] [-n <value>] [--signals <value>]
    [--transport <value>] [--header <value>...] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to add the drain to (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command
      --header=<value>...    Header to send with each export, as key=value.
      --signals=<value>      [default: all] Comma-separated signals to forward: traces, metrics, logs, or all.
      --transport=<value>    [default: http] Wire protocol to use: http (OTLP over HTTP) or grpc (OTLP over gRPC).
      --url=<value>          (required) Endpoint to forward telemetry to.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Add a telemetry drain to a compute app.

  Creates an OpenTelemetry drain that forwards the compute app's logs, metrics,
  and traces to the endpoint you give with --url. Choose which signals to
  forward with --signals and the wire protocol with --transport. Use
  sf compute update telemetry-drain to change a drain later.

EXAMPLES
  Forward all signals from a compute app to an OTLP/HTTP collector:

    $ sf compute create telemetry-drain --name CreditRatingScorer --url https://collector.example.com:4318 \
      --target-org my-org

  Forward only traces and logs over gRPC, with an auth header:

    $ sf compute create telemetry-drain --name CreditRatingScorer --url https://collector.example.com:4317 \
      --transport grpc --signals traces,logs --header "x-api-key=my-key" --target-org my-org

FLAG DESCRIPTIONS
  --header=<value>...  Header to send with each export, as key=value.

    Repeat the flag to send more than one header. Header values often carry
    credentials; they are sent to the endpoint and are never printed to the
    terminal or --json output; header keys are preserved with redacted values.
```

_See code: [src/commands/compute/create/telemetry-drain.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/create/telemetry-drain.ts)_

## `sf compute delete telemetry-drain ID`

Delete a compute telemetry drain.

```
USAGE
  $ sf compute delete telemetry-drain ID -o <value> [--json] [--flags-dir <value>] [-p] [--api-version <value>]

FLAGS
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
  -p, --no-prompt            Don't ask for confirmation before deleting.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Delete a compute telemetry drain.

  Removes a single OpenTelemetry drain by its ID, so its compute app stops
  forwarding logs, metrics, and traces to the drain's endpoint. This can't be
  undone; to forward telemetry again, create a new drain. You're asked to
  confirm first unless you pass --no-prompt. Use sf compute list telemetry-drain
  to find a drain's ID.

EXAMPLES
  Delete a telemetry drain, confirming first:

    $ sf compute delete telemetry-drain 01234567-89ab-cdef-0123-456789abcdef --target-org my-org

  Delete a telemetry drain without the confirmation prompt, for scripts:

    $ sf compute delete telemetry-drain 01234567-89ab-cdef-0123-456789abcdef --target-org my-org --no-prompt
```

_See code: [src/commands/compute/delete/telemetry-drain.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/delete/telemetry-drain.ts)_

## `sf compute deploy`

Show how to deploy a compute app.

```
USAGE
  $ sf compute deploy [--json] [--flags-dir <value>]

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Show how to deploy a compute app.

  This command no longer deploys compute apps. Install the Compute variant of
  the deploy-retrieve plugin and use project deploy start from your Salesforce
  DX project instead.

EXAMPLES
  Install the plugin and deploy a compute app:

    $ sf plugins install @salesforce/plugin-deploy-retrieve@compute
    $ sf project deploy start --metadata ComputeApp:my_app --target-org my-org
```

_See code: [src/commands/compute/deploy.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/deploy.ts)_

## `sf compute display`

Show the current org-side status of a deployed compute app.

```
USAGE
  $ sf compute display -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>] [-v]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to show status for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
  -v, --verbose              Also show external service registration and current build detail.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Show the current org-side status of a deployed compute app.

  Queries the org for the compute app's current deployment status: its master
  label, description, and overall status. With --verbose, also shows whether
  an external service has been registered for it (and whether it's active),
  plus the phase, timestamps, and error detail of its current build.

  This is a read-only, live lookup by --name (the app's DeveloperName) -- it
  doesn't read from or require a local Salesforce DX project.

EXAMPLES
  Show the current status of a compute app:

    $ sf compute display --name CreditRatingScorer --target-org my-org

  Include external service and current build detail:

    $ sf compute display --name CreditRatingScorer --target-org my-org --verbose
```

_See code: [src/commands/compute/display.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/display.ts)_

## `sf compute display telemetry-drain ID`

Show the full detail of a single compute telemetry drain.

```
USAGE
  $ sf compute display telemetry-drain ID -o <value> [--json] [--flags-dir <value>] [--api-version <value>]

FLAGS
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Show the full detail of a single compute telemetry drain.

  Shows a single OpenTelemetry drain in full: the compute app it belongs to,
  the signals it forwards, and its exporter endpoint, transport, and headers.
  Use sf compute list telemetry-drain to find a drain's ID.
  Header values are redacted in both human-readable and --json output; header keys are preserved.

EXAMPLES
  Show the detail of a telemetry drain by its ID:

    $ sf compute display telemetry-drain 01234567-89ab-cdef-0123-456789abcdef --target-org my-org
```

_See code: [src/commands/compute/display/telemetry-drain.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/display/telemetry-drain.ts)_

## `sf compute generate`

Scaffold a new compute app into your Salesforce DX project.

```
USAGE
  $ sf compute generate -n <value> [--json] [--flags-dir <value>] [-d <value>] [-l node|python]

FLAGS
  -d, --output-dir=<value>  [default: force-app/main/default/computeApps] Directory to create the app in.
  -l, --language=<option>   [default: node] Language to scaffold the starter project in.
                            <options: node|python>
  -n, --name=<value>        (required) Name for the new compute app. Use <namespace>\_\_<developerName> to scaffold
                            it under a namespace.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Scaffold a new compute app into your Salesforce DX project.

  Creates the app directory under force-app/main/default/computeApps/<name>/ (or
  --output-dir) with a compute metadata file, a Procfile, a project.toml, and
  starter source in the language you choose with --language. No org is
  contacted, but this command does fetch the starter source for the chosen
  language from the AppLink reference app on GitHub, so it requires
  outbound network access.

  This command is deprecated but still works. When you move to sf template generate
  project --template compute, note that --language no longer defaults to node: the
  replacement's --compute-language flag makes the language an explicit choice.

EXAMPLES
  Scaffold a Node.js compute app named CreditRatingScorer:

    $ sf compute generate --name CreditRatingScorer

  Scaffold a Python compute app into a custom directory:

    $ sf compute generate --name ReceiptOcr --language python --output-dir \
      force-app/main/default/computeApps/scorers

FLAG DESCRIPTIONS
  -d, --output-dir=<value>  Directory to create the app in.

    Defaults to force-app/main/default/computeApps. The app itself is created in a
    subdirectory named after --name.

  -l, --language=node|python  Language to scaffold the starter project in.

    Compute apps can run any language Elastic Compute supports, but generate
    currently scaffolds starters for node and python only.
```

_See code: [src/commands/compute/generate.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/generate.ts)_

## `sf compute get build-log`

Print the build/compile log for a compute app's latest build.

```
USAGE
  $ sf compute get build-log -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to fetch build output for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Print the build/compile log for a compute app's latest build.

  Fetches the bounded build/compile log (dependency install, slug compile,
  release) for the most recent build of a compute app -- useful right after
  deploy to confirm the build compiled. This is a one-shot fetch of a
  finished-or-in-progress log, not a live stream; use compute tail runtime-log
  for the ongoing runtime log.

  This is a read-only, org-mediated lookup by --name (the app's DeveloperName)
  -- the org fetches the build details from Elastic Compute on your behalf. It
  doesn't read from or require a local Salesforce DX project.

EXAMPLES
  Print the latest build's log:

    $ sf compute get build-log --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/get/build-log.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/get/build-log.ts)_

## `sf compute get config [KEY]`

Print one or more of a compute app's config var values.

```
USAGE
  $ sf compute get config [KEY...] -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to read config from (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Print one or more of a compute app's config var values.

  Goes through the target org's Salesforce Connect API, which reads the compute
  app's config on your behalf. Pass a single key to print its bare value, or more than one to
  print each as key: value. Fails if any requested key isn't currently set.

EXAMPLES
  Print a single config var's value:

    $ sf compute get config STRIPE_KEY --name CreditRatingScorer --target-org my-org

  Print more than one config var:

    $ sf compute get config STRIPE_KEY LOG_LEVEL --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/get/config.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/get/config.ts)_

## `sf compute get runtime-log`

Print the recent runtime log for a compute app.

```
USAGE
  $ sf compute get runtime-log -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>] [--num
  <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to fetch logs for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command
      --num=<value>          [default: 100] Number of recent log lines to print.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Print the recent runtime log for a compute app.

  Fetches a compute app's runtime log -- the app's ongoing output (request
  handling, application logs), not the build/compile log; use compute get
  build-log for that.

  This prints the most recent log lines and exits. To keep the session open and
  stream new lines as they arrive, use compute tail runtime-log.

  The recent lines come from the Cedar log buffer (about 1500 lines at most), so
  --num can't return more than that. Fir apps keep no log history, so for them
  the command reads the live log session instead and stops once it goes quiet
  for a few seconds; it can only show output the session delivers in that
  window, so --num doesn't apply; use compute tail runtime-log to follow a Fir app's log. The
  command stops waiting after 30 seconds and prints whatever log lines it has
  received by then; if none arrived, it fails with a timeout error.

  This is an org-mediated operation by --name (the app's DeveloperName) -- the
  org creates a log session for the compute app on your behalf and hands back a
  short-lived, pre-authorized URL that the CLI reads from directly. It doesn't
  read from or require a local Salesforce DX project.

EXAMPLES
  Print the most recent log lines:

    $ sf compute get runtime-log --name CreditRatingScorer --target-org my-org

  Print the most recent 500 log lines:

    $ sf compute get runtime-log --name CreditRatingScorer --num 500 --target-org my-org
```

_See code: [src/commands/compute/get/runtime-log.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/get/runtime-log.ts)_

## `sf compute list`

List the compute apps deployed in an org.

```
USAGE
  $ sf compute list -o <value> [--json] [--flags-dir <value>] [--api-version <value>]

FLAGS
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  List the compute apps deployed in an org.

  Queries the org for every compute app (PlatformComputeApp). The table shows
  each app's master label, status, and status reason; for description, external
  service registration, and current build detail on a single app, use compute
  display (the full detail is also available here via --json).

  This is a read-only, live lookup -- it doesn't read from or require a local
  Salesforce DX project.

EXAMPLES
  List the compute apps in an org:

    $ sf compute list --target-org my-org
```

_See code: [src/commands/compute/list.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/list.ts)_

## `sf compute list config`

List a compute app's config vars.

```
USAGE
  $ sf compute list config -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to list config vars for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  List a compute app's config vars.

  Shows every config var (environment variable) currently set for a deployed
  compute app, sorted alphabetically. The AppLink access token and API URL
  (HEROKU_APPLINK_TOKEN and HEROKU_APPLINK_API_URL) are shown as <redacted>. Goes
  through the target org's Salesforce Connect API, which reads the compute app's
  config on your behalf.

  Use sf compute get config <KEY> to print one or more of a compute app's config
  var values, sf compute set config to add or change vars, or sf compute unset
  config to remove them.

EXAMPLES
  List all config vars for a compute app:

    $ sf compute list config --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/list/config.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/list/config.ts)_

## `sf compute list telemetry-drain`

List the telemetry drains configured for a compute app.

```
USAGE
  $ sf compute list telemetry-drain -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to list telemetry drains for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  List the telemetry drains configured for a compute app.

  Shows every OpenTelemetry drain forwarding the compute app's logs, metrics,
  and traces, with each drain's ID, signals, and endpoint. Use
  sf compute display telemetry-drain to see the full detail of a single drain.

EXAMPLES
  List the telemetry drains for a compute app:

    $ sf compute list telemetry-drain --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/list/telemetry-drain.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/list/telemetry-drain.ts)_

## `sf compute open app [ROUTE]`

Open the Compute Dashboard for an org or one of its compute apps in a browser.

```
USAGE
  $ sf compute open app [ROUTE] -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>] [-b
    chrome|edge|firefox | -r]

FLAGS
  -b, --browser=<option>     Browser to open the dashboard in. Defaults to your system's default browser.
                             <options: chrome|edge|firefox>
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to open (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace). Defaults to the
                             COMPUTE_APP_NAME environment variable. If neither is set, opens the dashboard home.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
  -r, --url-only             Print the dashboard URL without opening a browser. The URL has no login token, so use a
                             browser that's already signed in to the org.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Open the Compute Dashboard for an org or one of its compute apps in a browser.

  Opens the Compute Dashboard in your browser, signed in to the target org. With no --name, opens the dashboard home;
  with --name (or COMPUTE_APP_NAME), opens that app's page. The URL is always built on the org's Lightning domain, which
  is the only domain that serves the dashboard.

  An optional ROUTE argument is appended to the app's page URL. It requires an app, may omit the leading /, and may
  include a query string and fragment, but must be a route only (no scheme or host). Use --url-only to print the plain
  dashboard URL instead of launching a browser. With --json, the browser is still launched (as with "sf org open
  --json") and the result contains the plain URL. In a container (SF_CONTAINER_MODE), no browser is launched and the URL
  is printed.

  The printed URL has no login token, so open it in a browser that is already signed in to the org. To open the
  dashboard home when COMPUTE_APP_NAME is set, clear it for the command: COMPUTE_APP_NAME= sf compute open app.

EXAMPLES
  Open the Compute Dashboard home:

    $ sf compute open app --target-org my-org

  Open the dashboard page for a compute app:

    $ sf compute open app --name CreditRatingScorer --target-org my-org

  Open a route within a compute app's dashboard page:

    $ sf compute open app --name CreditRatingScorer --target-org my-org resources

  Open a route that includes a query string (set COMPUTE_APP_NAME=CreditRatingScorer to supply the app name):

    $ sf compute open app --target-org my-org "resources?tab=logs"

  Open the dashboard in Firefox:

    $ sf compute open app --name CreditRatingScorer --target-org my-org --browser firefox

  Print the dashboard URL without opening a browser:

    $ sf compute open app --name CreditRatingScorer --target-org my-org --url-only
```

_See code: [src/commands/compute/open/app.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/open/app.ts)_

## `sf compute scale`

Resize or rescale a compute app's dyno formation.

```
USAGE
  $ sf compute scale -o <value> --process-type <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version
    <value>] [--quantity <value>] [--size <value>]

FLAGS
  -n, --name=<value>          [env: COMPUTE_APP_NAME] DeveloperName of the compute app to scale (or
                              <namespace>\_\_<developerName>
                              if it was deployed under a namespace). Defaults to the COMPUTE_APP_NAME
                              environment variable, or the current directory's app name if that isn't set
                              either.
  -o, --target-org=<value>    (required) Username or alias of the target org. Not required if the `target-org`
                              configuration variable is already set.
      --api-version=<value>   Override the api version used for api requests made by this command
      --process-type=<value>  (required) Process type to scale, for example web or worker.
      --quantity=<value>      Number of dynos to run for the process type (0 stops all dynos of that type).
      --size=<value>          Dyno size to run the process type on, for example dyno-1c-4gb.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Resize or rescale a compute app's dyno formation.

  Updates a single process type's dyno size and/or quantity for a deployed
  compute app. Pass the process type with --process-type and at least one of
  --quantity or --size. This goes through the target org's Salesforce Connect
  API, which scales the compute app on your behalf.

EXAMPLES
  Change a process type's dyno size:

    $ sf compute scale --process-type web --size dyno-2c-8gb --name CreditRatingScorer --target-org my-org

  Scale a process type's dyno count:

    $ sf compute scale --process-type worker --quantity 3 --name CreditRatingScorer --target-org my-org

  Change size and quantity together:

    $ sf compute scale --process-type web --quantity 2 --size dyno-4c-16gb --name CreditRatingScorer --target-org \
      my-org

  Stop all dynos of a process type:

    $ sf compute scale --process-type worker --quantity 0 --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/scale.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/scale.ts)_

## `sf compute set config [PAIR]`

Set one or more of a compute app's config vars.

```
USAGE
  $ sf compute set config [PAIR...] -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to change config for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Set one or more of a compute app's config vars.

  Goes through the target org's Salesforce Connect API, which updates the compute
  app's config on your behalf. Setting a config var restarts the app's dynos so the
  new value takes effect. Pass one or more KEY=VALUE pairs; a key that doesn't already
  exist is created.

EXAMPLES
  Set a single config var:

    $ sf compute set config STRIPE_KEY=sk_live_xyz789 --name CreditRatingScorer --target-org my-org

  Set more than one config var in one command:

    $ sf compute set config STRIPE_KEY=sk_live_xyz789 LOG_LEVEL=debug --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/set/config.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/set/config.ts)_

## `sf compute source retrieve`

Show how to retrieve a compute app.

```
USAGE
  $ sf compute source retrieve [--json] [--flags-dir <value>]

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Show how to retrieve a compute app.

  This command no longer retrieves compute apps. Install the Compute variant of
  the deploy-retrieve plugin and use project retrieve start from your Salesforce
  DX project instead.

EXAMPLES
  Install the plugin and retrieve a compute app:

    $ sf plugins install @salesforce/plugin-deploy-retrieve@compute
    $ sf project retrieve start --metadata ComputeApp:my_app --target-org my-org
```

_See code: [src/commands/compute/source/retrieve.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/source/retrieve.ts)_

## `sf compute tail runtime-log`

Stream the live runtime log for a compute app.

```
USAGE
  $ sf compute tail runtime-log -o <value> [--flags-dir <value>] [-n <value>] [--api-version <value>] [--num <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to tail logs for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command
      --num=<value>          [default: 100] Number of recent log lines to print before streaming new output.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.

DESCRIPTION
  Stream the live runtime log for a compute app.

  Streams a compute app's runtime log -- the app's ongoing output (request
  handling, application logs), not the build/compile log; use compute get
  build-log for that.

  Keeps the session open and prints new log lines as they arrive, until you stop
  it with Ctrl-C or the session ends on its own. For a one-time snapshot of the
  most recent lines, use compute get runtime-log.

  This is an org-mediated operation by --name (the app's DeveloperName) -- the
  org creates a log session for the compute app on your behalf and hands back a
  short-lived, pre-authorized URL that the CLI reads from directly. It doesn't
  read from or require a local Salesforce DX project.

EXAMPLES
  Tail the log until stopped with Ctrl-C:

    $ sf compute tail runtime-log --name CreditRatingScorer --target-org my-org

  Print the most recent 500 lines, then keep streaming:

    $ sf compute tail runtime-log --name CreditRatingScorer --num 500 --target-org my-org
```

_See code: [src/commands/compute/tail/runtime-log.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/tail/runtime-log.ts)_

## `sf compute unset config [KEY]`

Unset one or more of a compute app's config vars.

```
USAGE
  $ sf compute unset config [KEY...] -o <value> [--json] [--flags-dir <value>] [-n <value>] [--api-version <value>]

FLAGS
  -n, --name=<value>         [env: COMPUTE_APP_NAME] DeveloperName of the compute app to change config for (or
                             <namespace>\_\_<developerName> if it was deployed under a namespace).
                             Defaults to the COMPUTE_APP_NAME environment variable, or the current
                             directory's app name if that isn't set either.
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Unset one or more of a compute app's config vars.

  Goes through the target org's Salesforce Connect API, which removes the config
  vars from the compute app on your behalf. Unsetting a config var restarts the app's
  dynos so the removal takes effect. Fails if any requested key isn't currently set.

EXAMPLES
  Unset a single config var:

    $ sf compute unset config LOG_LEVEL --name CreditRatingScorer --target-org my-org

  Unset more than one config var in one command:

    $ sf compute unset config LOG_LEVEL DEBUG_MODE --name CreditRatingScorer --target-org my-org
```

_See code: [src/commands/compute/unset/config.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/unset/config.ts)_

## `sf compute update telemetry-drain ID`

Change the configuration of a compute telemetry drain.

```
USAGE
  $ sf compute update telemetry-drain ID -o <value> [--json] [--flags-dir <value>] [--url <value>] [--signals <value>] [--transport
    <value>] [--header <value>...] [--api-version <value>]

FLAGS
  -o, --target-org=<value>   (required) Username or alias of the target org. Not required if the `target-org`
                             configuration variable is already set.
      --api-version=<value>  Override the api version used for api requests made by this command
      --header=<value>...    Header to send with each export, as key=value.
      --signals=<value>      New comma-separated signals to forward: traces, metrics, logs, or all.
      --transport=<value>    New wire protocol: http (OTLP over HTTP) or grpc (OTLP over gRPC).
      --url=<value>          New endpoint to forward telemetry to.

GLOBAL FLAGS
  --flags-dir=<value>  Import flag values from a directory.
  --json               Format output as json.

DESCRIPTION
  Change the configuration of a compute telemetry drain.

  Updates only the attributes you pass and leaves the rest of the drain as it
  is. Passing --header adds or overwrites the headers you give and keeps the
  drain's other headers. Use sf compute list telemetry-drain to find a drain's ID.

EXAMPLES
  Point a drain at a new endpoint:

    $ sf compute update telemetry-drain 01234567-89ab-cdef-0123-456789abcdef --url \
      https://collector.example.com:4318 --target-org my-org

  Forward only logs over gRPC:

    $ sf compute update telemetry-drain 01234567-89ab-cdef-0123-456789abcdef --signals logs --transport grpc \
      --target-org my-org

FLAG DESCRIPTIONS
  --header=<value>...  Header to send with each export, as key=value.

    Repeat the flag to send more than one header. A header you pass adds
    or overwrites the one with the same name; the drain's other headers are kept. Header values often carry credentials;
    they are
    never printed to the terminal or --json output; header keys are preserved with redacted values.
```

_See code: [src/commands/compute/update/telemetry-drain.ts](https://github.com/heroku/plugin-compute/blob/v0.5.1/src/commands/compute/update/telemetry-drain.ts)_
<!-- commandsstop -->
