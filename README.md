# RAMIFY Research Hub

A single-file project dashboard for the Evidence-to-Graph research project (24 November 2026 – 24 March 2027). It brings together tasks, milestones, experiments, decisions, timesheets and weekly updates.

**Live site:** [RAMIFY Research Hub](https://billalhossainshishir.github.io/ramify-project-hub/)

## Repository structure

- `index.html` — the complete dashboard (HTML, CSS, JavaScript and embedded project records).
- `README.md` — setup and publishing instructions.

## Work locally

1. Clone or pull the repository using GitHub Desktop.
2. Keep an editable local copy of the original `index.html` outside the published repository and open it directly in a browser using a file URL.
3. Edit tasks, timesheets or other records in the dashboard. Changes are saved in browser local storage, not automatically in the HTML file.
4. Use **Backup and publish → Export backup** to save a JSON backup of your current records. Keep backups private.

## Publish updates

1. In the editable local dashboard, open **Backup and publish → Download index.html**.
2. Replace the repository's **root `index.html`** with the downloaded file. The dashboard's older publishing instructions may still mention `site/index.html` and Cloudflare; do not use that path for this repository.
3. In GitHub Desktop, review changes, commit to `main` and click **Push origin**.
4. Check [GitHub Actions](https://github.com/Billalhossainshishir/ramify-project-hub/actions) for a successful Pages deployment.
5. Refresh the live site to see the updated snapshot. The URL remains the same.

The downloaded publication copy opens in read-only mode; keep your separate editable local copy and JSON backups for future changes. Pull remote changes before publishing to avoid overwriting newer commits.

## Hosting and privacy

GitHub Pages publishes the `main` branch from `/(root)`. This is a static, public, read-only site: no Cloudflare Worker, database or live session editing is provided by this repository. Browser-local edits do not sync to visitors until a new HTML snapshot is committed and deployed.

Anyone may view the public HTML and its embedded data, including project records and links. Do not publish confidential material, credentials or private report contents. Restrict access to source documents and reports separately. Removing a file from the current branch does not remove its earlier versions from Git history.
