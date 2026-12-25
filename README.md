# Device Management

A LuCI app for OpenWrt 25.12.x. It puts every device on the network into a
group and controls what each group can reach.

- Three default groups: **Untrusted** (default), **Trusted**, **Admin**.
  Add your own groups. The page is one scroll with three numbered steps.
- **Step 1, put each device in a group:** pick a group in the menu next to
  a device to move it. Each device row has **Disconnect** (the old Kick).
- **Step 2, what each group can do:** click a group to change its name,
  description and same-group access.
- **Step 3, let a group or device use something else:** one port-forwarding
  style form with plain questions. 1 Who gets the access? (a whole group or
  one device) 2 What can they use? (this router, a device, a group, or an
  address) 3 What type of connection? (TCP / UDP / TCP and UDP) 4 Which
  ports? (one port, a list, or all ports) 5 Both ways? Rules are listed
  under the group where their traffic starts. Example: Untrusted, This
  router, TCP, port 8088 (the VPN switcher page).
- **Step 4, scan the network:** click **Scan network**. The router pings the
  home network, checks common TCP ports on each online device and on this
  router, and lists live traffic grouped by network group. Each connection
  row shows the direction (Outgoing, Incoming or Local), the devices or
  Internet at each end, both ports (from -> to), the protocol and the likely
  type of traffic (for example "Secure web (HTTPS)", "Web video (QUIC /
  HTTP/3)", "Cast (Chromecast)" or "DNS lookup"). Each service has an
  **Allow from** menu: pick a group and click **Allow**. The rule is added
  and applied at once. Each live local connection that needs a rule also
  has an **Allow** button. Filter menus above the live list show one
  direction (Outgoing, Incoming or Local), one device, one traffic type or
  TCP/UDP only. **Clear filters** shows everything again.
- New and unsorted devices start in Untrusted: internet and this admin page
  only. Admin devices can reach everything.
- Each device row has **Disconnect** (old name: Kick): it cuts that device's
  open connections and deletes its DHCP lease.

App name: **Device Management**. Package name: `luci-app-devmgmt`.

## Screenshots

![Device overview, groups and access rule](docs/overview.png)

![Scan results and live traffic with filters](docs/scan-traffic.png)

The screenshots use sample data (test devices and test addresses), made from
the real page.

## How it works

Your Wi-Fi access point is a bridge, so traffic between local devices never
reaches the router. To make the router the path for that traffic:

- The app hands every DHCP client a `/32` subnet mask (DHCP option 1), so
  each device sends all its IPv4 traffic to the router.
- The router then allows or drops forwarded traffic by group and by link
  (nftables table `inet devmgmt`).
- When you move a device or change a link, the router cuts the affected open
  local connections at once, so an old session does not keep access. This
  needs the `conntrack` tool (package `conntrack`); `deploy.sh` installs it
  if the router does not have it.

The scan uses the router's ping to find devices (it fills the ARP table) and
busybox `nc` with a 1 second wait to test TCP ports. It checks 42 common TCP
ports, including mail, file sharing, printers, media, Cast, VPN and remote
desktop ports. It discovers devices in the router's /24 network part, at
most 24 online devices per scan. Listening UDP services are not tested. Live
traffic comes from the router's connection table (IPv4 TCP and UDP): it
shows LAN device traffic to the internet (outgoing), from the internet to a
LAN device (incoming) and local traffic, with both ports and a traffic name
from the port and protocol. The last scan result stays in
`/tmp/devmgmt.scan` until the router reboots or you scan again.

Devices keep their old `/24` setting until they reconnect to Wi-Fi or renew
their lease. **Reconnect your own devices to Wi-Fi after the first apply**,
then refresh the page.

## Limits

This is a policy tool for your home devices. It does not fully isolate a
device that tries to bypass it:

- IPv6 link-local traffic and multicast discovery (mDNS/SSDP) still go
  directly through the access point.
- A device with a manually set IP address, or a spoofed MAC address, is
  not stopped.
- The router cannot force a device to drop its DHCP lease. **Kick** removes
  the lease on the router side; the device gets a new one when it reconnects
  to Wi-Fi or its lease time runs out.
- Admin devices can reach every device, including devices in Untrusted. To
  test a group, test from a device in that group.
- Traffic between local devices now passes through the router and Wi-Fi
  twice, so it is slower than before.
- Discovery only shows IPv4 devices in the router's /24 network part. A
device that does not answer ping can still appear if it has a DHCP lease or
an ARP entry. The port scan tests TCP ports only. Live traffic includes TCP
and UDP; a UDP service shows there only while it is active. Traffic names
come from the port and protocol, not from deep packet inspection, so they
are a likely type, not a guarantee.

For a hard boundary you need real VLANs on the access point.

## Install

Run this in a terminal on your computer: Linux, macOS, or Windows
(PowerShell or Command Prompt, with the built-in OpenSSH Client). Replace the
address with your router's address.

```
ssh root@192.168.1.1 "apk add uclient-fetch && uclient-fetch -q -O - https://raw.githubusercontent.com/Ushio-Kasana/device-management/main/install.sh | sh"
```

The installer:

1. Adds the packages the app needs: `luci-base` and `conntrack` (`firewall4`
   and `nftables` are already part of OpenWrt).
2. Downloads the app files from GitHub.
3. Copies them to the router and keeps your existing settings
   (`/etc/config/devmgmt`).
4. Enables Device Management at boot and restarts `rpcd`.

The router needs an internet connection for this. To update, run the same
command again. Your groups and rules stay.

Then open LuCI -> **Services -> Device Management**. Log out and in again if
you were logged in, then hard-refresh the page (Cmd+Shift+R).

From a checkout of this repo, `sh install.sh` on the router also works, or
copy the files from your computer with `sh scripts/deploy.sh root@ROUTER_IP`.

First run: move your own devices to **Admin** (or **Trusted**) and check that
they get an address ending in `/32` after they reconnect to Wi-Fi. The
**Rules: on/off** switch at the top turns the rules and the DHCP option off
again if something goes wrong.

## Layout

```
luci-app-devmgmt/root/   files that go to the router, same paths
  usr/share/luci/menu.d/luci-app-devmgmt.json   menu entry
  usr/share/rpcd/acl.d/luci-app-devmgmt.json    access control
  www/luci-static/resources/view/devmgmt/overview.js   the page
  usr/libexec/devmgmt    backend (shell, returns JSON)
  etc/config/devmgmt     defaults (UCI)
  etc/init.d/devmgmt     re-applies at boot
install.sh               installer that runs on the router
scripts/deploy.sh        copy files from a checkout to the router
PLAN.md                  design, API and limits
docs/                    screenshots
```

## License

MIT.
