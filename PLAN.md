# Device Management — plan (v0.1)

A LuCI app for OpenWrt 25.12.x (`apk` based), sibling of VPN Hub. It puts every
device on the network into a group and controls what each group can reach.

No new router or access point is needed: all Wi-Fi names stay on the TP-Link
bridge and OpenWrt (the Pi) does the enforcement.

## How it works (overlay)

The TP-Link is a bridge, so device-to-device traffic never reaches the Pi.
To make the Pi the path for all IPv4 traffic, the app:

1. Adds DHCP option `1,255.255.255.255` to `dhcp.lan` (dnsmasq), so every
   DHCP client gets a /32 netmask. Every device then sends all IPv4 traffic
   (also to other local devices) to the Pi (default gateway).
2. Writes one nftables table `inet devmgmt` that filters forwarded and input
   traffic on the LAN device by group and by link.
3. Disables ICMP redirects on the LAN device.

Devices keep their old /24 setting until they reconnect or renew their lease.

## Policy

| Group | For | Internet | Router admin UI | Other devices | Router services |
|---|---|---|---|---|---|
| Untrusted (default) | new/unsorted devices, guests, IoT | yes | yes (80/443) | none at first; only links | DNS + DHCP (+ ping) only |
| Trusted | family / friends | yes | yes | devices of the same group + links | DNS + DHCP (+ ping) only |
| Admin | the admin's devices | yes | yes | every device | all |

- Default = Untrusted: devices without a group setting, and unknown devices,
  get the restricted policy.
- Groups can be added and edited. Built-in groups can be renamed, re-described
  and their peers setting changed; they cannot be deleted. Full groups (Admin)
  always have full access.
- A link allows one group to reach one device (MAC/IP) in any group. Presets
  (table in `preset_rules`) or custom ports:
  - `all`: every port and protocol
  - `cast`: TCP 8008-8009, UDP 32768-60999
  - `airplay`: TCP 5000,7000,7001,7100,49152-65535, UDP 6002,7010,7011,49152-65535
  - `printer`: TCP 515,631,9100, UDP 631
  - `smb`: TCP 139,445, UDP 137-138
  - `ssh`: TCP 22
  - `remote`: TCP 3389,5900-5901, UDP 3389
  - `custom`: TCP / UDP / both + port list (e.g. 80,443,8000-8010)
- `status` returns `presets` (id, name, desc, rules) so the page lists them.
- HTTP/HTTPS to the router (admin UI) stays open for every group.
- Admin devices can reach every device, including devices in Untrusted.
- Policy changes apply to open connections at once: `device-set`,
  `link-set` and `link-delete` flush the conntrack flows of the target device;
  group edits and overlay on flush all LAN-to-LAN flows. Needs the `conntrack`
  tool (`/usr/sbin/conntrack`, package `conntrack`); `status` reports
  `conntrack: 0|1`. Without the tool no flush happens.
- `device-kick <mac>`: flush all flows of the device, then make dnsmasq forget
  its lease (stop dnsmasq, drop the lease line from /tmp/dhcp.leases, start
  dnsmasq) and re-apply. The router cannot force a client to renew (DHCP has
  no kick); the client gets a new lease on reconnect or renewal.

## How a device moves

Devices are identified by MAC. Moving a device to another group is only a
setting in the page (`device-set`); the device stays on the same Wi-Fi and
does not reconnect. Removing the setting puts it back in Untrusted.

## Limits (by design of a flat Wi-Fi network)

- IPv4 from devices that use the Pi's DHCP is enforced. Devices with a manual
  IP setting outside the LAN subnet, MAC spoofing, IPv6 link-local and
  multicast discovery (mDNS/SSDP) still go directly through the TP-Link.
- The app is a home policy tool, not a hard security boundary against a
  skilled attacker. Real VLANs with a VLAN-capable access point stay the
  clean way if that is needed later.
- Device-to-device traffic goes through the Pi and Wi-Fi twice; throughput
  is lower than direct traffic.

