# Serverix Cloud Obsidian Theme

Dark interface theme for Pterodactyl Panel. It replaces the client area with a collapsible
sidebar layout, glass surfaces and a reworked console and file manager, and adds a colour
customizer to the admin area that writes to the panel's existing settings table.

**Version 1.0.0** — built and tested against Pterodactyl Panel 1.13.x (Laravel 12, PHP 8.2–8.3).

---

## Requirements

| Component | Version |
| --- | --- |
| Pterodactyl Panel | 1.13.x |
| PHP | 8.2 or 8.3 |
| Node.js | 22 or newer |
| Yarn | 1.22 (Classic) |
| Web server user | `www-data` by default, configurable |

No database migrations are required. Theme settings reuse the panel's `settings` table
through `SettingsRepositoryInterface`.

## What the theme changes

- **Client area** — sidebar navigation (server sub-navigation moves into the sidebar), top
  header with icon actions, dashboard, server console, file manager, and the shared form,
  modal, dropdown and card components.
- **Admin area** — adds `Admin → Theme` (`/admin/theme`) and the `/api/admin/theme`
  endpoints. The rest of the admin panel is untouched.
- **Build** — adds a second webpack entry (`admin`) for the theme editor, and CSS variable
  based colours in `tailwind.config.js`.

The complete file list lives in `scripts/theme-manifest.txt` inside the package. Files not
in that list are never written to.

## Installation — automated

```bash
tar -xzf serverix-obsidian-v1.0.0.tar.gz
cd serverix-obsidian
sudo ./install.sh --panel /var/www/pterodactyl
```

The installer:

1. verifies the target is a Pterodactyl installation,
2. archives every file it is about to replace into `storage/theme-backups/`,
3. unpacks `payload.tar.gz` over the panel,
4. restores ownership (`chown -R www-data:www-data` by default),
5. runs `yarn install --frozen-lockfile` and `yarn build:production`,
6. runs `php artisan optimize:clear` and restarts the queue worker.

Expect the asset build to take one to three minutes.

### Installer flags

| Flag | Purpose |
| --- | --- |
| `--panel <path>` | Panel root. Default `/var/www/pterodactyl` |
| `--owner <user:group>` | Ownership applied after install. Default `www-data:www-data` |
| `--update` | Re-apply the theme after a panel upgrade (implies `--yes`) |
| `--yes`, `-y` | Skip the confirmation prompt |
| `--no-build` | Skip `yarn install` and the asset build |
| `--rollback` | Restore the most recent backup and rebuild |
| `--help`, `-h` | Usage |

## Installation — manual

If you prefer to apply the package by hand:

```bash
tar -xzf serverix-obsidian-v1.0.0.tar.gz
cd serverix-obsidian

# 1. Back up the files listed in the manifest.
tar -czf ~/panel-backup-$(date +%F).tar.gz -C /var/www/pterodactyl \
    $(grep -vE '^\s*(#|$)' scripts/theme-manifest.txt)

# 2. Unpack the theme.
tar -xzf payload.tar.gz -C /var/www/pterodactyl

# 3. Rebuild assets and clear caches.
cd /var/www/pterodactyl
yarn install --frozen-lockfile
yarn build:production
php artisan optimize:clear

# 4. Restore ownership.
chown -R www-data:www-data /var/www/pterodactyl
```

`payload.tar.gz` includes `package.json` and `yarn.lock` because the theme adds one runtime
dependency (`@fortawesome/free-brands-svg-icons`). Run `yarn install` after unpacking, or
the file-type icons will fail to build.

## After installing

1. Load the client area and confirm the sidebar renders.
2. Open `Admin → Theme` and confirm the customizer loads with the current palette.
3. If the page still shows the stock theme, the browser is holding an old bundle — hard
   refresh, then check that `public/assets/manifest.json` lists `main.js` and `admin.js`.

## Theme customizer

`Admin → Theme` writes four settings and applies them to every page render:

