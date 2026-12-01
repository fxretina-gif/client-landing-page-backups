# Client landing-page backups

[Open the GitHub Pages directory](https://fxretina-gif.github.io/client-landing-page-backups/)

Snapshot from **1 December 2026**. Browse 134 landing pages across 37 clients and brands through the directory.

## Naming

- `clients/<client-slug>/index.html` lists that client's pages.
- `clients/<client-slug>/<page-slug>/index.html` is the editable page and its direct preview.
- `assets/<source-host>/<hash>-<filename>` contains referenced frontend assets.
- `manifest.json` records the original URLs, snapshot source, external asset counts, and any unavailable pages.

Client and page names use lowercase words separated by hyphens. The directory labels older saved copies where a live page was unavailable.

## Restoring or editing

These are static frontend snapshots. Form previews check the fields and simulate a successful submission in the browser. They do not send or store entries. For an end-to-end test of the original integration, use the intended host and its test endpoint. The snapshots omit credentials, tracking, lead records, databases, and backend handlers. Restore any required production integrations through the original hosting account. A page with a nonzero external asset count still references media or styles at its original public host. The public project path uses relative file links; preserve the referenced assets when moving a page.
