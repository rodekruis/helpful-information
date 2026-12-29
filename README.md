# Helpful Information

A web-app _People Affected_ can use to lookup useful organizations and information.

> ⚠️  
> To quickly create a new instance, follow the Guide: [How to set up an instance (quickly)](./docs/Guide-How_to_set_up_an_instance.md)

---

## Status

Latest releases and notable changes are in the [CHANGELOG](CHANGELOG.md).

- [![Tests](https://github.com/rodekruis/helpful-information/actions/workflows/tests.yml/badge.svg)](https://github.com/rodekruis/helpful-information/actions/workflows/tests.yml)
- [![Workflows](https://github.com/rodekruis/helpful-information/actions/workflows/test_workflows.yml/badge.svg)](https://github.com/rodekruis/helpful-information/actions/workflows/test_workflows.yml)

---

## How it works

The Helpful Information App (HIA) is a web-app that can show a list of 1 or more "_Regions_", each of which is a separate dataset of structured content. This consists of "_Offers_", sorted in "_Categories_" and (optional) "_Sub-Categories_".

The web-app is a pre-build, static web-app that lists links to "Regions", which are all separate data-sources contained in Google Sheets 'files'.

The different sheets within these 'files' each have a different data-model. So that their content can be used to display in the web-app.

The contents of these sheets is loaded at runtime by the visitor's browser from the "Google Sheets API".

The application is prepared to use several different services/tools to monitor its usage by visitors, like: Matomo, GoatCounter and Azure Application Insights.

## How to use

Once the web-app is configured (See [Configuration](#configuration)) and deployed (See [Deployment](#deployment)) its content can be managed via the [Google Sheets interface](https://docs.google.com/spreadsheets).

### Security

> ⚠️ **All content** of the web-app can be controlled by the contents of the Google Sheet in use.

So take appropriate precautions regarding file-ownership and "edit"-permissions of these files and the related Google Accounts.

- Limit the amount of users/Google Accounts that have "edit"-permissions to the 'least possible'
- Don't share the credentials/passwords of these accounts with multiple people
- Use a strong password on these Google Accounts
- Use all possible extra security-features on these Google Accounts, like 2-factor-authentication etc.

### Working with Google Sheets 'files'

> ⚠️ **Everything** is visible on the website on **every** 'save' (so, immediately, most of the times).

- Don't change the _name_ of any sheet.
- Don't change the _`#tag`s_ in the columns-headers in any sheet, the name/label/heading can be changed/translated.
- Don't use formatting-tools in Google Sheets (bold/italic/underline/fonts/colors); It will not be used.
- Don't use the "insert link"-feature.  
  The plain text in a cell should be the full URL.

Recommended:

- Add as little (extra) content (outside of the tagged-columns) as possible; It will increase the file-size and loading-time. (And it is still also publicly visible on the internet, via de Google Sheets "view-only"-mode.)
- _**Do use**_ the `#SLUG`-column with "human readable" identifiers, using: "lowercase letters, numbers and hyphens(`-`) only".  
  This way URLs will be memorable and 'shareable' via speech/on the phone.

Optional:

- All columns can be reordered, as long as their `#tag`s remain in their header-cell.
- You can use the toggle in the "_Visible?_"-column to prepare a 'draft' in a row, by leaving it empty, and then finally 'publish' it by setting it to one of the following values: `1`, `Show`, `True`, `Visible`, `Y`, `Yes`.
- You can use background-colors to mark/highlight any changes or 'flag issues'; These styles will not be used in the web-app.

#### Text formatting

To support (some) formatting and structuring in some (multi-line) fields, the [Markdown-syntax](https://en.wikipedia.org/wiki/Markdown) can be used.

An explanation of (a lot of) the features of this syntax can be found in the [Markdown Guide Cheat Sheet](https://www.markdownguide.org/cheat-sheet/). Not _everything_ beyond the "Basic Syntax" is supported in all fields.

---

## Getting Started

- Install environment requirements:

  Install the Node.js version specified in the [`.node-version`](.node-version)-file.  
  To prevent conflicts it is recommended to use a 'version manager'.
  - [`fnm`](https://github.com/Schniz/fnm#readme) (for Windows/macOS/Linux)
    After installing, run in this directory:

        fnm use

- Install dependencies (from this directory):

      npm install

- To finish you local set-up, run (required only once):

      npm run setup

- Start in development-mode:

      npm start

- Start in production-mode:

      npm run start:production

## Configuration

Some specific information needs to be configured before use:

- For use in development-mode:  
  Set these different properties in the [`environment.ts`](./src/environments/environment.ts)-file.

- For use in production-mode:  
  These values need to be set in the [`.env`](.env.example)-file. Or as ENV-variables via other means.

- For deployments:  
  The ENV-variables defined in the [`.env.example`](.env.example)-file need to be defined in the build-environment according to the specific deployment-tool/service.  
  See [Deployment](#deployment).

### Using the Google Sheets API

- To be able to use the [Google Sheets API](https://developers.google.com/sheets/api) a 'credential' in the shape of an API-key is required.
- To get an API-key, follow the instructions: [Guide: How to set-up an instance / Create a Google Sheets API-key](docs/Guide-How_to_set_up_an_instance.md#create-a-google-sheets-api-key)
- Configure the restrictions on the API-key following:  
  <https://cloud.google.com/docs/authentication/api-keys#adding_http_restrictions>  
  Make sure to include _only_ the domains/referrers that will be used.  
  Also include `http://localhost:4200/*` and `http://localhost:8080/*` to be able to load data during local development. (Or even better; create a separate API-key for that)

## Data Model

Based on the data fetched from the Google Sheets, an internal data-structure is build. This is used to render the interface.

The following are _illustrations_ only, to help get an overview, it might not be up-to-date with the actual code.

### Data Model (internal)

> The code below can be easily edited/previewed using the [Mermaid.live](https://mermaid.live) editor.

```mermaid
%%{ init:{ 'theme':'base', 'themeVariables':{'lineColor':'blue'} }}%%

classDiagram
  class App {
    ENV
    regions
    regionLabels
    regionSheetIds
  }

  class Region {
    slug
    label
    googleSheetId
  }

  class Category {
    int categoryID
    slug
    bool isVisible
    icon
    description
  }

  class SubCategory {
    int subCategoryID
    slug
    bool isVisible
    icon
    description
  }

  class Offer {
    int categoryID
    int subCategoryID
    chapterName
    chapterSlug
    bool isVisible
    int offerId
    slug
    offerName
    icon
    + ...many more properties
  }

  class QASet {
    int categoryID
    int subCategoryID
    bool isVisible
    int id
    slug
    parentSlug
    question
    answer
    Date updated
    bool isHighlight
    array~QASet~ children
  }

  direction LR
    App -- "1..*" Region
    Region -- "1..*" Category
    Category -- "0..*" SubCategory
    SubCategory -- "0..*" Offer
    SubCategory -- "0..*" QASet
    QASet -- "0..*" QASet : children
```

### Data Model (external)

> The code below can be easily edited/previewed using the [Mermaid.live](https://mermaid.live) editor.

```mermaid
%%{ init:{ 'theme':'base', 'themeVariables':{'lineColor':'blue'} }}%%

classDiagram
  class GoogleSheet {
    string id
  }
  class ReferralPage {
    Key-Value rows [];
  }

  class Help {
    Documentation only
  }
  class Options {
    Only for uses in the Sheet itself
  }

  direction TB
    GoogleSheet -- "1" ReferralPage
    GoogleSheet .. "1" Help
    GoogleSheet .. "1" Options

    GoogleSheet -- "1" Categories
    GoogleSheet -- "1" SubCategories
    GoogleSheet -- "1" Offers
    GoogleSheet -- "1" Q_As

    Categories : rows []
    SubCategories : rows []
    Offers : rows []
    Q_As : rows []
```

---

## Features

### Build level configuration

Each Instance:

- can have 1 or multiple Sheet(s), each:
  - has a unique URL-slug (`[a-z0-9._-]`)
  - has a human-readable (short) label (can contain capitals, spaces, numbers, emoji, etc.)
  - has a `Google Spreadsheet ID`, a 44-character string (from: `https://docs.google.com/spreadsheets/d/`**`___SPREADSHEET_ID___`**`/edit?usp=sharing`)

- can have a customized 'color scheme' (and other CSS), by adjusting the contents of the [`overrides.css`](./src/theme/overrides.css)-file.  
  This needs to be done _before_ building the web-app. (See for example: [`.github/workflows/deploy-staging.yml`](.github/workflows/deploy-staging.yml#L50)).

- can have custom text-labels (in any language), for some generic elements.
- can have some features enabled/disabled, like:
  - Using the Q&As content-type and related features, like Search etc.
  - Feedback-widget
  - Language-switcher
  - Analytics/usage-monitoring

  See for all options the [`.env.example`](.env.example)-file.

### Sheet level configuration

See the options in the "Referral Page"-sheet:

- it has a `#KEY`-column with all available properties(Using `#tag.sub-tag`s, from [`RegionDataKey`](./src/app/models/region-data.ts)) and `#VALUE`-column with their current value.

### (Sub-)Category features

Each (Sub-)Category:

- can have a (single line) name
- can have a URL-slug (`[a-z0-9._-]`);  
  This _needs_ to be unique within all Categories; For each Sub-Category it needs to be unique within its parent Category _only_.
- can have a multi-line description, [Markdown syntax](#text-formatting) can be used for structure/formatting.
- can have an (absolute/relative/data-) URL for an icon
- will only be visible by setting the "**Visible?**"-column to one of the following values: `1`, `Show`, `True`, `Visible`, `Y`, `Yes`.

### Offer features

Each Offer

- needs to have a `Category ID` and a `Sub-Category ID` set.
- can have a URL-slug (`[a-z0-9._-]`);  
  This _needs_ to be unique within its parent Sub-Category _only_.
- will only be visible by setting the "**Visible?**"-column to one of the following values: `1`, `Show`, `True`, `Visible`, `Y`, `Yes`.
- can have a Chapter-name (in plain/normal text);  
  This will be used to group Offers within their parent Sub-Category.
- can have some multi-line fields, [Markdown syntax](#text-formatting) can be used for structure/formatting in those.

### Q&A features

Each Q&A-set

- needs to have a `Category ID` and a `Sub-Category ID` set.
- needs to have an `Answer` value
- can have a URL-slug (`[a-z0-9._-]`);  
  This _needs_ to be unique within all Q&A-sets.
- will only be visible by setting the "**Visible?**"-column to one of the following values: `1`, `Show`, `True`, `Visible`, `Y`, `Yes`.
- can be shown as a Sub-Question by setting the `Parent`-column to the Slug of another Question.
- can have a "(last) updated"-date set, to indicate its 'freshness'
- can have a multi-line `Answer`, [Markdown syntax](#text-formatting) can be used for structure/formatting.

#### Highlighted-overview ("Recent changes")

- Each Q&A-set can be shown in the Highlighted-overview by setting the "**Highlighted?**"-column to `Yes`.
- All these sets will be shown with their Category/Sub-Category-context (with links).
- Their "(last) updated"-date is shown prominently, for easy scanning/spotting "what's new?"
- The sets with a "(last) updated"-date will be shown with the "most recent"-date first, those _without_ a date are shown after, in the order they appear in the sheet.

#### Search

Local search matches keywords in questions and answers, including visible sub-questions. If a sub-question matches, its parent appears once in the results. Expand the parent to read the matching sub-question.

- Keywords are case-insensitive, so `Help` will match `help`, `HELP` or `HeLp`
- Some special characters will be ignored, like `+`, `*`, `[`, `]`, `(`, `)`, etc. Periods (`.`) can be included in keywords to match URLs
- Each keyword needs to be separated by spaces (not `,` or `;`, etc.)
- To include spaces in a keyword, surround with: `"` (double quotes)  
  For example: `help "Red Cross"` will match `help` or `Red Cross`

##### Search via API

The search-function can be configured to use an external API, instead of searching locally in the loaded data. This API is operated by The Netherlands Red Cross, the maintainers of _this_ project/repository.

To use this, some configuration is required.

- Set the ENV-variable `NG_USE_SEARCH_VIA_API` to `true` in the build-environment (See: [Configuration](#configuration)).
- (Optional) Set the ENV-variable `SEARCH_API` to the URL of the external search API.  
  See in [`.env.example`](.env.example) near `SEARCH_API` for more information.

###### Update(s) of search-index

When using the Search-via-API feature, the (external) search-index will be kept up-to-date automatically (So it will use the latest content from the Google Sheet(s)), ONLY AFTER an initial update/query is triggered. (This is done automatically after each build.)

---

## Deployment

The web-app can be deployed as a static single-page-app or PWA.

### Manually, locally, via the command-line

- Make sure the `.env`-configuration is prepared. See: [`.env.example`](.env.example)
- To generate a directory(`www`) with all HTML, JS, JSON and SVG assets, run:

      npm run build:production

- This directory can be deployed to any hosting-solution (supporting HTTPS), using [the recommended server configuration](https://angular.dev/tools/cli/deployment#server-configuration).

### Using GitHub Pages

> [!NOTE]
> A detailed guide to set-up an instance using GitHub Pages can be found at: [Guide: How to set up an instance (quickly)](./docs/Guide-How_to_set_up_an_instance.md)

This guide will explain how to set up an instance, using the template-repository at: <https://github.com/helpful-info/template> containing all necessary configuration/settings.

This will also use the GitHub Action: [`helpful-info/build`](https://github.com/helpful-info/build) that takes care of several (optional) configuration steps for the deployment.

### Using Azure Static Web Apps

To deploy the web-app using [Azure Static Web App service](https://azure.microsoft.com/en-us/services/app-service/static/):

- A GitHub-Actions workflow needs to be defined,
  with the Azure Static Web Apps deploy-action: <https://github.com/Azure/static-web-apps-deploy>
- The configuration of URLs, Headers, etc for the web-app is defined
  in: [`staticwebapp.config.json`](staticwebapp.config.json)  
  See documentation about the format in [this example configuration file](https://docs.microsoft.com/en-us/azure/static-web-apps/configuration#example-configuration-file)

### Using static file hosting (i.e. Surge.sh, GitHub/GitLab Pages or similar)

To deploy the web-app using or a static-files web-host, see options at: <https://jamstack-deploy.vercel.app/> or articles like: <https://www.hostingadvice.com/how-to/best-static-web-hosting/>.

Configure and build a 'production'-build of the web-app following the steps [defined at "Deployment"](#deployment).

Follow one of these ['Guides' from Surge](https://surge.sh/docs/guides/).

---

## Local development

As part of the installed dev-dependencies, we use [Prettier](https://prettier.io/) to format our code and [ESLint](https://eslint.org/) to check it (see: [`eslint.config.mjs`](eslint.config.mjs)). Run both with: `npm run lint`.  
To use these settings without a local setup, use the [Prettier Playground](https://prettier.io/playground/#N4Igxg9gdgLgprEAuEAdK7UwAoEMDO8ABAJ4QCuATkWABa5QDmc+RAllETLXEQDZwAZjCIAHBnD5EGAExoRRJLjyIUYo8iMGUIAW2W9KbRrRHiokgHSYoIADQgFMNtHzJQuSjoDueSgjcUXD5vXBI3BwAjSlwwAGs4GABlXF04ABkOOGRBYPw4KJj4xKTxMA5GZBhKcgKQOF1IuBkZZvSGRnJcZgAxCEpdXBhnJmQQXE0IexBTXT4AdVo2eHwyuCSA5bYAN2WSMbB8CJAOfMocGMZBnLy6gCt8AA8kioEARXIIeBu+fIdxShnMaDShxGQQby2f5GWDzNgybjIAAcAAZoRB8vMYqIxqJ-GdttkHABHT7wbA6USBcb4AC0FmazWm-lJbH8FO61yQuV+dXyujYVRqfNecAAgsMjJFNHBsHBKJkLELag58KKPl9skhqiqQDBcJE4QjaMgAEwOaq4Nh8CoAYT0XPGfD403I+QAKgbAjy-iBtrUAJJQVqwJJgIyiGBi4NJGAkAQ-fIAXyTQA) in your browser.

When installing locally, we use [husky](https://typicode.github.io/husky/#/?id=faq) to automate the formatting and testing (when not already handled by your editor).

### Local API

To use a local API, without the need for any Google account/credentials:

1. Update the local [`environment.ts`](src/environments/environment.ts)-file with:

   ```ts
       regions: 'test-local-1',
       regionsLabels: 'Test Local 1',
       regionsSheetIds: 'test-sheet-id-1',

       google_sheets_api_key: '<can be anything, will be ignored>';
       google_sheets_api_url: 'http://localhost:3003',
   ```

2. Run (in a separate process/terminal):

   npm run serve:local-data

3. Adjust the JSON-files in the [`data`](data/)-directory to try out different content.

### Testing

Unit tests use [Vitest](https://vitest.dev/) with `jsdom` and can be run once with:

    npm test

During development, an automated watch-process can be run with:

    npm run test:watch

The test command generates HTML coverage under `coverage/app/` and a text summary.

Angular's [Vitest migration guide](https://v21.angular.dev/guide/testing/migrating-to-vitest) describes the limitations of Zone.js-based test helpers.

#### E2E-tests

End-to-End (E2E) tests are included, using [Playwright](https://playwright.dev/).
Make sure all dependencies are installed, with:

    npm run setup:e2e

Then, run the tests with:

    npm run test:e2e

### Recommended tools

- [Workspace recommendations for VS Code](.vscode/extensions.json)
  When you use [VS Code](https://code.visualstudio.com/) and go to: "_Extensions_" and use the filter: "_Recommended_";
  A list should be shown and each extension can be installed individually.

### Libraries/frameworks in use

- [Ionic v8](https://ionicframework.com/docs/)
  > ⚠️ The [`Ionicons`](https://ionic.io/ionicons) icon-set is NOT included in the final build, so cannot be used 'by default'. Icons can be added manually.
- [Angular](https://angular.dev/docs/)
- [`ngx-markdown`](https://www.npmjs.com/package/ngx-markdown) is used to process Markdown-content into HTML. _No_ optional dependencies are included/used.

### Updating dependencies

Most (development-)dependencies in this repository are monitored by the GitHub [Dependabot](https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/about-dependabot-version-updates) service, to keep them up-to-date.  
Unfortunately most individual dependencies are 'linked' to related dependencies that need to stay 'in sync'.

To update all Angular and ESLint related dependencies, run:

    npm run upgrade:angular

## Releases

Releases are managed through [GitHub's release system](https://github.com/rodekruis/helpful-information/releases), with git tags corresponding to the released versions.

### How to create a new version?

A "new version" of HIA, consists of several parts, some of them need to be in-sync.

- This [`helpful-information`](https://github.com/rodekruis/helpful-information)repository (needs to be the same version as `template`)
- The [`helpful-info/template`](https://github.com/helpful-info/template)-repository (needs to be the same version as `helpful-information`)
- The [`helpful-info/.github`](https://github.com/helpful-info/.github)-repository (this is not versioned itself)

The [`helpful-info/build`](https://github.com/helpful-info/build)-repository is using a _separate_ versioning scheme. It does _not_ need to use the same version as above.
Only depending on the contents/recent changes of its own code should a new version be created. Trying to have as few breaking changes as possible.  
As upgrading a major version would require users/consumers of this GitHub-Action to make code-changes.

For documentation/demo purposes, the following repositories need to show 'the latest' version, in a working state:

- The [`helpful-info/example`](https://github.com/helpful-info/example)-repository
- The [`helpful-info/example-multilingual`](https://github.com/helpful-info/example-multilingual)-repository

#### _This_ repository: `helpful-information`

1. Decide on the contents of the new version; Review the "Unreleased"-section in the [`CHANGELOG`](CHANGELOG.md#unreleased).
2. Define the new `<version>` number; following the CalVer-format (mentioned in the `CHANGELOG`).
3. Update the `CHANGELOG`:
   - Update the URL used on the "Unreleased"-heading to point to the comparison between the latest released version and `main`.

   ```md
   ## [Unreleased](https://github.com/rodekruis/helpful-information/compare/vYY.MM.D...main)
   ```

   - Add a heading for the new version. (Right _AFTER_ the "Unreleased"-heading), with the format:

     ```md
     ## YYYY-MM-DD: [vYY.MM.D](https://github.com/rodekruis/helpful-information/releases/tag/vYY.MM.D)
     ```

4. Commit and merge these changes to `main`.
5. "[Draft a release](https://github.com/rodekruis/helpful-information/releases/new)" on GitHub
   - For "Choose a tag": Insert the `<version>` to create a new tag
   - For "Target": Choose the commit which you would like to release (created in the previous step).
   - Set the title of the release to the `<version>`.
   - Include a link to the relevant changes in the `CHANGELOG`(on `main`), with: (Replace the date-placeholders!)

     ```md
     See [CHANGELOG](https://github.com/rodekruis/helpful-information/blob/main/CHANGELOG.md#YYYY-MM-DD-vYYMMD)
     ```

   - Publish the release on GitHub (as "latest", not "pre-release")

6. Now create a new release for the `helpful-info/template` repository.

#### The repository: `helpful-info/template`

1. Prepare all changes in a `develop`-branch: (to create a PR for it)
   - Make sure all (new) ENV-variables and other configuration settings are present and explained in the "[Deploy to GitHub Pages](https://github.com/helpful-info/template/blob/main/.github/workflows/deploy-github-pages.yml)"-workflow.
   - Make sure the versions used in the `package.json`-file are consistent with the version of `helpful-information` being released.
   - Make sure the version of `helpful-info/build` used is up-to-date
   - Make sure the versions used for all other/_external_ GitHub Actions are up-to-date
2. Merge the PR created in the previous step into the `main`-branch.
3. "[Draft a release](https://github.com/helpful-info/template/releases/new)" on GitHub
   - For "Choose a tag": Insert the `<version>` (the _same_ version used for `helpful-information`) to create a new tag
   - For "Target": Choose the commit created in the previous step.
   - Set the title of the release to the `<version>`.
   - Include a link to the relevant release of the `helpful-information`-repository, with: (Replace the version-placeholders!)

     ```md
     See: https://github.com/rodekruis/helpful-information/releases/tag/vYY.MM.D
     ```

   - Publish the release on GitHub (as "latest", not "pre-release")

#### The repository: `helpful-info/.github`

1. Make sure any references, links or mentions in the `profile/README.md`-file are up-to-date to reflect the new release of the `helpful-info/template` repository.
2. Any changes should be committed to the `main`-branch.

#### The repository: `helpful-info/build`

This repository follows the "[Semantic Versioning](https://semver.org/)" convention.

Special attention should be taken to try to prevent breaking changes and/or major version-increments unless absolutely necessary.
End-users of this GitHub-Action are probably using the 'auto-updating' `v1`-tag; So no code-changes are required for them, most of the times.

- New features or _additional_ configuration-options should be added as `minor`-version updates.
- Bug-fixes should be added as `patch`-version updates.

See more in the [GitHub docs: "Using release management for actions"](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/manage-custom-actions#using-release-management-for-actions)

1. Consider the following before drafting a release:
   - Make sure all (new) configuration settings are present and explained in the `README.md`-file.
   - Make sure the section on "Supported versions" is up-to-date.
   - Make sure all code-examples use the correct _latest major_ version of `helpful-info/build`.

2. Decide on the proper `<semantic-version>` for the release.
3. Update the `CHANGELOG`:
   - Update the URL used on the "Unreleased"-heading to point to the comparison between the latest released version and `main`.

   ```md
   ## [Unreleased](https://github.com/rodekruis/helpful-info/build/compare/vMAJOR.MINOR.PATCH...main)
   ```

   - Add a heading for the new version. (Right _AFTER_ the "Unreleased"-heading), with the format:

     ```md
     ## [vMAJOR.MINOR.PATCH](https://github.com/rodekruis/helpful-info/build/releases/tag/vMAJOR.MINOR.PATCH)
     ```

4. "[Draft a release](https://github.com/helpful-info/build/releases/new)" on GitHub
   - For "Choose a tag": Insert the `<semantic-version>` to create a new tag
   - For "Target": Choose the commit created in the previous step.
   - Set the title of the release to the `<semantic-version>`.
   - Include the relevant changes (and a link to the `CHANGELOG` on `main`), with: (Replace the date-placeholders!)

     ```md
     See [CHANGELOG](https://github.com/rodekruis/helpful-info/build/blob/main/CHANGELOG.md#vMAJORMINORPATCH)
     ```

   - Publish the release on GitHub (as "latest", not "pre-release")

5. Update the major-version tag (`vMAJOR`) to point to the new release, if applicable.  
   Use, on the command-line:

   ```sh
   git tag -f v1
   git push -f origin v1
   ```

---

## License

Released under the Apache 2.0 License. See [LICENSE](./LICENSE).
