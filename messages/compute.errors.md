# error.invalidName

The name "%s" isn't valid. Use only letters, numbers, and underscores, start with a letter, and
don't use two consecutive underscores. For a namespace-qualified name
(<namespace>\_\_<developerName>), both parts must independently follow those rules, and the
namespace must be 15 characters or fewer.

# error.nameTooLong

The name "%s" is too long. A compute app's name can be at most %s characters (not counting a namespace).

# error.outputDirOutsideProject

The output directory %s is outside the current project (%s). Choose a directory inside the project.

# error.outputDirNotDirectory

The output directory %s exists but isn't a directory. Choose a different --output-dir.

# error.cannotResolveAppName

Couldn't determine which compute app to use.

# error.cannotResolveAppName.actions

- Pass --name explicitly.
- Set the COMPUTE_APP_NAME environment variable.
- cd into the compute app's own directory (the one with its <name>.computeApp-meta.xml file) and run the command again.

# error.connectApiRequestFailed

Couldn't reach the Salesforce Connect API: %s

# error.connectApiRequestFailed.actions

- Confirm the target org has compute apps enabled.
- Run the command again; if it still fails, check Setup for outstanding compute app errors.

# error.connectApiRequestFailed.apiVersion.actions

- Use API version 68.0 or later (remove --api-version, or pass a higher one).
- Confirm the target org has compute apps enabled.

# error.permission.actions

- Ask your Salesforce admin to grant you the Develop Compute permission (PermissionsDevelopCompute), then run the command again.

# error.metadataDeployFailed

Couldn't deploy metadata for compute app %s: %s

# error.metadataDeployFailed.actions

- Check the error detail above for the specific component failure.
- Fix the issue and run the deploy again.

# error.appNotFoundInOrg

No compute app named %s was found in the org. It may not have been deployed yet, or it was deployed under a different name.

# error.appNotFoundInOrg.actions

- Run sf compute list --target-org <org> to see the compute apps deployed to that org.
- From your Salesforce DX project, run sf project deploy start --metadata ComputeApp:%s --target-org <org>. If that command doesn't recognize ComputeApp, first run sf plugins install @salesforce/plugin-deploy-retrieve@compute.
- Check that the app's directory name matches the DeveloperName used when it was deployed.

# error.ambiguousName

Found more than one compute app named %s in the org.

# error.ambiguousName.actions

- This isn't expected; contact your Salesforce admin.

# error.queryFailed

Couldn't query compute app details: %s

# error.queryFailed.actions

- Confirm the target org has compute apps enabled.
- Run the command again; if it still fails, check Setup for outstanding compute app errors.

# error.queryFailed.apiVersion.actions

- Use API version 68.0 or later (remove --api-version, or pass a higher one).
- Confirm the target org has compute apps enabled.

# error.buildOutputFetchFailed

Couldn't fetch build output: %s

# error.buildOutputFetchFailed.actions

- Run the command again to get a fresh build output URL (the link expires after a short time); if it still fails, check Setup for outstanding compute app errors.

# error.logStreamFailed

Couldn't read the log stream: %s

# error.logStreamFailed.actions

- Run the command again; the log session may have expired.
- If the problem persists, check your network connection to logplex.heroku.com.

# error.logFetchTimedOut

Timed out waiting for the log output after %s seconds.

# error.logFetchTimedOut.actions

- Run the command again.
- To watch the live log instead of a snapshot, use sf compute tail runtime-log.

# error.herokuAppNotFound

Elastic Compute didn't find an app named %s.

# error.herokuAppNotFound.actions

- Confirm --name is the compute app's DeveloperName in the target org.
- Run the command again; if it still fails, check Setup for outstanding compute app errors.

# error.herokuApiRequestFailed

Couldn't reach the Elastic Compute service through Salesforce: %s

# error.herokuApiRequestFailed.actions

- Wait a few minutes, then run the command again. If it still fails, check Setup for outstanding compute app errors or contact Salesforce Support.
- Confirm the target org has compute apps enabled.

# error.herokuApiRequestFailed.apiVersion.actions

- Use API version 68.0 or later (remove --api-version, or pass a higher one).
- Confirm the target org has compute apps enabled.

# error.herokuProxyRequestFailed

