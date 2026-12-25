'use strict';
'require view';
'require fs';
'require ui';

var BACKEND = '/usr/libexec/devmgmt';
var BUILD = '2026-12-26.8';

var PALETTE = [ '#c9554f', '#3f8f4f', '#3b73c4', '#9a5fc7', '#c98a2b', '#2e9aa6', '#8a6d3b', '#b84a8a' ];

var CSS = ''
	+ '.devmgmt { max-width: 860px; font-size: 1.02em }'
	+ '.devmgmt h2 { margin-bottom: .15em }'
	+ '.devmgmt-top { display: flex; flex-wrap: wrap; align-items: center; gap: .5em; margin: .5em 0 .6em }'
	+ '.devmgmt-grow { flex: 1 1 auto }'
	+ '.devmgmt-pill { display: inline-block; padding: .15em .7em; border-radius: 1em; font-size: .9em; font-weight: bold }'
	+ '.devmgmt-pill-on { background: #d8f0d8; color: #1d6b1d }'
	+ '.devmgmt-pill-off { background: #f6d8d8; color: #8a1f1f }'
	+ '.devmgmt-pill-warn { background: #f7ecc9; color: #7a5a00 }'
	+ '.devmgmt-note { min-height: 1.2em; color: #1d6b1d; margin: .2em 0 .4em }'
	+ '.devmgmt-warn { color: #7a5a00; background: #f7ecc9; border-radius: 6px; padding: .35em .6em; margin: .2em 0 .5em }'
	+ '.devmgmt-error { color: #b00; min-height: 1.2em; margin: .4em 0 }'
	+ '.devmgmt-muted { color: #777; font-size: .9em }'
	+ '.devmgmt-step { margin: 1.3em 0 0; padding-top: .9em; border-top: 2px solid #e3e8ef }'
	+ '.devmgmt-stephead { display: flex; align-items: center; gap: .5em; flex-wrap: wrap; margin-bottom: .1em }'
	+ '.devmgmt-num { flex: 0 0 1.8em; height: 1.8em; border-radius: 50%; background: #3b73c4; color: #fff; font-weight: bold; display: inline-flex; align-items: center; justify-content: center; font-size: .92em }'
	+ '.devmgmt-stephead h3 { margin: 0; font-size: 1.12em }'
	+ '.devmgmt-stepdesc { color: #5b6775; font-size: .93em; margin: .1em 0 .6em }'
	+ '.devmgmt-card { border: 1px solid #d9e0e8; border-radius: 8px; padding: .3em .8em; margin-bottom: .6em }'
	+ '.devmgmt-row { display: flex; align-items: center; flex-wrap: wrap; gap: .5em; padding: .5em 0; border-top: 1px solid #eef1f5 }'
	+ '.devmgmt-row:first-child { border-top: none }'
	+ '.devmgmt-dot { width: .55em; height: .55em; border-radius: 50%; display: inline-block; flex: 0 0 auto }'
	+ '.devmgmt-online { background: #2e9d3a }'
	+ '.devmgmt-offline { background: #aaa }'
	+ '.devmgmt-badge { display: inline-block; padding: .02em .5em; border-radius: 1em; font-size: .8em; background: #e6e6f2; color: #333 }'
	+ '.devmgmt-badge-default { background: #f6d8d8; color: #8a1f1f }'
	+ '.devmgmt-badge-full { background: #d6e4f7; color: #17457e }'
	+ '.devmgmt-badge-warn { background: #f7ecc9; color: #7a5a00 }'
	+ '.devmgmt-badge-both { background: #d8f0d8; color: #1d6b1d }'
	+ '.devmgmt-chip { display: inline-block; padding: .05em .55em; border-radius: 1em; background: #e6eef8; color: #1d4f86; font-size: .86em; font-weight: bold }'
	+ '.devmgmt-chip-out { background: #d6e4f7; color: #17457e }'
	+ '.devmgmt-chip-in { background: #f7e0c9; color: #7a4a00 }'
	+ '.devmgmt-chip-local { background: #e6e6f2; color: #333 }'
	+ '.devmgmt-flowfilter { max-width: 14em }'
	+ '.devmgmt-sub { color: #777; font-size: .88em }'
	+ '.devmgmt-move { max-width: 10em }'
	+ '.devmgmt-btn { padding: .25em .7em; font-size: .88em; line-height: 1.5 }'
	+ '.devmgmt-ghead { display: flex; align-items: center; gap: .5em; margin: .9em 0 .3em }'
	+ '.devmgmt-ghead h4 { margin: 0; font-size: 1em }'
	+ '.devmgmt-bar { height: .9em; width: 5px; border-radius: 3px; display: inline-block; flex: 0 0 auto }'
	+ '.devmgmt-edit { cursor: pointer; -webkit-user-select: none; user-select: none }'
	+ '.devmgmt-edit:hover { border-color: #9fb4cc }'
	+ '.devmgmt-section { border: 1px solid #c9d6e6; border-radius: 10px; padding: .8em 1em; margin: .5em 0 1em; background: #fbfcfe }'
	+ '.devmgmt-section h4 { margin: 0 0 .1em; font-size: 1.05em }'
	+ '.devmgmt-q { margin: .7em 0 }'
	+ '.devmgmt-qlabel { display: block; font-weight: bold; color: #2b3a4a; margin-bottom: .25em }'
	+ '.devmgmt-qhint { color: #6b7785; font-size: .86em; margin: .15em 0 0 }'
	+ '.devmgmt-inline { display: inline-flex; align-items: center; gap: .4em; flex-wrap: wrap }'
	+ '.devmgmt-radio { display: inline-flex; align-items: center; gap: .3em; cursor: pointer; margin-right: .6em }'
	+ '.devmgmt-help { margin-top: 1.4em; color: #555; font-size: .9em }'
	+ '.devmgmt-help summary { cursor: pointer; font-weight: bold }'
	+ '.devmgmt-help ul { margin: .4em 0 0 1.2em; padding: 0 }'
	+ '.devmgmt-help li { margin: .2em 0 }';

function getStatus() {
	return new Promise(function(resolve, reject) {
		var done = false;
		var timer = window.setTimeout(function() {
			if (done) return;
			done = true;
			reject(new Error(_('The router did not answer in time. Click Try again.')));
		}, 25000);
		function finish(err, val) {
			if (done) return;
			done = true;
			window.clearTimeout(timer);
			if (err) reject(err);
			else resolve(val);
		}
		fs.exec(BACKEND, [ 'status' ]).then(function(res) {
			if (res.code != 0) {
				finish(new Error(res.stderr || _('Could not read the Device Management status.')));
				return;
			}
			var data;
			try {
				data = JSON.parse(res.stdout || '{}');
			} catch (e) {
				finish(new Error(_('This page could not read the reply from the router.')));
				return;
			}
			finish(null, data);
		}).catch(function(e) {
			finish(e);
		});
	});
}

function backend(args) {
	return fs.exec(BACKEND, args).then(function(res) {
		var out = {};
		try { out = JSON.parse(res.stdout || '{}'); } catch (e) { out = {}; }
		if (res.code != 0 || out.ok !== true)
			throw new Error(out.error || res.stderr || _('The router did not complete the request.'));
		return out;
	});
}

function errMsg(e) {
	return (e && e.message) ? e.message : String(e);
}

function sortedGroups(st) {
	var list = (st.groups || []).slice();
	list.sort(function(a, b) {
		var ao = Number(a.order) || 0, bo = Number(b.order) || 0;
		if (ao !== bo) return ao - bo;
		return String(a.name).localeCompare(String(b.name));
	});
	return list;
}

