# Client landing-page backups

[Open the GitHub Pages directory](https://fxretina-gif.github.io/client-landing-page-backups/)

Snapshot from **1 December 2026**. Browse 204 landing pages across 39 clients and brands through the directory.

## Naming

- `clients/<client-slug>/index.html` lists that client's pages.
- `clients/<client-slug>/<page-slug>/index.html` is the editable page and its direct preview.
- `assets/<source-host>/<hash>-<filename>` contains referenced frontend assets.
- `manifest.json` records the original URLs, snapshot source, external asset counts, verified aliases, and unavailable routes.

The coverage audit compared eight Hostinger accounts, the FX Retina Vercel workspace and GitHub repositories, and the local deployment records. See the coverage, aliases, and unavailable sections in the manifest for details.

Client and page names use lowercase words separated by hyphens. The directory labels older saved copies where a live page was unavailable.

## Restoring or editing

These are static frontend snapshots. Form previews check the fields and simulate a successful submission in the browser. They do not send or store entries. For an end-to-end test of the original integration, use the intended host and its test endpoint. The snapshots omit credentials, lead records, databases, and backend handlers. Restore any required production integrations through the original hosting account. A page with a nonzero external asset count still references media or styles at its original public host. The public project path uses relative file links; preserve the referenced assets when moving a page.

### WordPress previews

The WordPress copies include their captured styling, images, and Elementor popup markup. Where the original HTML contains a popup, the preview opens the same form in a browser dialog and the test still does not send any lead data. A popup that was absent from the original HTML links back to the original page. PHP, WordPress database content, and plugin features that call the WordPress server require the original hosting environment.
