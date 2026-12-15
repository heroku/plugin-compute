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

- **Install the Compute build of the deploy-retrieve plugin** so `sf project deploy start` recognizes `ComputeApp` metadata. See [Migrating](#migrating-from-sf-compute-deploy-and-sf-compute-source-retrieve) for the command.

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

## Migrating from `sf compute deploy` and `sf compute source retrieve`

`sf compute deploy` has been removed. `sf compute source retrieve` no longer retrieves compute apps; it still exists only to print these migration steps instead of a "command not found" error. Use the Compute variant of the deploy-retrieve plugin from your Salesforce DX project:

```sh
sf plugins install @salesforce/plugin-deploy-retrieve@compute

# replaces `sf compute deploy`
sf project deploy start --metadata ComputeApp:<app-name> --target-org <org>

# replaces `sf compute source retrieve`
sf project retrieve start --metadata ComputeApp:<app-name> --target-org <org>
```

`sf project deploy validate` and `sf project deploy start --dry-run` only work for an app that has been deployed to the org at least once. For a brand-new app, run a real deploy first.

## Commands

<!-- commands -->
# Command Topics

* [`sf compute`](docs/compute.md) - Manage Elastic Compute apps. (Beta)

<!-- commandsstop -->