function groupById(st, id) {
	var list = st.groups || [];
	for (var i = 0; i < list.length; i++)
		if (list[i].id === id) return list[i];
	return { id: id, name: String(id), peers: 0, full: 0, builtin: 0, count: 0 };
}

function colorOf(st, id) {
	if (id === 'untrusted') return PALETTE[0];
	if (id === 'trusted') return PALETTE[1];
	if (id === 'admin') return PALETTE[2];
	var list = sortedGroups(st);
	for (var i = 0; i < list.length; i++)
		if (list[i].id === id) return PALETTE[(3 + i) % PALETTE.length];
	return '#888';
}

function deviceByMac(st, mac) {
	var list = st.devices || [];
	var m = String(mac).toLowerCase();
	for (var i = 0; i < list.length; i++)
		if (String(list[i].mac).toLowerCase() === m) return list[i];
	return null;
}

function deviceLabel(d) {
	if (!d) return _('Unknown device');
	return d.host || d.ip || d.mac;
}

function countLabel(n) {
	return n === 1 ? _('1 device') : (n + ' ' + _('devices'));
}

function allInGroup(g) {
	return _('All devices in') + ' ' + g.name;
}

function ipLabel(st, ip) {
	if (st.router_ip && ip === st.router_ip)
		return _('This router') + ' (' + ip + ')';
	var list = st.devices || [];
	for (var i = 0; i < list.length; i++)
		if (list[i].ip === ip) return deviceLabel(list[i]) + ' (' + ip + ')';
	return ip;
}

function svcText(r) {
	var p = String(r.proto || 'tcp').toLowerCase();
	var pl = p === 'both' ? _('TCP + UDP') : p.toUpperCase();
	if (String(r.ports || '') === 'all') return _('All ports') + ' (' + pl + ')';
	return pl + ' ' + r.ports;
}

function legacyPresetLabel(st, l) {
	if (l.preset === 'custom') {
		var pr = l.proto === 'both' ? _('TCP + UDP') : (String(l.proto || '').toLowerCase() === 'udp' ? 'UDP' : 'TCP');
		return pr + ' ' + (l.ports || '?');
	}
	var list = st.presets || [];
	for (var i = 0; i < list.length; i++)
		if (list[i].id === l.preset) return list[i].name;
	return String(l.preset);
}

