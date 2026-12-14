#!/usr/bin/env bash

set -euo pipefail

VERSION="1.0.0"
SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MANIFEST="${SOURCE_DIR}/scripts/theme-manifest.txt"
PAYLOAD="${SOURCE_DIR}/payload.tar.gz"

PANEL_DIR="${PANEL_DIR:-/var/www/pterodactyl}"
OWNER="www-data:www-data"
assume_yes=0
run_build=1
rollback=0
update=0

log() { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

usage() {
    cat <<EOF
Serverix Cloud Obsidian theme ${VERSION}

Usage: ./install.sh [options]

  --panel <path>        Panel root directory (default: ${PANEL_DIR})
  --owner <user:group>  Ownership applied after install (default: ${OWNER})
  --update              Re-apply the theme after a panel upgrade (implies --yes)
  --yes, -y             Do not prompt for confirmation
  --no-build            Skip yarn install and the production asset build
  --rollback            Restore the most recent backup and rebuild
  --help, -h            Show this message
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        --panel) PANEL_DIR="${2:-}"; shift 2 ;;
        --owner) OWNER="${2:-}"; shift 2 ;;
        --update) update=1; assume_yes=1; shift ;;
        --yes|-y) assume_yes=1; shift ;;
        --no-build) run_build=0; shift ;;
        --rollback) rollback=1; shift ;;
        --help|-h) usage; exit 0 ;;
        *) die "unknown option: $1 (try --help)" ;;
    esac
done

[ -n "${PANEL_DIR}" ] || die "a panel directory is required"
PANEL_DIR="${PANEL_DIR%/}"
BACKUP_DIR="${PANEL_DIR}/storage/theme-backups"

confirm() {
    [ "${assume_yes}" -eq 1 ] && return 0
    printf '%s [y/N]: ' "$1"
    read -r reply < /dev/tty
    [[ "${reply}" =~ ^[yY] ]]
}

manifest_paths() {
    grep -vE '^\s*(#|$)' "${MANIFEST}"
}

verify_panel() {
    [ -f "${PANEL_DIR}/artisan" ] || die "no artisan file in ${PANEL_DIR}"
    grep -q pterodactyl "${PANEL_DIR}/composer.json" 2>/dev/null || die "${PANEL_DIR} is not a Pterodactyl panel"
    command -v php >/dev/null 2>&1 || die "php is not on PATH"
    [ -f "${MANIFEST}" ] || die "manifest missing at ${MANIFEST}"
}

create_backup() {
    local archive existing=()

    while IFS= read -r path; do
        [ -e "${PANEL_DIR}/${path}" ] && existing+=("${path}")
    done < <(manifest_paths)

    if [ ${#existing[@]} -eq 0 ]; then
        log "No existing theme files to back up."
        return
    fi

    mkdir -p "${BACKUP_DIR}"
    archive="${BACKUP_DIR}/pre-theme-$(date +%Y%m%d%H%M%S).tar.gz"
    tar -czf "${archive}" -C "${PANEL_DIR}" "${existing[@]}"
    log "Backup written to ${archive}"
}

install_payload() {
    while IFS= read -r path; do
        rm -rf "${PANEL_DIR:?}/${path}"
    done < <(manifest_paths)

    if [ -f "${PAYLOAD}" ]; then
        tar -xzf "${PAYLOAD}" -C "${PANEL_DIR}"
        return
    fi

    while IFS= read -r path; do
        [ -e "${SOURCE_DIR}/${path}" ] || die "missing from the package: ${path}"
        mkdir -p "${PANEL_DIR}/$(dirname "${path}")"
        cp -a "${SOURCE_DIR}/${path}" "${PANEL_DIR}/${path}"
    done < <(manifest_paths)
}

apply_ownership() {
    [ -n "${OWNER}" ] || return 0

    if [ "$(id -u)" -ne 0 ]; then
        warn "not running as root, leaving ownership unchanged"
        return 0
    fi

    id -u "${OWNER%%:*}" >/dev/null 2>&1 || { warn "user ${OWNER%%:*} does not exist"; return 0; }

    chown -R "${OWNER}" "${PANEL_DIR}"
}

rebuild_assets() {
    if [ "${run_build}" -eq 1 ]; then
        command -v yarn >/dev/null 2>&1 || die "yarn is required to build assets (or pass --no-build)"
        log "Compiling assets..."
        (cd "${PANEL_DIR}" && yarn install --frozen-lockfile && yarn build:production)
    else
        warn "asset build skipped, run 'yarn build:production' before the theme renders"
    fi

    log "Clearing caches..."
    (cd "${PANEL_DIR}" && php artisan optimize:clear)
    (cd "${PANEL_DIR}" && php artisan queue:restart >/dev/null 2>&1 || true)
}

restore_backup() {
    local archive
    archive="$(ls -1t "${BACKUP_DIR}"/pre-theme-*.tar.gz 2>/dev/null | head -n 1 || true)"
    [ -n "${archive}" ] || die "no backups found in ${BACKUP_DIR}"

    confirm "Restore ${archive}?" || die "aborted"

    while IFS= read -r path; do
        rm -rf "${PANEL_DIR:?}/${path}"
    done < <(manifest_paths)

    tar -xzf "${archive}" -C "${PANEL_DIR}"

    while IFS= read -r path; do
        [ -e "${PANEL_DIR}/${path}" ] && continue
        rmdir -p "${PANEL_DIR}/$(dirname "${path}")" 2>/dev/null || true
    done < <(manifest_paths)

    apply_ownership
    rebuild_assets
    log "Rollback complete."
}

verify_panel

if [ "${rollback}" -eq 1 ]; then
    restore_backup
    exit 0
fi

if [ "${update}" -eq 0 ]; then
    confirm "Install the Serverix Cloud Obsidian theme ${VERSION} into ${PANEL_DIR}?" || die "aborted"
fi

log "Backing up panel files..."
create_backup
log "Installing theme files..."
install_payload
apply_ownership
rebuild_assets
log "Done. Theme settings live under Admin > Theme."
