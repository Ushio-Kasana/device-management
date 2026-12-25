#!/bin/sh
# Copy Device Management files from this checkout to an OpenWrt router over SSH.
# Usage: sh scripts/deploy.sh root@ROUTER_IP
#    or: ROUTER=root@ROUTER_IP sh scripts/deploy.sh
# Copies files only. The app applies its rules when you change a group or a
# link, or when the router boots.

set -e

ROUTER="${1:-${ROUTER:-}}"
if [ -z "$ROUTER" ]; then
	echo "Usage: sh scripts/deploy.sh root@ROUTER_IP"
	echo "   or: ROUTER=root@ROUTER_IP sh scripts/deploy.sh"
	exit 1
fi

BUILD="2026-12-26.8"
BASE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$BASE/luci-app-devmgmt/root"

# Ask for the password only once.
SSH_OPTS="-o ControlMaster=auto -o ControlPath=/tmp/devmgmt-ssh-%r@%h:%p -o ControlPersist=60"

echo "Deploying Device Management (build $BUILD) to $ROUTER ..."

# OpenWrt has no sftp-server, so scp fails. Use tar over ssh instead.
# shellcheck disable=SC2086
COPYFILE_DISABLE=1 tar -C "$SRC" -cf - www usr etc/init.d/devmgmt | ssh $SSH_OPTS "$ROUTER" 'tar -xf - -C /'

# Keep the existing app config if the router already has one.
# shellcheck disable=SC2086
if ! ssh $SSH_OPTS "$ROUTER" '[ -f /etc/config/devmgmt ]'; then
	# shellcheck disable=SC2086
	ssh $SSH_OPTS "$ROUTER" 'cat > /etc/config/devmgmt' < "$SRC/etc/config/devmgmt"
fi

# The 'conntrack' tool lets the app cut open connections when a rule changes.
# Install it once if the router does not have it yet.
# shellcheck disable=SC2086
ssh $SSH_OPTS "$ROUTER" 'if command -v conntrack >/dev/null 2>&1 || [ -x /usr/sbin/conntrack ]; then echo "conntrack tool: installed."; elif command -v apk >/dev/null 2>&1; then echo "Installing conntrack tool ..."; if apk -U add conntrack >/dev/null 2>&1; then echo "conntrack tool: installed."; else echo "WARNING: could not install conntrack. Run on the router: apk -U add conntrack"; fi; else echo "Installing conntrack tool ..."; opkg update >/dev/null 2>&1; if opkg install conntrack >/dev/null 2>&1; then echo "conntrack tool: installed."; else echo "WARNING: could not install conntrack. Run on the router: opkg install conntrack"; fi; fi'

# shellcheck disable=SC2086
ssh $SSH_OPTS "$ROUTER" "chmod +x /usr/libexec/devmgmt /etc/init.d/devmgmt; /etc/init.d/devmgmt enable 2>/dev/null; rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/*; /etc/init.d/rpcd restart; if grep -q '$BUILD' /usr/libexec/devmgmt && grep -q '$BUILD' /www/luci-static/resources/view/devmgmt/overview.js; then echo \"Router files updated (build $BUILD).\"; else echo \"ERROR: router files are not the new build.\"; exit 1; fi; echo \"Device Management deployed. Log out, log in again, then hard-refresh the page.\""

# shellcheck disable=SC2086
ssh $SSH_OPTS -O exit "$ROUTER" 2>/dev/null || true