| Control | Setting key | Default |
| --- | --- | --- |
| Primary colour | `settings::theme:primary_color` | `#8B5CF6` |
| Accent colour | `settings::theme:accent_color` | `#C026D3` |
| Background darkness | `settings::theme:dark_mode_level` | `35` |
| Logo (upload or URL) | `settings::theme:logo_url` | *(empty)* |
| Logo height | `settings::theme:logo_height` | `36px` |
| Max logo width | `settings::theme:logo_max_width` | `180px` |
| Terminal prompt | `settings::theme:terminal_prompt` | `serverix@cloud~` |

Both colours are expanded server side into full 50–900 ramps and rendered into the document
head as CSS custom properties before any asset loads, so there is no flash of the previous
palette on navigation. Presets are provided for Violet Obsidian, Deep Blue, Cyberpunk Cyan,
Emerald Dark and Crimson.

The same values are available over HTTP for scripted deployments:

```bash
curl -b cookies.txt https://panel.example.com/api/admin/theme
```

Logo uploads go to `POST /api/admin/theme/logo` as multipart form data (field `logo`,
PNG/JPG/JPEG/SVG/WEBP/GIF/ICO, 2 MB limit). Files are written to
`public/assets/branding/` with a timestamped name and the previous upload is deleted.
That directory sits outside the theme manifest, so uploaded logos survive theme updates
and panel upgrades.

`GET`, `POST` and `DELETE` are supported. All three require an authenticated root admin
session; `DELETE` clears the stored overrides and returns to the defaults.

## Light and dark mode

The header carries a sun/moon toggle. The choice is stored per browser under
`serverix_theme_mode` and falls back to the operating system preference on first visit. A
small inline script in the page head applies the stored mode before assets load, so light
mode does not flash dark on the way in.

Light mode keeps the configured primary and accent colours and swaps the surface ramp for a
slate canvas with white frosted panels. The server console and the file editor stay dark in
both modes, which is deliberate — terminals and code views read better that way.

## Rollback

```bash
sudo ./install.sh --panel /var/www/pterodactyl --rollback
```

This restores the newest archive in `storage/theme-backups/`, rebuilds assets and clears the
caches. Backups are plain tarballs — you can also extract one by hand:

```bash
tar -xzf /var/www/pterodactyl/storage/theme-backups/pre-theme-<timestamp>.tar.gz \
    -C /var/www/pterodactyl
```

## Updating

Run the installer again with the newer package. It takes a fresh backup before writing, so
each install remains individually reversible. Custom edits you made inside the theme files
are overwritten — keep them in version control.

After upgrading Pterodactyl itself (`git pull`, `composer install`), the panel's own files
come back and the theme needs re-applying:

```bash
sudo ./install.sh --panel /var/www/pterodactyl --update
```

That re-applies the manifest files, rebuilds assets and clears caches. It does not touch
`.env`, `storage/`, or the database, so your theme colours and panel settings survive. If
the theme is missing after an upgrade but before you re-apply it, the panel still boots —
the view composer falls back to an unthemed render rather than erroring.

## Troubleshooting

**Admin theme page renders with a light gutter on the right.** The stylesheet for the theme
editor did not load. Confirm `admin.js` is present in `public/assets/manifest.json` and
rebuild with `yarn build:production`.

**Colours do not change after saving.** `php artisan optimize:clear` clears the compiled
view cache that carries the injected `:root` block.

**`yarn install --frozen-lockfile` fails.** The panel's `yarn.lock` was modified before
install. Restore it from the backup archive, or run `yarn install` without the flag.

**Assets build but the panel is unstyled.** Check ownership — the web server user must be
able to read `public/assets`.

## Support and licensing

Licensed per production panel under the terms in `LICENSE`. Support requests should include
your panel version, PHP version, and the output of `php artisan --version`.

Built on Pterodactyl Panel, which is distributed under the MIT License by its authors.