## UI (one LuCI page, build 2026-12-26.5)

- `load()` resolves at once and `render()` paints a short loading line. The
  page then asks the backend for `status` (25 s timeout). On error, bad JSON or
  no answer it shows the reason and a Try again button. Backend `apply_all`
  runs dnsmasq reload with stdin closed.
- No tabs, no drag and drop, no SVG lines. One page in three numbered steps.
- Step 1: rows with online dot, name, IP, group menu and "Disconnect"
  (the old Kick). MAC is in the tooltip only.
- Step 2: card per group (badges, device count, a plain sentence) and a
  New group button. Click a card to edit name, description and same-group
  access; custom groups can be deleted there.
- Step 3: a plain-question form (Who gets the access? What can they use?
  What type of connection? Which ports? Both ways?) then rules listed under
  a heading per group (the group where traffic starts). Each row: From -> To,
  service chip, "Both ways" badge, Remove. Old links and grants from earlier
  builds still show in the list and can be removed there.
- Top bar: "Device rules are ON/OFF" pill, Turn on/off, Refresh. Help block
  with limits. Footer build label.

## Scan, connections and quick allow (build 2026-12-26.7)

- Step 4 has a Scan network button (`scan` command). The backend pings each
  address in the /24 of the router address (inside the LAN subnet, batches of
  48 pings with 1 s wait) so the ARP table fills, then tests common TCP ports
  on this router and on each online device (max 24), one host at a time with
  all ports in parallel. Port test uses `nc -w 1` (or `busybox nc`). The scan
  takes about 5 to 30 s. Result is saved in `/tmp/devmgmt.scan`; `status`
  includes it as `scan` plus `scan_age` (seconds since the scan).
- Port list: 21, 22, 23, 25, 53, 80, 110, 139, 143, 443, 445, 515, 548, 554,
  587, 631, 993, 995, 1194, 1883, 1935, 2049, 3389, 3478, 5000, 5060, 5222,
  5900, 5901, 7000, 7681, 8000, 8008, 8009, 8080, 8081, 8088, 8123, 8443,
  8883, 9100, 32400. Each port has a plain service name. Some ports map to an
  access preset (ssh,
  smb, printer, remote, airplay, cast): Allow on a device then uses
  `link-set` with that preset. Other ports use `rule-set` group -> device
  with TCP and that port. Router services always use `rule-set` group ->
  router IP with TCP and that port. Ports 53, 80, 443 on the router are not
  listed (already open for every group).
- `status` also returns `flows`: live IPv4 TCP/UDP connections from
  `/proc/net/nf_conntrack` (or `conntrack -L` if the file is missing).
  Direction `out`: a LAN device to the internet. Direction `in`: the internet
  to a LAN device. Direction `local`: LAN device to LAN device, LAN device to
  this router, or multicast/broadcast discovery. Router-originated flows and
  DNS, DHCP and router admin (80, 443) flows to the router are hidden. Each
  row has `proto`, `dir`, `sip`, `sport`, `dip`, `dport`, `state`, `name`
  (traffic type from protocol + target port: HTTPS, QUIC, DNS, Cast, etc.)
  and `n` (count). Flows are grouped by protocol, direction, source, source
  port, target and target port, max 150 rows.
- Step 4 lists the router services, then the devices under their group with
  their open ports and an "Allow from [group] to use [service] [Allow]"
  control. Below that, live traffic is listed with group colour and name,
  source, target, direction chip (Outgoing, Incoming, Local), protocol and
  both ports (`from -> to`), traffic-type chip, count, state badge when it is
  not ESTABLISHED, and an Allow button for local flows when the source group
  has no rule that would cover the flow (not full access; not same-group
  with peers on; not an always-open router port). Allow on a flow adds a rule
  with the flow's protocol and target port. Internet flows never show Allow.
  Filter menus above the list (direction, device, traffic type, protocol)
  filter on the client side; they stay set across Refresh and Scan until
  Clear filters is clicked. The heading shows "Showing X of Y connections".
