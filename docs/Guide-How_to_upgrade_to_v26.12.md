# Guide: How to upgrade to `>=v26.12`

This guide will explain the necessary steps to upgrade an existing instance to version `>=v26.12`, using deployment to GitHub Pages (_specifically_).

## Prerequisites

- An existing instance, deployed to GitHub Pages.
- Access to the repository's deployment workflow and settings.

## Steps to Upgrade

1. Go to your instance's repository on GitHub.
2. Update the version-numbers in the instance's `package.json`-file, by:
   - Open the file `package.json` (on GitHub)
   - Click the "Edit" button (pencil icon) in the top-right corner to edit the file.
   - Set the "node"-version to `>=24`
   - Set the "helpful-information"-version to `v26.12.0`, so the full file looks like:

     ```json
     {
       "private": true,
       "engines": {
         "node": ">=24"
       },
       "dependencies": {
         "helpful-information": "https://github.com/rodekruis/helpful-information/tarball/v26.12.0"
       }
     }
     ```

3. Save the file by:
   - Click the "**Commit changes...**"-button at the top-right of the page.
   - Select the option: "_Create a new branch for this commit and start a pull request_"
   - Click "Propose changes" to create the pull request.
   - ⚠️ Do NOT create the pull request just yet, instead:  
     Click on the blue link at the top that says "`<your-username>-patch-1`".  
     This should bring you back to the root or your repository (but on the new branch that contains your previous changes).

4. From the root of your repository (on the new branch):
   - Open the deployment workflow file, by navigation to:
     - the `.github`-folder, then
     - the `workflows`-folder, and finally
     - the deployment workflow file named `deploy-github-pages.yml`.
   - Click the "Edit" button (pencil icon) in the top-right corner to edit the file.  
     In that file, make the following changes:
     1. Compare the differences in the top-most `env:`-section from _your_ version and the version on: <https://github.com/helpful-info/template/blob/main/.github/workflows/deploy-github-pages.yml> (Open in a new tab for side-by-side comparison!)
     2. Add any missing variables by copy-pasting them from the template file.
     3. Set any specific values (when required) to enable/disable some features.
     4. Scroll down to the end of the file to apply changes in the deployment-steps:
     5. Remove everything between the line(s):

        ```yaml
        - name: Checkout
        ```

        up to the line:

        ```yaml
        - name: Build
        ```

        So that it looks like:

        ```yaml
        - name: Checkout
          uses: actions/checkout@v7

        - name: Build
          uses: helpful-info/build@v1
          env:
            GOOGLE_SHEETS_API_KEY: '${{ secrets.GOOGLE_SHEETS_API_KEY }}'
          with:
            includePublicFiles: true
        ```

        Make sure to keep any steps that are related to _preparing_ some specific configuration for your instance;  
        For example, the handling of a `REGION_CONFIG`-ENV-variable, etc.

     6. After these lines, you can remove these steps:
        - The step:

          ```yaml
          - name: Add generic files
            working-directory: '${{ env.workingDirectory }}'
            run: 'cp -r ./public/. www/'
          ```

          This is replaced by the `includePublicFiles: true`-option in the build action/step above.

        - The step:

          ```yaml
          - name: Add 404.html
            run: 'cp www/index.html www/404.html'
          ```

          This is now built-into the build action/step, used above.

     7. Any remaining steps, _after_ the build-step, can remain.  
        For example, some "legacy redirect"-handling; or "adding additional special files" to the finished build.

     8. Finally, the last section, when using the deployment to GitHub Pages, only needs _**version**_-updates.  
        Make sure the latest/higest version-numbers are used:

        ```patch
              - name: Setup GitHub Pages
        -        uses: actions/configure-pages@v5
        +        uses: actions/configure-pages@v6
                with:
                  enablement: true

              - name: Upload artifact
        -        uses: actions/upload-pages-artifact@v4
        +        uses: actions/upload-pages-artifact@v5
                with:
                  path: 'www'

              - name: Deploy to GitHub Pages
                id: deployment
        -        uses: actions/deploy-pages@v4
        +        uses: actions/deploy-pages@v5

        ```

     9. After making these changes, save the file by clicking "**Commit changes...**" in the top-right corner.  
        ⚠️ **This time**, you should use the _**first**_ option in the dialog: "Commit directly to the `<your-username>-patch-1` branch

     10. After succesful commiting, you should go to the "Pull requests" tab in your repository.  
         It should prompt you to create a pull request from the `<your-username>-patch-1` branch, by clicking "**Compare & pull request**".

     11. Create the pull request by clicking "**Create pull request**" (at the bottom).

     12. Once the pull request is created, you can review all your changes.  
         Any additional changes can still be made, by following the steps from the _end of step 3_ from above.

     13. Finally, merge the pull request by clicking "**Merge pull request**".  
         This will trigger a new build + deployment to GitHub Pages or your instance.

     14. You should be able to refresh your instance to see the updated content.  
         Use <kbd>⌘</kbd>+<kbd>⇧</kbd>+<kbd>R</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>, to be sure.

     15. ✅ Done. 🥳
