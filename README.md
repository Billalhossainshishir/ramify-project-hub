# RAMIFY Research Hub

A private project hub for the Evidence-to-Graph research internship. It brings together the research plan, milestones, experiments, session log, timesheet, and weekly report links.

## Files

| File | Purpose |
| --- | --- |
| [site/index.html](site/index.html) | The current read-only Hub for David |
| [wrangler.jsonc](wrangler.jsonc) | Settings for hosting the Hub on Cloudflare Workers |

The editable Hub and JSON backups stay in the project workspace. Reports and source files stay in the shared Google Drive folders. Keep report links restricted to the people who need them.

## Update the Hub

1. Open the editable Hub on your computer and save your changes.
2. In **Backup and publish**, choose **Download index.html**.
3. On GitHub, open the `site` folder and upload the new `index.html` at the same path.
4. After private hosting is connected, a commit to `main` updates the site at the same link.

Keep emailing David's weekly report by Thursday at 11:59 pm Hobart time. After sending it, mark the report as emailed in the Hub and add the restricted Google Drive link.

## Set up private hosting

1. Create a Cloudflare Worker named `ramify-project-hub` with a sample page that contains no project data.
2. In the Worker's **Access** tab, choose **Protect this Worker behind Access** and **All traffic**. Use a Zero Trust **Allow** policy for the owner's and David's exact email addresses. Enable **One-time PIN** as a sign-in method.
3. Test the sample page at its `workers.dev` URL in a signed-out browser. Confirm it asks for sign-in and that the owner can open it with the allowed email.
4. Connect this repository in the Worker's **Settings → Builds** with `main` as the production branch. The configuration starts with both the `workers.dev` route and preview URLs disabled. After confirming the Access policy covers all traffic, set `workers_dev` to `true` in `wrangler.jsonc` to enable the protected live link. Leave `preview_urls` set to `false`.
5. Check the live Hub again while signed out before sharing its URL with David.

Keep this GitHub repository private and GitHub Pages off. David can use the protected site with his email address.

[Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) · [One-time PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/) · [GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/)