return view.extend({
	load: function() {
		return (typeof Promise === 'function') ? Promise.resolve(null) : null;
	},

	render: function(initial) {
		var root = E('div', { 'class': 'devmgmt', id: 'devmgmt-root' });
		var st = { groups: [], devices: [], links: [], grants: [], rules: [] };
		var loaded = false;
		var loadError = '';
		var noteText = '';
		var scanning = false;
		var scanError = '';
		var pageStart = Date.now();
		var flowDir = 'all', flowDev = 'all', flowProto = 'all', flowName = 'all';
		if (initial && initial.ok === true) {
			st = initial;
			loaded = true;
		}

		function refresh(note) {
			return getStatus().then(function(next) {
				st = next;
				loaded = true;
				loadError = '';
				paint(note || '');
			}).catch(function(e) {
				if (!loaded) {
					loadError = errMsg(e);
					paint('');
				} else {
					window.alert(errMsg(e));
				}
			});
		}

		function run(args, note) {
			return backend(args).then(function() {
				return refresh(note);
			}).catch(function(e) {
				window.alert(errMsg(e));
				return refresh();
			});
		}

		function act(args, msg, btn) {
			if (btn) btn.disabled = true;
			backend(args).then(function() {
				return refresh(msg);
			}).catch(function(e) {
				if (btn) btn.disabled = false;
				window.alert(errMsg(e));
			});
		}

		function sortedDevices() {
			var devs = (st.devices || []).slice();
			devs.sort(function(a, b) {
				var an = String(deviceLabel(a)).toLowerCase(), bn = String(deviceLabel(b)).toLowerCase();
				if (an !== bn) return an < bn ? -1 : 1;
				return String(a.ip).localeCompare(String(b.ip));
			});
			return devs;
		}

		function effGroupOfMac(mac) {
			var d = deviceByMac(st, mac);
			return (d && d.group) ? d.group : (st.default_group || 'untrusted');
		}

		// ---- Access rule entries (new rules + old links and grants) ----

		function entryList() {
			var out = [];
			(st.rules || []).forEach(function(r) {
				var sg = r.sgroup || effGroupOfMac(r.smac);
				var to;
				if (r.dgroup) to = allInGroup(groupById(st, r.dgroup));
				else if (r.dmac) to = deviceLabel(deviceByMac(st, r.dmac)) + ' (' + r.dmac + ')';
				else to = ipLabel(st, r.dip);
				out.push({
					args: [ 'rule-delete', r.id ],
					heading: sg,
					from: r.sgroup ? allInGroup(groupById(st, r.sgroup)) : deviceLabel(deviceByMac(st, r.smac)),
					to: to,
					svc: svcText(r),
					both: String(r.both) === '1'
				});
			});
			(st.links || []).forEach(function(l) {
				var d = deviceByMac(st, l.mac);
				out.push({
					args: [ 'link-delete', l.group, l.mac ],
					heading: l.group,
					from: allInGroup(groupById(st, l.group)),
					to: d ? deviceLabel(d) + ' (' + d.ip + ')' : l.mac,
					svc: legacyPresetLabel(st, l),
					both: false
				});
			});
			(st.grants || []).forEach(function(a) {
				out.push({
					args: [ 'grant-delete', a.group, a.target ],
					heading: a.group,
					from: allInGroup(groupById(st, a.group)),
					to: ipLabel(st, a.target),
					svc: legacyPresetLabel(st, a),
					both: false
				});
			});
			return out;
		}

		// ---- Group edit modal ----

		function openGroupModal(grp) {
			var g = groupById(st, grp.id);
			var isFull = Number(g.full) === 1;
			var nameIn = E('input', { 'class': 'cbi-input-text', type: 'text', maxlength: 30, value: g.name, style: 'width:18em' });
			var descIn = E('input', { 'class': 'cbi-input-text', type: 'text', maxlength: 120, value: g.desc || '', placeholder: _('Optional note'), style: 'width:24em' });
			var peersIn = E('input', { type: 'checkbox', checked: Number(g.peers) === 1 ? 'checked' : null });
			var errEl = E('p', { 'class': 'devmgmt-error' });
			var saveBtn = E('button', { 'class': 'btn cbi-button cbi-button-positive' }, [ _('Save') ]);
			var delBtn = g.builtin ? '' : E('button', { 'class': 'btn cbi-button cbi-button-remove' }, [ _('Delete group') ]);

			saveBtn.addEventListener('click', function() {
				errEl.textContent = '';
				var name = nameIn.value.trim();
				if (!name) {
					errEl.textContent = _('Type a group name.');
					return;
				}
				saveBtn.disabled = true;
				var peers = isFull ? (Number(g.peers) === 1 ? '1' : '0') : (peersIn.checked ? '1' : '0');
				backend([ 'group-update', g.id, name, descIn.value.trim(), peers ]).then(function() {
					ui.hideModal();
					return refresh(_('Group saved.'));
				}).catch(function(e) {
					saveBtn.disabled = false;
					errEl.textContent = errMsg(e);
				});
			});

			if (delBtn)
				delBtn.addEventListener('click', function() {
					if (!window.confirm(_('Delete this group? Its devices go back to the default group. Its rules are removed.'))) return;
					backend([ 'group-delete', g.id ]).then(function() {
						ui.hideModal();
						return refresh(_('Group deleted.'));
					}).catch(function(e) {
						errEl.textContent = errMsg(e);
					});
				});

			ui.showModal(_('Edit group') + ': ' + g.name, [
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, [ _('Name') ]),
					E('div', { 'class': 'cbi-value-field' }, [ nameIn ])
				]),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, [ _('Description') ]),
					E('div', { 'class': 'cbi-value-field' }, [ descIn ])
				]),
				isFull
					? E('p', { 'class': 'cbi-section-descr' }, [ _('Full access is fixed for this group. It can use every device and every router service.') ])
					: E('div', { 'class': 'cbi-value' }, [
						E('label', { 'class': 'cbi-value-title' }, [ _('Same group') ]),
						E('div', { 'class': 'cbi-value-field' }, [
							E('label', { style: 'cursor:pointer' }, [ peersIn, ' ', _('Devices in this group can use each other') ]),
							E('div', { 'class': 'cbi-value-description' }, [ _('If this box is empty, devices in this group cannot use each other. Rules in the last step still work.') ])
						])
					]),
				errEl,
				E('div', { 'class': 'right', style: 'margin-top:.8em' }, [
					delBtn, delBtn ? ' ' : '',
					E('button', { 'class': 'btn', click: ui.hideModal }, [ _('Cancel') ]),
					' ', saveBtn
				])
			]);
		}

		function openNewGroupModal() {
			var nameIn = E('input', { 'class': 'cbi-input-text', type: 'text', maxlength: 30, placeholder: _('e.g. Kids'), style: 'width:18em' });
			var descIn = E('input', { 'class': 'cbi-input-text', type: 'text', maxlength: 120, placeholder: _('Optional note'), style: 'width:24em' });
			var peersIn = E('input', { type: 'checkbox' });
			var errEl = E('p', { 'class': 'devmgmt-error' });
			var saveBtn = E('button', { 'class': 'btn cbi-button cbi-button-positive' }, [ _('Add group') ]);

			saveBtn.addEventListener('click', function() {
				errEl.textContent = '';
				var name = nameIn.value.trim();
				if (!name) {
					errEl.textContent = _('Type a group name.');
					return;
				}
				saveBtn.disabled = true;
				backend([ 'group-add', name, descIn.value.trim(), peersIn.checked ? '1' : '0' ]).then(function() {
					ui.hideModal();
					return refresh(_('Group added.'));
				}).catch(function(e) {
					saveBtn.disabled = false;
					errEl.textContent = errMsg(e);
				});
			});

			ui.showModal(_('New group'), [
				E('p', { 'class': 'cbi-section-descr' }, [
					_('A new group starts like Untrusted: it can use the internet and this admin page only. After you add it, move devices into it or add rules for it.')
				]),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, [ _('Name') ]),
					E('div', { 'class': 'cbi-value-field' }, [ nameIn ])
				]),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, [ _('Description') ]),
					E('div', { 'class': 'cbi-value-field' }, [ descIn ])
				]),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, [ _('Same group') ]),
					E('div', { 'class': 'cbi-value-field' }, [
						E('label', { style: 'cursor:pointer' }, [ peersIn, ' ', _('Devices in this group can use each other') ])
					])
				]),
				errEl,
				E('div', { 'class': 'right' }, [
					E('button', { 'class': 'btn', click: ui.hideModal }, [ _('Cancel') ]),
					' ', saveBtn
				])
			]);
		}

		// ---- Scan, live connections and quick allow ----

		function presetNameOf(id) {
			var list = st.presets || [];
			for (var i = 0; i < list.length; i++)
				if (list[i].id === id) return list[i].name;
			return String(id);
		}

		function deviceByIp(ip) {
			var list = st.devices || [];
			for (var i = 0; i < list.length; i++)
				if (String(list[i].ip) === String(ip)) return list[i];
			return null;
		}

		// Group of a connection end. This router has no group.
		function groupOfIp(ip) {
			if (st.router_ip && String(ip) === String(st.router_ip)) return null;
			var d = deviceByIp(ip);
			if (d && d.group) return d.group;
			return st.default_group || 'untrusted';
		}

		function ageText(sec) {
			sec = Math.max(0, Math.floor(Number(sec) || 0));
			if (sec < 5) return _('just now');
			if (sec < 60) return sec + ' ' + _('seconds ago');
			if (sec < 3600) return Math.floor(sec / 60) + ' ' + _('minutes ago');
			return Math.floor(sec / 3600) + ' ' + _('hours ago');
		}

		function doScan() {
			if (scanning) return;
			scanning = true;
			scanError = '';
			paint(_('Scanning...'));
			backend([ 'scan' ]).then(function() {
				scanning = false;
				return refresh(_('Scan done. Devices, services and connections are listed below.'));
			}).catch(function(e) {
				scanning = false;
				scanError = errMsg(e);
				paint('');
			});
		}

		// Add a rule for a group to use one service on a device or this router.
		// value: "preset:<id>" (device targets only) or "port:<port>" (TCP).
		function allowRule(groupId, target, value, svcLabel, btn) {
			var g = groupById(st, groupId);
			if (btn) btn.disabled = true;
			var p;
			if (value.indexOf('preset:') === 0) {
				p = backend([ 'link-set', groupId, target.mac, value.slice(7) ]);
			} else {
				p = backend([ 'rule-set', 'group', groupId,
					target.router ? 'ip' : 'mac',
					target.router ? target.ip : target.mac,
					'tcp', value.slice(5), '0' ]);
			}
			p.then(function() {
				return refresh(_('Allowed:') + ' ' + g.name + ' \u2192 ' + target.label + ' (' + svcLabel + ').');
			}).catch(function(e) {
				if (btn) btn.disabled = false;
				window.alert(errMsg(e));
			});
		}

		// Options for the Allow menu: one per preset, or one per plain TCP port.
		function serviceOptions(host, isRouter) {
			var out = [], seen = {}, ports = host.ports || [];
			for (var i = 0; i < ports.length; i++) {
				var p = ports[i];
				var val, label;
				if (!isRouter && p.preset && host.mac) {
					val = 'preset:' + p.preset;
					label = presetNameOf(p.preset);
				} else {
					val = 'port:' + p.port;
					label = p.name + ' (' + p.port + ')';
				}
				if (seen[val]) continue;
				seen[val] = 1;
				out.push({ val: val, label: label });
			}
			return out;
		}

		// "Allow from [group] [service] [Allow]" for one device or this router.
		function allowControls(target, opts) {
			if (!opts.length) return E('span', { 'class': 'devmgmt-muted' }, [ _('No common services found.') ]);
			var def = st.default_group || 'untrusted';
			var gsel = E('select', { 'class': 'cbi-input-select devmgmt-move' }, sortedGroups(st).map(function(g) {
				return E('option', { value: g.id, selected: g.id === def ? 'selected' : null }, [ g.name ]);
			}));
			var ssel = null;
			if (opts.length > 1) {
				ssel = E('select', { 'class': 'cbi-input-select' }, opts.map(function(o) {
					return E('option', { value: o.val }, [ o.label ]);
				}));
			}
			var allowBtn = E('button', { 'class': 'btn cbi-button cbi-button-positive devmgmt-btn', title: _('Add a rule for this service and apply it at once') }, [ _('Allow') ]);
			allowBtn.addEventListener('click', function() {
				var picked = ssel ? String(ssel.value) : opts[0].val;
				var svc = ssel ? presetOrPortLabel(opts, picked) : opts[0].label;
				allowRule(String(gsel.value), target, picked, svc, allowBtn);
			});
			var kids = [ E('span', { 'class': 'devmgmt-muted' }, [ _('Allow from') ]), gsel ];
			if (ssel) {
				kids.push(E('span', { 'class': 'devmgmt-muted' }, [ _('to use') ]));
				kids.push(ssel);
			} else {
				kids.push(E('span', { 'class': 'devmgmt-chip' }, [ opts[0].label ]));
			}
			kids.push(allowBtn);
			return E('div', { 'class': 'devmgmt-inline', style: 'margin-top:.3em' }, kids);
		}

		function presetOrPortLabel(opts, val) {
			for (var i = 0; i < opts.length; i++)
				if (opts[i].val === val) return opts[i].label;
			return String(val);
		}

		function scanHead(color, title) {
			return E('div', { 'class': 'devmgmt-ghead' }, [
				E('span', { 'class': 'devmgmt-bar', style: 'background:' + color }),
				E('h4', {}, [ title ])
			]);
		}

		// Asks: does this connection need a rule so its group keeps access?
		function flowNeedsRule(f) {
			if (f.dir && f.dir !== 'local') return false;
			var sg = groupOfIp(f.sip);
			if (!sg) return false;
			var g = groupById(st, sg);
			if (Number(g.full) === 1) return false;
			if (st.router_ip && String(f.dip) === String(st.router_ip)) {
				var dp = Number(f.dport);
				if (dp === 80 || dp === 443 || dp === 53) return false;
				return true;
			}
			var dd = deviceByIp(f.dip);
			if (!dd) return false;
			var dg = dd.group || st.default_group || 'untrusted';
			if (dg === sg && Number(g.peers) === 1) return false;
			return true;
		}

		function flowDirLabel(dir) {
			if (dir === 'out') return _('Outgoing');
			if (dir === 'in') return _('Incoming');
			return _('Local');
		}

		// Name for one end of a connection: a device, this router, the internet
		// or another address on the local network.
		function flowEndLabel(ip, isRouter, dev, dir, isSource) {
			if (isRouter) return _('This router') + ' (' + ip + ')';
			if (dev) return deviceLabel(dev) + ' (' + ip + ')';
			if (dir === 'out' || (dir === 'in' && isSource)) return _('Internet') + ' (' + ip + ')';
			return _('Local network') + ' (' + ip + ')';
		}

		// Show or hide one traffic row, using the filter menus.
		function flowMatches(f) {
			if (flowDir !== 'all' && (f.dir || 'local') !== flowDir) return false;
			if (flowProto !== 'all' && String(f.proto || '').toLowerCase() !== flowProto) return false;
			if (flowName !== 'all' && String(f.name || '') !== flowName) return false;
			if (flowDev !== 'all' && String(f.sip) !== flowDev && String(f.dip) !== flowDev) return false;
			return true;
		}

		function flowSection() {
			var flows = st.flows || [];
			var box = E('div', {});
			box.appendChild(scanHead('#5b6775', _('Live connections (traffic)')));
			box.appendChild(E('p', { 'class': 'devmgmt-muted', style: 'margin:.1em 0 .4em' }, [
				_('What your devices are doing right now, local or on the internet. Each row shows the direction, both ports (from \u2192 to) and the likely type of traffic.')
			]));
			if (!flows.length) {
				box.appendChild(E('p', { 'class': 'devmgmt-muted' }, [ _('No connections right now. Open an app or a web page on a device, then click Refresh.') ]));
				return box;
			}

			// One menu per filter: direction, device, traffic type and protocol.
			var dirSel = E('select', {
				'class': 'cbi-input-select devmgmt-flowfilter',
				title: _('Show outgoing, incoming or local connections only'),
				change: function(ev) { flowDir = ev.target.value; draw(); }
			}, [
				E('option', { value: 'all', selected: flowDir === 'all' ? 'selected' : null }, [ _('All directions') ]),
				E('option', { value: 'out', selected: flowDir === 'out' ? 'selected' : null }, [ _('Outgoing only') ]),
				E('option', { value: 'in', selected: flowDir === 'in' ? 'selected' : null }, [ _('Incoming only') ]),
				E('option', { value: 'local', selected: flowDir === 'local' ? 'selected' : null }, [ _('Local only') ])
			]);
			var devOpts = [ E('option', { value: 'all', selected: flowDev === 'all' ? 'selected' : null }, [ _('All devices') ]) ];
			var seenDev = {};
			(st.devices || []).forEach(function(d) {
				if (!d.ip || seenDev[d.ip]) return;
				seenDev[d.ip] = 1;
				devOpts.push(E('option', { value: d.ip, selected: flowDev === String(d.ip) ? 'selected' : null }, [ deviceLabel(d) + ' (' + d.ip + ')' ]));
			});
			var devSel = E('select', {
				'class': 'cbi-input-select devmgmt-flowfilter',
				title: _('Show connections that use this device only'),
				change: function(ev) { flowDev = ev.target.value; draw(); }
			}, devOpts);
			var names = [];
			flows.forEach(function(f) {
				var n = String(f.name || '');
				if (n && names.indexOf(n) < 0) names.push(n);
			});
			names.sort();
			if (flowName !== 'all' && names.indexOf(flowName) < 0) names.push(flowName);
			var nameOpts = [ E('option', { value: 'all', selected: flowName === 'all' ? 'selected' : null }, [ _('All traffic types') ]) ];
			names.forEach(function(n) {
				nameOpts.push(E('option', { value: n, selected: flowName === n ? 'selected' : null }, [ n ]));
			});
			var nameSel = E('select', {
				'class': 'cbi-input-select devmgmt-flowfilter',
				title: _('Show one type of traffic only'),
				change: function(ev) { flowName = ev.target.value; draw(); }
			}, nameOpts);
			var protoSel = E('select', {
				'class': 'cbi-input-select devmgmt-flowfilter',
				title: _('Show TCP or UDP connections only'),
				change: function(ev) { flowProto = ev.target.value; draw(); }
			}, [
				E('option', { value: 'all', selected: flowProto === 'all' ? 'selected' : null }, [ _('TCP and UDP') ]),
				E('option', { value: 'tcp', selected: flowProto === 'tcp' ? 'selected' : null }, [ 'TCP' ]),
				E('option', { value: 'udp', selected: flowProto === 'udp' ? 'selected' : null }, [ 'UDP' ])
			]);
			var clearBtn = E('button', {
				'class': 'btn cbi-button devmgmt-btn',
				title: _('Show every connection again'),
				click: function() {
					flowDir = 'all'; flowDev = 'all'; flowProto = 'all'; flowName = 'all';
					dirSel.value = 'all'; devSel.value = 'all'; protoSel.value = 'all'; nameSel.value = 'all';
					draw();
				}
			}, [ _('Clear filters') ]);
			var countEl = E('span', { 'class': 'devmgmt-muted' }, []);
			var listBox = E('div', {});

			function draw() {
				while (listBox.firstChild)
					listBox.removeChild(listBox.firstChild);
				var shown = flows.filter(flowMatches);
				var active = flowDir !== 'all' || flowDev !== 'all' || flowProto !== 'all' || flowName !== 'all';
				clearBtn.style.display = active ? '' : 'none';
				countEl.textContent = _('Showing') + ' ' + shown.length + ' ' + _('of') + ' ' + flows.length + ' '
					+ (flows.length === 1 ? _('connection') : _('connections'))
					+ (active ? ' ' + _('(filters on)') : '');
				if (!shown.length) {
					listBox.appendChild(E('p', { 'class': 'devmgmt-muted' }, [ _('No connections match these filters.') ]));
					return;
				}
				var card = E('div', { 'class': 'devmgmt-card' });
				shown.forEach(function(f) {
					var dir = f.dir || 'local';
					var sg = dir === 'in' ? null : groupOfIp(f.sip);
					var sd = deviceByIp(f.sip);
					var dd = deviceByIp(f.dip);
					var rip = String(st.router_ip || '');
					var srcRouter = rip && String(f.sip) === rip;
					var dstRouter = rip && String(f.dip) === rip;
					var fromLabel = flowEndLabel(f.sip, srcRouter, sd, dir, true);
					var toLabel = flowEndLabel(f.dip, dstRouter, dd, dir, false);
					var txt = [];
					if (sg) {
						txt.push(E('span', { 'class': 'devmgmt-bar', style: 'background:' + colorOf(st, sg) }));
						txt.push(' ');
						txt.push(E('span', { 'class': 'devmgmt-sub' }, [ groupById(st, sg).name + ':' ]));
						txt.push(' ');
					}
					txt.push(E('strong', {}, [ fromLabel ]));
					txt.push(' \u2192 ');
					txt.push(E('strong', {}, [ toLabel ]));
					var line2 = [
						E('span', { 'class': 'devmgmt-chip devmgmt-chip-' + dir }, [ flowDirLabel(dir) ]),
						E('span', { 'class': 'devmgmt-chip' }, [ String(f.proto).toUpperCase() + ' ' + (f.sport ? f.sport + ' \u2192 ' : '') + f.dport ])
					];
					if (f.name)
						line2.push(E('span', { 'class': 'devmgmt-chip' }, [ f.name ]));
					if (Number(f.n) > 1)
						line2.push(E('span', { 'class': 'devmgmt-muted' }, [ '\u00d7' + f.n ]));
					if (f.state && f.state !== '-' && f.state !== 'ESTABLISHED')
						line2.push(E('span', { 'class': 'devmgmt-badge devmgmt-badge-warn' }, [ f.state ]));
					var rowKids = [ E('span', { 'class': 'devmgmt-grow', style: 'word-break:break-word' }, [
						E('div', {}, txt),
						E('div', { 'class': 'devmgmt-inline', style: 'margin-top:.2em' }, line2)
					]) ];
					if (flowNeedsRule(f)) {
						var ab = E('button', { 'class': 'btn cbi-button cbi-button-positive devmgmt-btn', title: _('Add a rule for this connection and apply it at once') }, [ _('Allow') ]);
						(function(ff, sgid, btn) {
							btn.addEventListener('click', function() {
								var g = groupById(st, sgid);
								var isR = st.router_ip && String(ff.dip) === String(st.router_ip);
								var td = isR ? null : deviceByIp(ff.dip);
								var target, dk, dv;
								if (isR) {
									target = { router: true, ip: String(ff.dip), mac: '', label: _('This router') + ' (' + ff.dip + ')' };
									dk = 'ip'; dv = String(ff.dip);
								} else if (td) {
									target = { router: false, ip: String(ff.dip), mac: td.mac, label: deviceLabel(td) + ' (' + ff.dip + ')' };
									dk = 'mac'; dv = td.mac;
								} else {
									target = { router: false, ip: String(ff.dip), mac: '', label: String(ff.dip) };
									dk = 'ip'; dv = String(ff.dip);
								}
								btn.disabled = true;
								backend([ 'rule-set', 'group', sgid, dk, dv, String(ff.proto), String(ff.dport), '0' ]).then(function() {
									var svc = String(ff.proto).toUpperCase() + ' ' + ff.dport;
									return refresh(_('Allowed:') + ' ' + g.name + ' \u2192 ' + target.label + ' (' + svc + ').');
								}).catch(function(e) {
									btn.disabled = false;
									window.alert(errMsg(e));
								});
							});
						})(f, sg, ab);
						rowKids.push(ab);
					}
					card.appendChild(E('div', { 'class': 'devmgmt-row' }, rowKids));
				});
				listBox.appendChild(card);
			}

			box.appendChild(E('div', { 'class': 'devmgmt-inline', style: 'margin:.2em 0 .3em' }, [
				E('span', { 'class': 'devmgmt-muted' }, [ _('Show') ]),
				dirSel, devSel, nameSel, protoSel, clearBtn
			]));
			box.appendChild(E('div', { 'class': 'devmgmt-inline', style: 'margin:.1em 0 .3em' }, [ countEl ]));
			box.appendChild(listBox);
			draw();
			return box;
		}

		function paintScan() {
			var box = E('div', {});
			var scan = st.scan || null;
			var scanBtn = E('button', {
				'class': 'btn cbi-button cbi-button-positive',
				disabled: scanning ? 'disabled' : null,
				click: doScan
			}, [ scanning ? _('Scanning...') : _('Scan network') ]);
			var statusTxt;
			if (scanning) {
				statusTxt = _('Scanning the home network... This can take up to about 30 seconds. Keep this page open.');
			} else if (scan && scan.ts) {
				var age = Number(st.scan_age || 0) + Math.floor((Date.now() - pageStart) / 1000);
				statusTxt = _('Last scan:') + ' ' + ageText(age);
			} else {
				statusTxt = _('Not scanned yet. Click Scan network to find devices, their open ports and live traffic.');
			}
			box.appendChild(E('div', { 'class': 'devmgmt-inline', style: 'margin:.4em 0' }, [
				scanBtn,
				E('span', { 'class': 'devmgmt-muted' }, [ statusTxt ])
			]));
			if (scanError)
				box.appendChild(E('div', { 'class': 'devmgmt-error' }, [ scanError ]));
			if (scan && Number(scan.tool) !== 1 && !scanning) {
				box.appendChild(E('div', { 'class': 'devmgmt-warn' }, [
					_('The router has no nc program, so open ports were not checked. Device discovery and live connections still work.')
				]));
			}
			if (!scan) {
				box.appendChild(flowSection());
				return box;
			}
			var rip = scan.router_ip || st.router_ip;
			var rports = scan.router || [];
			if (rip && rports.length) {
				box.appendChild(scanHead('#5b6775', _('This router') + ' (' + rip + ')'));
				var rcard = E('div', { 'class': 'devmgmt-card' });
				rcard.appendChild(E('div', { 'class': 'devmgmt-row' }, [
					E('div', { 'class': 'devmgmt-grow' }, [
						E('div', { 'class': 'devmgmt-inline' }, (rports || []).map(function(p) {
							return E('span', { 'class': 'devmgmt-chip' }, [ p.name + ' ' + p.port ]);
						})),
						E('div', { 'class': 'devmgmt-sub', style: 'margin-top:.2em' }, [ _('Services here that need a rule. The admin page (80, 443) and DNS (53) are already open for every group.') ]),
						allowControls({ router: true, ip: rip, mac: '', label: _('This router') + ' (' + rip + ')' }, serviceOptions({ mac: '', ports: rports }, true))
					])
				]));
				box.appendChild(rcard);
			}
			sortedGroups(st).forEach(function(g) {
				var hosts = (scan.hosts || []).filter(function(h) { return h.group === g.id; });
				if (!hosts.length) return;
				box.appendChild(scanHead(colorOf(st, g.id), g.name));
				var card = E('div', { 'class': 'devmgmt-card' });
				hosts.forEach(function(h) {
					var d = deviceByMac(st, h.mac);
					var name = h.host || (d && d.host) || (Number(h.online) === 1 ? _('Unknown device') : String(h.ip));
					var target = { router: false, mac: h.mac, ip: h.ip, label: name + ' (' + h.ip + ')' };
					var row = E('div', { 'class': 'devmgmt-row', style: 'display:block' }, [
						E('div', { 'class': 'devmgmt-inline' }, [
							E('span', {
								'class': 'devmgmt-dot ' + (Number(h.online) === 1 ? 'devmgmt-online' : 'devmgmt-offline'),
								title: Number(h.online) === 1 ? _('Online now') : _('Offline now')
							}),
							E('strong', {}, [ name ]),
							E('span', { 'class': 'devmgmt-sub' }, [ h.ip + ' \u00b7 ' + h.mac ])
						])
					]);
					var ports = h.ports || [];
					if (Number(h.online) === 1 && ports.length) {
						row.appendChild(E('div', { 'class': 'devmgmt-inline', style: 'margin-top:.25em' }, ports.map(function(p) {
							return E('span', { 'class': 'devmgmt-chip' }, [ p.name + ' ' + p.port ]);
						})));
						row.appendChild(allowControls(target, serviceOptions(h, false)));
					} else if (Number(h.online) === 1) {
						row.appendChild(E('div', { 'class': 'devmgmt-sub', style: 'margin-top:.2em' }, [ scan.tool ? _('No common services found.') : _('Port check not available.') ]));
					} else {
						row.appendChild(E('div', { 'class': 'devmgmt-sub', style: 'margin-top:.2em' }, [ _('Offline. Turn the device on and scan again.') ]));
					}
					card.appendChild(row);
				});
				box.appendChild(card);
			});
			box.appendChild(flowSection());
			return box;
		}

		// ---- Step 1: devices ----

		function paintDevices() {
			var devices = sortedDevices();
			var groups = sortedGroups(st);
			var box = E('div', {});
			if (!devices.length) {
				box.appendChild(E('p', { 'class': 'devmgmt-muted' }, [ _('No devices found. Connect a device to the network and click Refresh.') ]));
				return box;
			}
			var card = E('div', { 'class': 'devmgmt-card' });
			devices.forEach(function(d) {
				var sel = E('select', {
					'class': 'cbi-input-select devmgmt-move',
					title: _('Pick the group for this device'),
					change: function(ev) {
						var val = ev.target.value;
						if (val !== d.group)
							run([ 'device-set', d.mac, val ], deviceLabel(d) + ' is now in ' + groupById(st, val).name + '.');
					}
				}, groups.map(function(g) {
					return E('option', { value: g.id, selected: g.id === d.group ? 'selected' : null }, [ g.name ]);
				}));

				var kickBtn = E('button', {
					'class': 'btn cbi-button cbi-button-neutral devmgmt-btn',
					title: _('Cut its open connections and remove its DHCP lease'),
					click: function() {
						if (!window.confirm(_('Disconnect') + ' ' + deviceLabel(d) + '?\n\n' + _('This cuts its open connections and makes the router forget its address lease. To get connected again, the device must reconnect to Wi-Fi or wait a short time.')))
							return;
						kickBtn.disabled = true;
						backend([ 'device-kick', d.mac ]).then(function(res) {
							var msg;
							if (Number(res.conntrack) === 1)
								msg = _('Disconnected') + ' ' + deviceLabel(d) + ': ' + _('open connections cut.');
							else
								msg = _('Disconnected') + ' ' + deviceLabel(d) + '. ' + _('The router has no conntrack tool, so open connections were not cut.');
							if (Number(res.lease_removed) === 1)
								msg += ' ' + _('Address lease removed. The device shows "no lease" until it reconnects to Wi-Fi or renews.');
							else
								msg += ' ' + _('No address lease was found to remove.');
							return refresh(msg);
						}).catch(function(e) {
							kickBtn.disabled = false;
							window.alert(errMsg(e));
						});
					}
				}, [ _('Disconnect') ]);

				card.appendChild(E('div', { 'class': 'devmgmt-row' }, [
					E('span', {
						'class': 'devmgmt-dot ' + (Number(d.online) === 1 ? 'devmgmt-online' : 'devmgmt-offline'),
						title: Number(d.online) === 1 ? _('Online now') : _('Offline now')
					}),
					E('span', { 'class': 'devmgmt-grow', style: 'word-break:break-word', title: d.mac }, [
						E('strong', {}, [ deviceLabel(d) ]),
						' ',
						E('span', { 'class': 'devmgmt-sub' }, [ d.ip || '?' ]),
						Number(d.lease) === 1 ? '' : E('span', {
							'class': 'devmgmt-badge devmgmt-badge-warn',
							style: 'margin-left:.4em',
							title: _('The router has no address lease for this device. It gets one when it reconnects to Wi-Fi.')
						}, [ _('no lease') ])
					]),
					sel,
					kickBtn
				]));
			});
			box.appendChild(card);
			return box;
		}

		// ---- Step 2: groups ----

		function paintGroups() {
			var groups = sortedGroups(st);
			var box = E('div', {});
			groups.forEach(function(g) {
				var isFull = Number(g.full) === 1;
				var peers = Number(g.peers) === 1;
				var badges = [];
				if (g.id === st.default_group)
					badges.push(E('span', { 'class': 'devmgmt-badge devmgmt-badge-default' }, [ _('Default') ]));
				if (isFull)
					badges.push(E('span', { 'class': 'devmgmt-badge devmgmt-badge-full' }, [ _('Full access') ]));
				if (peers && !isFull)
					badges.push(E('span', { 'class': 'devmgmt-badge' }, [ _('Devices can use each other') ]));
				badges.push(E('span', { 'class': 'devmgmt-muted' }, [ countLabel(Number(g.count) || 0) ]));

				var sentence;
				if (isFull) {
					sentence = _('Full access. It can use every device and every router service.');
				} else {
					sentence = _('Internet and this admin page: yes.');
					sentence += ' ' + (peers ? _('Devices in this group can use each other.') : _('Devices in this group cannot use each other.'));
					sentence += ' ' + _('For anything else, add a rule in step 3.');
				}

				box.appendChild(E('div', {
					'class': 'devmgmt-card devmgmt-edit',
					style: 'border-left: 5px solid ' + colorOf(st, g.id),
					title: _('Click to change this group'),
					click: function(ev) {
						var t = ev.target;
						if (t && t.closest && t.closest('button, select, input, a')) return;
						openGroupModal(g);
					}
				}, [
					E('div', { 'class': 'devmgmt-row' }, [
						E('strong', { 'class': 'devmgmt-grow' }, [ g.name ]),
						badges
					]),
					g.desc ? E('div', { 'class': 'devmgmt-sub' }, [ g.desc ]) : '',
					E('div', { 'class': 'devmgmt-sub' }, [ sentence ])
				]));
			});
			return box;
		}

		// ---- Step 3: access rules ----

		function paintAccess() {
			var groups = sortedGroups(st);
			var devices = sortedDevices();
			var box = E('div', {});

			function groupOptions() {
				return groups.map(function(g) {
					return E('option', { value: 'g:' + g.id }, [ g.name + ' (' + countLabel(Number(g.count) || 0) + ')' ]);
				});
			}
			function deviceOptions() {
				return devices.map(function(d) {
					return E('option', { value: 'm:' + d.mac }, [ deviceLabel(d) + (d.ip ? ' (' + d.ip + ')' : '') ]);
				});
			}

			// From: a whole group or one device.
			var fromSel = E('select', { 'class': 'cbi-input-select' });
			if (groups.length)
				fromSel.appendChild(E('optgroup', { label: _('Whole group') }, groupOptions()));
			if (devices.length)
				fromSel.appendChild(E('optgroup', { label: _('One device') }, deviceOptions()));
			if (st.default_group) {
				for (var i = 0; i < fromSel.options.length; i++)
					if (fromSel.options[i].value === 'g:' + st.default_group) { fromSel.value = fromSel.options[i].value; break; }
			}

			// To: this router (common), a whole group, one device, or another address.
			var toSel = E('select', { 'class': 'cbi-input-select' });
			var addrOpts = [];
			if (st.router_ip)
				addrOpts.push(E('option', { value: 'ip:' + st.router_ip }, [ _('This router') + ' (' + st.router_ip + ')' ]));
			addrOpts.push(E('option', { value: 'ip:__other' }, [ _('Other address...') ]));
			toSel.appendChild(E('optgroup', { label: _('An address') }, addrOpts));
			if (groups.length)
				toSel.appendChild(E('optgroup', { label: _('Whole group') }, groupOptions()));
			if (devices.length)
				toSel.appendChild(E('optgroup', { label: _('One device') }, deviceOptions()));

			var otherIp = E('input', { 'class': 'cbi-input-text', type: 'text', placeholder: '192.168.1.50', style: 'width:9em; display:none' });
			var protoSel = E('select', { 'class': 'cbi-input-select' }, [
				E('option', { value: 'tcp' }, [ _('TCP (web pages and most apps)') ]),
				E('option', { value: 'udp' }, [ _('UDP (some games and video)') ]),
				E('option', { value: 'both' }, [ _('TCP and UDP') ])
			]);
			var radioName = 'devmgmt-ports-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
			var allR = E('input', { type: 'radio', name: radioName, value: 'all' });
			var pickR = E('input', { type: 'radio', name: radioName, value: 'pick', checked: 'checked' });
			var portsIn = E('input', { 'class': 'cbi-input-text', type: 'text', placeholder: '8088', style: 'width:12em' });
			function syncPorts() { portsIn.disabled = allR.checked; if (allR.checked) portsIn.value = ''; }
			allR.addEventListener('change', syncPorts);
			pickR.addEventListener('change', syncPorts);

			var bothIn = E('input', { type: 'checkbox' });
			var bothHint = E('div', { 'class': 'devmgmt-qhint' }, []);
			function syncTo() {
				var v = toSel.value;
				otherIp.style.display = v === 'ip:__other' ? '' : 'none';
				var isRouter = v === 'ip:' + st.router_ip;
				bothIn.disabled = isRouter;
				if (isRouter) bothIn.checked = false;
				bothHint.textContent = isRouter
					? _('Not needed for this router. The reply always gets back.')
					: _('Ticked: the other side can also start a connection back. Empty: only the reply gets back.');
			}
			toSel.addEventListener('change', syncTo);
			syncTo();

			var errEl = E('p', { 'class': 'devmgmt-error' });
			var addBtn = E('button', { 'class': 'btn cbi-button cbi-button-positive' }, [ _('Add rule') ]);

			addBtn.addEventListener('click', function() {
				errEl.textContent = '';
				var fv = String(fromSel.value || ''), tv = String(toSel.value || '');
				if (!fv || !tv) {
					errEl.textContent = _('Pick a group or device at the start and at the end.');
					return;
				}
				var sk = fv.slice(0, 1) === 'g' ? 'group' : 'mac';
				var sv = fv.slice(2);
				var dk, dv;
				var ta = tv.slice(0, 2);
				if (ta === 'g:') { dk = 'group'; dv = tv.slice(2); }
				else if (ta === 'm:') { dk = 'mac'; dv = tv.slice(2); }
				else {
					dk = 'ip';
					dv = tv === 'ip:__other' ? otherIp.value.trim() : tv.slice(3);
					if (!dv) {
						errEl.textContent = _('Type an IP address, for example 192.168.1.1.');
						return;
					}
				}
				var ports = allR.checked ? 'all' : portsIn.value.trim();
				if (!allR.checked && !ports) {
					errEl.textContent = _('Type the port number, for example 8088, or pick All ports.');
					return;
				}
				var isRouter = (dk === 'ip' && dv === st.router_ip);
				var both = (!isRouter && bothIn.checked) ? '1' : '0';
				addBtn.disabled = true;
				backend([ 'rule-set', sk, sv, dk, dv, protoSel.value, ports, both ]).then(function() {
					addBtn.disabled = false;
					return refresh(_('Rule added. It is listed below.'));
				}).catch(function(e) {
					addBtn.disabled = false;
					errEl.textContent = errMsg(e);
				});
			});

			var form = E('div', { 'class': 'devmgmt-section' }, [
				E('h4', {}, [ _('Add a rule') ]),
				E('div', { 'class': 'devmgmt-q' }, [
					E('label', { 'class': 'devmgmt-qlabel' }, [ _('1. Who gets the access?') ]),
					fromSel,
					E('div', { 'class': 'devmgmt-qhint' }, [ _('A whole group, or one device.') ])
				]),
				E('div', { 'class': 'devmgmt-q' }, [
					E('label', { 'class': 'devmgmt-qlabel' }, [ _('2. What can they use?') ]),
					E('div', { 'class': 'devmgmt-inline' }, [ toSel, otherIp ]),
					E('div', { 'class': 'devmgmt-qhint' }, [ _('A service on this router, a device, or a whole group.') ])
				]),
				E('div', { 'class': 'devmgmt-q' }, [
					E('label', { 'class': 'devmgmt-qlabel' }, [ _('3. What type of connection?') ]),
					protoSel,
					E('div', { 'class': 'devmgmt-qhint' }, [ _('Not sure? Pick TCP.') ])
				]),
				E('div', { 'class': 'devmgmt-q' }, [
					E('label', { 'class': 'devmgmt-qlabel' }, [ _('4. Which ports?') ]),
					E('div', { 'class': 'devmgmt-inline' }, [
						E('label', { 'class': 'devmgmt-radio' }, [ pickR, ' ', _('Only this port:') ]),
						portsIn,
						' ',
						E('label', { 'class': 'devmgmt-radio' }, [ allR, ' ', _('All ports') ])
					]),
					E('div', { 'class': 'devmgmt-qhint' }, [ _('One number only, for example 8088. For more ports use commas: 80,443.') ])
				]),
				E('div', { 'class': 'devmgmt-q' }, [
					E('label', { 'class': 'devmgmt-qlabel' }, [ _('5. Both ways?') ]),
					E('label', { 'class': 'devmgmt-radio' }, [ bothIn, ' ', _('Yes, allow both ways (back and forwards)') ]),
					bothHint
				]),
				E('div', { 'class': 'devmgmt-qhint' }, [
					_('Example: Untrusted, This router, TCP, port 8088. Then open http://192.168.1.1:8088 on a device in Untrusted.')
				]),
				errEl,
				E('div', { 'class': 'devmgmt-q' }, [ addBtn ])
			]);
			box.appendChild(form);

			var entries = entryList();
			if (!entries.length) {
				box.appendChild(E('p', { 'class': 'devmgmt-muted' }, [ _('No access rules yet. Add one above.') ]));
				return box;
			}
			groups.forEach(function(g) {
				var list = entries.filter(function(e) { return e.heading === g.id; });
				if (!list.length) return;
				box.appendChild(E('div', { 'class': 'devmgmt-ghead' }, [
					E('span', { 'class': 'devmgmt-bar', style: 'background:' + colorOf(st, g.id) }),
					E('h4', {}, [ g.name ]),
					E('span', { 'class': 'devmgmt-muted' }, [ list.length === 1 ? _('1 rule') : (list.length + ' ' + _('rules')) ])
				]));
				var card = E('div', { 'class': 'devmgmt-card' });
				list.forEach(function(e) {
					var rmBtn = E('button', { 'class': 'btn cbi-button cbi-button-remove devmgmt-btn', click: function() {
						if (!window.confirm(_('Remove this access rule?'))) return;
						act(e.args, _('Rule removed.'), rmBtn);
					} }, [ _('Remove') ]);
					var txt = [
						E('strong', {}, [ e.from ]),
						' \u2192 ',
						E('strong', {}, [ e.to ]),
						' ',
						E('span', { 'class': 'devmgmt-chip' }, [ e.svc ])
					];
					if (e.both)
						txt.push(' ', E('span', { 'class': 'devmgmt-badge devmgmt-badge-both' }, [ _('Both ways') ]));
					card.appendChild(E('div', { 'class': 'devmgmt-row' }, [
						E('span', { 'class': 'devmgmt-grow', style: 'word-break:break-word' }, txt),
						rmBtn
					]));
				});
				box.appendChild(card);
			});
			return box;
		}

		function stepHead(n, title) {
			return E('div', { 'class': 'devmgmt-stephead' }, [
				E('span', { 'class': 'devmgmt-num' }, [ String(n) ]),
				E('h3', {}, [ title ])
			]);
		}

		function buildHelp() {
			return E('details', { 'class': 'devmgmt-help' }, [
				E('summary', {}, [ _('How this works and its limits') ]),
				E('ul', {}, [
					E('li', {}, [ _('A group is like its own small network. There are no extra network ports: each group is a list of device addresses in the router firewall.') ]),
					E('li', {}, [ _('Step 1 moves a device: drag is not needed, pick its group in the menu. The change applies at once.') ]),
					E('li', {}, [ _('Step 2: a group always gets internet and this admin page. Admin gets everything. Other local devices need a rule in step 3.') ]),
					E('li', {}, [ _('Step 3: a rule says who gets access (a group or one device), what they can use (another group, a device, or an address such as this router), the type of connection, the ports, and if both sides can start a connection.') ]),
					E('li', {}, [ _('Both ways means the other side can also start a new connection back. Without it, only the reply of an open connection gets back in.') ]),
					E('li', {}, [ _('When you add or remove a rule, the router cuts open local connections at once. Internet connections are not cut.') ]),
					E('li', {}, [ _('Admin devices can use every device, including devices in Untrusted. Test a rule from a device in the group it starts from.') ]),
					E('li', {}, [ _('Devices keep their old address setting until they reconnect to Wi-Fi or renew their lease.') ]),
					E('li', {}, [ _('Limits: IPv6 link-local addresses, multicast discovery (mDNS/SSDP), devices with a manual IP setting and spoofed MAC addresses still bypass the rules. This is a home rules tool, not a hard security wall.') ]),
					E('li', {}, [ _('The administration page stays open in every group (ports 80 and 443). Admin devices can use every router service.') ]),
					E('li', {}, [ _('Scan network pings the home network and checks common TCP ports on each online device and on this router. It does not see UDP services. Allow adds a rule for the chosen group and applies it at once.') ])
				])
			]);
		}

		function paint(note) {
			noteText = note || '';
			while (root.firstChild)
				root.removeChild(root.firstChild);
			root.appendChild(E('style', {}, [ CSS ]));
			root.appendChild(E('h2', {}, [ _('Device Management') ]));
			root.appendChild(E('p', { 'class': 'cbi-section-descr' }, [
				_('This page decides what each device can use at home. Put each device in a group, then add rules to share a device or the router with a group.')
			]));

			if (!loaded) {
				if (loadError)
					root.appendChild(E('div', { 'class': 'devmgmt-error' }, [ loadError ]));
				else
					root.appendChild(E('p', { 'class': 'devmgmt-muted' }, [ _('Loading devices and rules...') ]));
				root.appendChild(E('div', { 'class': 'devmgmt-top' }, [
					E('button', { 'class': 'btn cbi-button cbi-button-positive', click: function() {
						loadError = '';
						paint('');
						refresh('');
					} }, [ _('Try again') ])
				]));
				root.appendChild(E('p', { 'class': 'devmgmt-muted', style: 'margin-top:1em' }, [ 'Device Management build ' + BUILD ]));
				return;
			}

			var overlayOn = Number(st.overlay) === 1;
			var applied = Number(st.overlay_on) === 1;
			var pill, pillCls;
			if (!overlayOn) {
				pill = _('Device rules are OFF');
				pillCls = 'devmgmt-pill-off';
			} else if (applied) {
				pill = _('Device rules are ON');
				pillCls = 'devmgmt-pill-on';
			} else {
				pill = _('Device rules are ON, not applied yet');
				pillCls = 'devmgmt-pill-warn';
			}

			root.appendChild(E('div', { 'class': 'devmgmt-top' }, [
				E('span', { 'class': 'devmgmt-pill ' + pillCls }, [ pill ]),
				E('span', { 'class': 'devmgmt-muted' }, [
					(st.lan_cidr ? _('Home network ') + st.lan_cidr : '') + (st.lan_dev ? ' (' + st.lan_dev + ')' : '')
				]),
				E('span', { 'class': 'devmgmt-grow' }),
				E('button', {
					'class': 'btn cbi-button ' + (overlayOn ? 'cbi-button-neutral' : 'cbi-button-positive'),
					click: function() {
						if (overlayOn && !window.confirm(_('Turn the device rules off? Then every local device can use every other local device again.')))
							return;
						run([ 'overlay-set', overlayOn ? '0' : '1' ],
							overlayOn ? _('Device rules are off. Local devices can use each other again.')
								: _('Device rules are on. Reconnect devices to Wi-Fi if they still use an old address setting.'));
					}
				}, [ overlayOn ? _('Turn device rules off') : _('Turn device rules on') ]),
				E('button', { 'class': 'btn cbi-button', click: function() { refresh(_('Refreshed.')); } }, [ _('Refresh') ])
			]));

			if (overlayOn && Number(st.conntrack) !== 1) {
				root.appendChild(E('div', { 'class': 'devmgmt-warn' }, [
					_('The router has no conntrack tool. Open connections stay open after a group or rule change. Install it on the router: apk -U add conntrack')
				]));
			}

			root.appendChild(E('div', { 'class': 'devmgmt-note' }, [ noteText ]));

			var s1 = E('div', { 'class': 'devmgmt-step' });
			s1.appendChild(stepHead(1, _('Put each device in a group')));
			s1.appendChild(E('div', { 'class': 'devmgmt-stepdesc' }, [
				_('Pick a group in the menu next to each device. It moves at once. Disconnect cuts its open connections and makes the router forget its address lease.')
			]));
			s1.appendChild(paintDevices());
			root.appendChild(s1);

			var s2 = E('div', { 'class': 'devmgmt-step' });
			s2.appendChild(E('div', { 'class': 'devmgmt-stephead' }, [
				E('span', { 'class': 'devmgmt-num' }, [ '2' ]),
				E('h3', { 'class': 'devmgmt-grow' }, [ _('What each group can do') ]),
				E('button', { 'class': 'btn cbi-button cbi-button-add', click: function() { openNewGroupModal(); } }, [ _('New group') ])
			]));
			s2.appendChild(E('div', { 'class': 'devmgmt-stepdesc' }, [
				_('Click a group to change its name or to let devices in it use each other.')
			]));
			s2.appendChild(paintGroups());
			root.appendChild(s2);

			var s3 = E('div', { 'class': 'devmgmt-step' });
			s3.appendChild(stepHead(3, _('Let a group or a device use something else')));
			s3.appendChild(E('div', { 'class': 'devmgmt-stepdesc' }, [
				_('Use this when a group must use a device in another group, or a service on this router, such as the VPN switcher page on port 8088.')
			]));
			s3.appendChild(paintAccess());
			root.appendChild(s3);

			var s4 = E('div', { 'class': 'devmgmt-step' });
			s4.appendChild(stepHead(4, _('Scan devices, services and traffic')));
			s4.appendChild(E('div', { 'class': 'devmgmt-stepdesc' }, [
				_('Scan network finds the devices in each group, the ports they have open and the live traffic: outgoing, incoming and local connections with ports and traffic type. Use Allow next to a service to let a group use it.')
			]));
			s4.appendChild(paintScan());
			root.appendChild(s4);

			root.appendChild(buildHelp());
			root.appendChild(E('p', { 'class': 'devmgmt-muted', style: 'margin-top:1em' }, [ 'Device Management build ' + BUILD ]));
		}

		paint('');
		if (!loaded)
			window.setTimeout(function() { refresh(''); }, 0);
		return root;
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