- The scan does not change policy and does not flush conntrack. Only Allow
  adds a rule (through `link-set` or `rule-set`).

## Backend (`/usr/libexec/devmgmt`, sh, JSON)

- `status` — groups (with `links`, `incoming` and `grants` counts), devices
  (DHCP leases + ARP, with `online` and `lease` flags), links, grants,
  `router_ip`, overlay state, `conntrack` (tool present), `presets`.
  Re-applies when the nft table or the DHCP option is missing, or when the
  MAC-to-IP map changed since the last apply. `overlay_on` is 1 only when the
  option is in UCI and the last apply succeeded (`/tmp/devmgmt.applied`).
  Status never flushes conntrack.
- `apply` — writes nft table, sets/clears the DHCP option, sysctls.
- `overlay-set <0|1>` — master switch; off removes the DHCP option and table.
- `group-add <name> <desc> <peers>` → new id `grpN`.
- `group-update <id> <name> <desc> <peers>` (also for default groups),
  `group-delete <id>` (custom groups only).
- `device-set <mac> <group>` (default group deletes the override).
- `device-kick <mac>` → `{ok, ip, lease_removed, conntrack}`.
- `link-set <group> <mac> <preset> [proto] [ports]`,
  `link-delete <group> <mac>`.
- `grant-set <group> <ip> <preset> [proto] [ports]` — shared access for every
  device in the group to one IPv4 address on the LAN (the router or a local
  device). One rule per group + address; setting it again replaces it.
  `grant-delete <group> <ip>`. A grant to the router IP is written in the
  input chain (`ip saddr @g_X ip daddr <router> <proto> dport { ... } return`),
  any other target in the forward chain. Changing a grant flushes conntrack
  entries of the target IP. `group-delete` removes the group's grants.
- `scan` — find devices, their common TCP services and the router's own
  services; saves `/tmp/devmgmt.scan` and returns `{ok, ts, dur, tool,
  router_ip, router:[{port,name,preset}], hosts:[{mac, ip, host, group,
  online, ports:[...]}]}`. `status` returns `flows` with fields `proto, dir,
  sip, sport, dip, dport, state, name, n` (see above). `tool` is 0 when the router has no nc program.
  `dur` is the scan time in seconds. Uses the same `build_devices` step, so
  new ARP entries appear as devices with no lease.
- `rule-set <group|mac> <value> <group|mac|ip> <value> <tcp|udp|both>
  <all|ports> <0|1>` — generic access rule from one group or device to a
  group, device or LAN address. Stored as UCI `rule` sections (`rN`) with
  `sgroup`/`smac`, `dgroup`/`dmac`/`dip`, `proto`, `ports`, `both`. An
  identical rule updates the same section. `both=1` emits the reverse
  direction too (not for a rule that points at this router). Destinations on
  this router go to the input chain, all others to the forward chain. A rule
  change flushes LAN conntrack flows. `rule-delete <id>`. `group-delete`
  removes rules that start or end at the deleted group. `status` returns a
  `rules` array.

Files: UCI `/etc/config/devmgmt`; `/tmp/devmgmt.nft`, `/tmp/devmgmt.rules` (last
applied rule text), `/tmp/devmgmt.devices`, `/tmp/devmgmt.applied`.

Rules text changed (`RULES_CHANGED`) is set by `apply_all` when the generated
nft file differs from `/tmp/devmgmt.rules`; commands use it to decide whether
to flush conntrack.

## Files

- `luci-app-devmgmt/root/usr/libexec/devmgmt`
- `luci-app-devmgmt/root/www/luci-static/resources/view/devmgmt/overview.js`
- `luci-app-devmgmt/root/etc/config/devmgmt`, `etc/init.d/devmgmt`
- ACL + menu JSON
- `scripts/deploy.sh`
- No GitHub repo or install.sh yet.
