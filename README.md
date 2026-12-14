# Serverix Obsidian Lite (Free Edition)

> **Looking for the full v2.0 release?**
>
> Get [**Serverix Cloud Obsidian Theme (Pro v2.0)**](https://builtbybit.com/resources/serverix-cloud-obsidian-theme.123987/) on BuiltByBit.
>
> Pro v2.0 includes **Live Theme Studio**, **20 ready-made themes**, **6 console styles**, **5 dashboard views**, **VS Code file editor**, **Popup Builder**, and a **zero Node.js / Yarn update-proof installer** (`theme-manager.sh`).

A dark and light interface theme for Pterodactyl Panel v1. It replaces the client area with a collapsible sidebar layout, glass surfaces, and a redesigned console and file manager. It also adds an admin-side colour customizer that stores settings in the panel's existing database.

**Lite Release (v1.0.0)** — Built and tested against Pterodactyl Panel 1.13.x (Laravel 12, PHP 8.2–8.3).

---

## Table of Contents

- [Lite vs. Pro v2.0](#lite-vs-pro-v20)
- [Requirements](#requirements)
- [What the Theme Changes](#what-the-theme-changes)
- [Installation — Automated](#installation--automated)
- [Installation — Manual](#installation--manual)
- [After Installing](#after-installing)
- [Theme Customizer](#theme-customizer)
- [Light and Dark Mode](#light-and-dark-mode)
- [Rollback](#rollback)
- [Updating](#updating)
- [Troubleshooting](#troubleshooting)
- [Support and Licensing](#support-and-licensing)

---

## Lite vs. Pro v2.0

| Feature | Obsidian Lite (Free) | Obsidian Pro v2.0 |
|:---|:---:|:---:|
| Dark & Light Mode + Collapsible Sidebar | Included | Included |
| Admin Colour Customizer & Logo Upload | Included | Included |
| Live Theme Studio (20 Presets, 11 Backgrounds, 5 Layouts) | — | Included |
| Real-Time Dashboard (5 View Modes & Smart Polling) | — | Included |
| 6 Console Styles & 5 Resources Panel Styles | — | Included |
| VS Code-Style File Editor & Popup Builder | — | Included |
| Asset Build on Server | Requires Node.js 22+ & Yarn | Prebuilt (No Node.js / Yarn needed) |
| Installer & Update Workflow | `install.sh` + backup/rollback | `theme-manager.sh` + branding vault |

> **Support Note:** This free Lite edition is provided as-is without dedicated support. For commercial updates, low-RAM VPS compatibility without Node.js/Yarn, and priority support, visit [**Serverix Cloud Obsidian Theme on BuiltByBit**](https://builtbybit.com/resources/serverix-cloud-obsidian-theme.123987/).

---

## Requirements

| Component | Version |
|:---|:---|
| Pterodactyl Panel | 1.13.x |
| PHP | 8.2 or 8.3 |
| Node.js | 22 or newer |
| Yarn | 1.22 (Classic) |
| Web server user | `www-data` by default, configurable |

No database migrations are required. Theme settings reuse the panel's `settings` table through `SettingsRepositoryInterface`.

---

## What the Theme Changes

- **Client Area** — Sidebar navigation (server sub-navigation moves into the sidebar), top header with icon actions, dashboard, server console, file manager, and shared form, modal, dropdown, and card components.
- **Admin Area** — Adds `Admin → Theme` (`/admin/theme`) and the `/api/admin/theme` endpoints. The rest of the admin panel remains untouched.
- **Build System** — Adds a second webpack entry (`admin`) for the theme editor and CSS variable-based colours in `tailwind.config.js`.

The complete file list is available in `scripts/theme-manifest.txt` inside the package.

**Files not included in the manifest are never modified.**

---

## Installation — Automated

### 1. Extract the package

```bash
tar -xzf serverix-obsidian-v1.0.0.tar.gz
cd serverix-obsidian
```

### 2. Run the installer

```bash
sudo ./install.sh --panel /var/www/pterodactyl
```

### What the installer does

1. Verifies that the target directory contains a valid Pterodactyl installation.
2. Archives every file it is about to replace into `storage/theme-backups/`.
3. Extracts `payload.tar.gz` over the panel directory.
4. Restores file ownership (`www-data:www-data` by default).
5. Runs `yarn install --frozen-lockfile`.
6. Runs `yarn build:production`.
7. Executes `php artisan optimize:clear`.
8. Restarts the queue worker.

> **Note:** Expect the asset build to take approximately 1–3 minutes.

### Installer Flags

| Flag | Purpose |
|:---|:---|
| `--panel <path>` | Panel root. Default: `/var/www/pterodactyl` |
| `--owner <user:group>` | Ownership applied after installation. Default: `www-data:www-data` |
| `--update` | Re-apply the theme after a panel upgrade (implies `--yes`) |
| `--yes`, `-y` | Skip the confirmation prompt |
| `--no-build` | Skip Yarn installation and asset compilation |
| `--rollback` | Restore the most recent backup and rebuild assets |
| `--help`, `-h` | Display usage information |

---

## Installation — Manual

If you prefer to install the package manually, follow these steps.

### 1. Extract the package

```bash
tar -xzf serverix-obsidian-v1.0.0.tar.gz
cd serverix-obsidian
```

### 2. Back up the files listed in the manifest

```bash
tar -czf ~/panel-backup-$(date +%F).tar.gz \
    -C /var/www/pterodactyl \
    $(grep -vE '^\s*(#|$)' scripts/theme-manifest.txt)
```

### 3. Extract the theme

```bash
tar -xzf payload.tar.gz -C /var/www/pterodactyl
```

### 4. Rebuild assets and clear caches

```bash
cd /var/www/pterodactyl

yarn install --frozen-lockfile
yarn build:production

php artisan optimize:clear
```

### 5. Restore ownership

```bash
chown -R www-data:www-data /var/www/pterodactyl
```

> **Important:** `payload.tar.gz` includes `package.json` and `yarn.lock` because the theme adds one runtime dependency: `@fortawesome/free-brands-svg-icons`.
>
> Run `yarn install` after extracting the package. Otherwise, the file-type icons may fail to build.

---

## After Installing

After installation, verify that everything works correctly:

1. Open the client area and confirm that the sidebar renders correctly.
2. Navigate to **Admin → Theme** and confirm that the customizer loads with the current palette.
3. If the page still displays the default theme, perform a hard refresh in your browser.
4. Check that `public/assets/manifest.json` contains both `main.js` and `admin.js`.

---

## Theme Customizer

The theme adds a dedicated customizer under:

**Admin → Theme**

Settings are stored in the panel's existing database and applied to every page render.

### Available Settings

| Control | Setting Key | Default |
|:---|:---|:---|
| Primary Colour | `settings::theme:primary_color` | `#8B5CF6` |
| Accent Colour | `settings::theme:accent_color` | `#C026D3` |
| Background Darkness | `settings::theme:dark_mode_level` | `35` |
| Logo (Upload or URL) | `settings::theme:logo_url` | Empty |
| Logo Height | `settings::theme:logo_height` | `36px` |
| Maximum Logo Width | `settings::theme:logo_max_width` | `180px` |
| Terminal Prompt | `settings::theme:terminal_prompt` | `serverix@cloud~` |

### Colour Presets

The customizer includes five predefined colour presets:

- Violet Obsidian
- Deep Blue
- Cyberpunk Cyan
- Emerald Dark
- Crimson

Both primary and accent colours are expanded server-side into complete 50–900 colour ramps.

These colours are rendered into the document head as CSS custom properties before assets load, preventing the previous palette from flashing during navigation.

### API Access

The same settings are available through HTTP for scripted deployments.

**Get current theme settings:**

```bash
curl -b cookies.txt \
  https://panel.example.com/api/admin/theme
```

### Logo Upload

Logo uploads are handled through:

```http
POST /api/admin/theme/logo
```

The endpoint accepts multipart form data.

| Parameter | Details |
|:---|:---|
| Field | `logo` |
| Formats | PNG, JPG, JPEG, SVG, WEBP, GIF, ICO |
| Maximum Size | 2 MB |

Uploaded files are stored in:

```text
public/assets/branding/
```

Each upload receives a timestamped filename, and the previous uploaded logo is deleted.

The branding directory is outside the theme manifest, so uploaded logos survive theme updates and Pterodactyl panel upgrades.

### API Permissions

The theme API supports:

- `GET` — Retrieve current theme settings.
- `POST` — Update theme settings.
- `DELETE` — Clear stored theme overrides and restore defaults.

All three methods require an authenticated root admin session.

---

## Light and Dark Mode

The theme includes a sun/moon toggle in the header.

### How It Works

- The selected mode is stored in the browser using `serverix_theme_mode`.
- On the first visit, the theme falls back to the operating system preference.
- An inline script in the page head applies the stored mode before assets load.
- Light mode retains the configured primary and accent colours.

### Light Mode Design

Light mode replaces the dark surface palette with:

- A slate-coloured canvas.
- White frosted-glass panels.
- The configured primary and accent colours.

The server console and file editor intentionally remain dark in both modes for better readability.

---

## Rollback

If you encounter issues after installation, you can restore the previous panel files using the installer.

```bash
sudo ./install.sh --panel /var/www/pterodactyl --rollback
```

The rollback process:

1. Restores the newest archive from `storage/theme-backups/`.
2. Rebuilds the assets.
3. Clears the application caches.

### Manual Rollback

Backups are stored as standard TAR archives.

You can also restore a backup manually:

```bash
tar -xzf /var/www/pterodactyl/storage/theme-backups/pre-theme-<timestamp>.tar.gz \
    -C /var/www/pterodactyl
```

---

## Updating

To update the theme, simply run the installer again with the newer package.

The installer automatically creates a fresh backup before modifying any files, keeping each installation individually reversible.

> **Warning:** Custom edits made directly inside theme files will be overwritten. Keep your modifications in version control.

### After Updating Pterodactyl

When upgrading Pterodactyl itself (for example, using `git pull` and `composer install`), the panel's original files are restored.

You must re-apply the theme:

```bash
sudo ./install.sh --panel /var/www/pterodactyl --update
```

This command:

- Re-applies the theme manifest files.
- Rebuilds frontend assets.
- Clears application caches.

It does not modify:

- `.env`
- `storage/`
- Database contents

Your theme colours and panel settings therefore remain intact.

If the theme is missing after a panel upgrade but before re-installation, the panel will continue to boot. The view composer falls back to an unthemed render rather than producing an error.

---

## Troubleshooting

### Admin Theme Page Shows a Light Gutter on the Right

The theme editor stylesheet may not have loaded correctly.

Check that `admin.js` is present in:

```text
public/assets/manifest.json
```

Then rebuild the assets:

```bash
yarn build:production
```

### Colours Do Not Change After Saving

Clear the compiled view cache:

```bash
php artisan optimize:clear
```

The compiled view cache may contain the previously injected `:root` CSS block.

### `yarn install --frozen-lockfile` Fails

The panel's `yarn.lock` may have been modified before installation.

Restore it from your backup archive or run:

```bash
yarn install
```

### Assets Build, but the Panel Is Unstyled

Check file ownership and permissions.

The web server user must have permission to read the generated files inside:

```text
public/assets/
```

For the default configuration:

```bash
chown -R www-data:www-data /var/www/pterodactyl
```

---

## Support and Licensing

Obsidian Lite is licensed per production panel under the terms specified in `LICENSE`.

When submitting a support request, include:

- Pterodactyl Panel version.
- PHP version.
- Output of `php artisan --version`.

**Important:** The free Lite edition is provided as-is without dedicated support.

For the complete commercial version with additional features, updates, and priority support, visit:

[**Serverix Cloud Obsidian Theme — Pro v2.0 on BuiltByBit**](https://builtbybit.com/resources/serverix-cloud-obsidian-theme.123987/)

---

## Credits

Built on [Pterodactyl Panel](https://pterodactyl.io/), which is distributed under the MIT License by its respective authors.

**Serverix Cloud — Obsidian Lite v1.0.0**
