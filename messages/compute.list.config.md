# summary

List a compute app's config vars.

# description

Shows every config var (environment variable) currently set for a deployed
compute app, sorted alphabetically. The AppLink access token and API URL
(HEROKU_APPLINK_TOKEN and HEROKU_APPLINK_API_URL) are shown as <redacted>. Goes
through the target org's Salesforce Connect API, which reads the compute app's
config on your behalf.

Use sf compute get config <KEY> to print one or more of a compute app's config
var values, sf compute set config to add or change vars, or sf compute unset
config to remove them.

# flags.name.summary

DeveloperName of the compute app to list config vars for (or
<namespace>\_\_<developerName> if it was deployed under a namespace).
Defaults to the COMPUTE_APP_NAME environment variable, or the current
directory's app name if that isn't set either.

# examples

- List all config vars for a compute app:

  <%= config.bin %> <%= command.id %> --name CreditRatingScorer --target-org my-org