The Salesforce Elastic Compute API proxy rejected the request: %s

# error.herokuProxyRequestFailed.actions

- Confirm the target org supports the Elastic Compute API proxy (API version 68.0 or later).
- Run the command again; if it still fails, check Setup for outstanding compute app errors.

# error.herokuRequestRejected

Elastic Compute rejected the request: %s

# error.herokuRequestRejected.actions

- Read the detail above for exactly what Elastic Compute reported.
- If it names an invalid value (for example an endpoint URL or a signal/exporter combination), fix it and run the command again.
- If it points to a temporary problem or a permissions issue, retry in a moment or confirm you have the required access, then run the command again.

# error.herokuFormationNotFound

Elastic Compute didn't find app %s or its %s process type.

# error.herokuFormationNotFound.actions

- Run sf compute display --name %s --target-org <org> to see the app's process types, then pass one of them.

# error.herokuAppIdentifierUnavailable

Compute app %s doesn't have an Elastic Compute app ID yet.

# error.herokuAppIdentifierUnavailable.actions

- Wait for the app's current build to finish, then run the command again.
- If the app has never had a successful build, deploy it first with project deploy start.

# error.configVarNotFound

%s has no config var named "%s".

# error.configVarNotFound.actions

- Run sf compute list config --name <name> --target-org <org> to see the app's current config vars.

# error.templateSourceFetchFailed

Couldn't fetch the %s starter source: %s

# error.templateSourceFetchFailed.actions

- Check your network connection to github.com and codeload.github.com.
- Run the command again; if it still fails, check https://www.githubstatus.com.

# error.templateSourceChecksumMismatch

The %s starter source didn't match its expected checksum (expected %s, got %s).

# error.templateSourceChecksumMismatch.actions

- Run the command again; if it still fails, this plugin's pinned reference commit may need updating.

# error.templateSourceMalformed

The %s starter source download is invalid: %s.

# error.templateSourceMalformed.actions

- Run the command again; if it still fails, this plugin's pinned reference commit may need updating.

# error.invalidSignal

The telemetry signal "%s" isn't valid. Use a comma-separated list drawn from: %s.

# error.invalidSignalAllCombined

The telemetry signal "all" can't be combined with other signals (you passed "%s").

# error.invalidSignalAllCombined.actions

- Pass "all" on its own for every signal, or list specific signals such as traces,metrics,logs.

# error.invalidSignal.actions

- Pass one or more of traces, metrics, logs (comma-separated), or "all" on its own for every signal.

# error.invalidTransport

The telemetry transport "%s" isn't valid. Use one of: %s.

# error.invalidTransport.actions

- Pass one of: %s. http is OTLP over HTTP; grpc is OTLP over gRPC.

# error.invalidHeader

A telemetry header isn't valid. Headers must be passed as key=value.

# error.invalidHeader.actions

- Pass each header as --header key=value; repeat the flag for more than one header.

# error.telemetryDrainNotFound

Elastic Compute didn't find a telemetry drain with ID %s.

# error.telemetryDrainNotFound.actions

- Confirm the telemetry drain ID is correct; it may have already been removed.

# error.invalidDashboardRoute

The dashboard route "%s" is not valid.

# error.invalidDashboardRoute.actions

- Use a route within the Compute Dashboard only (no scheme or host). Omit the leading slash, for example resources or resources?x=1, so shells like Git Bash don't rewrite it.
- Don't use backslashes, control characters, or .. segments that climb out of the dashboard.

# error.invalidDeveloperName

The compute app name "%s" can't be used in a dashboard URL.

# error.invalidDeveloperName.actions

- Check that the app's DeveloperName contains only letters, digits, and underscores.
- If the problem persists, contact Salesforce Support.

# error.invalidDashboardRouteDrivePath

The dashboard route "%s" looks like a Windows path. Git Bash (MSYS) rewrites arguments that start with a slash into file paths.

# error.invalidDashboardRouteDrivePath.actions

- Omit the leading slash, for example resources instead of /resources.
- Or set MSYS_NO_PATHCONV=1 before running the command.

# error.unexpectedArgument.actions

- This command takes flags, not positional values. For example: sf compute scale --process-type web --quantity 2 --name <app> --target-org <org>
