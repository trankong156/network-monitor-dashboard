/* ─────────────────────────────────────────────
   NETPULSE script.js — Network Monitor Dashboard
   ───────────────────────────────────────────── */

'use strict';

// ═══════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════

const DEVICES = [
  { id:'d01', name:'core-sw-01',    ip:'10.0.0.1',   type:'Switch',   location:'DC-A / Rack 1', status:'ok',   latency:0.8,  loss:0.00, uptime:99.99, vendor:'Cisco'  },
  { id:'d02', name:'core-sw-02',    ip:'10.0.0.2',   type:'Switch',   location:'DC-A / Rack 1', status:'ok',   latency:0.9,  loss:0.00, uptime:99.98, vendor:'Cisco'  },
  { id:'d03', name:'edge-router-1', ip:'10.0.1.1',   type:'Router',   location:'DC-A / Edge',   status:'warn', latency:4.2,  loss:0.12, uptime:99.81, vendor:'Juniper'},
  { id:'d04', name:'edge-router-2', ip:'10.0.1.2',   type:'Router',   location:'DC-B / Edge',   status:'ok',   latency:1.1,  loss:0.01, uptime:99.95, vendor:'Juniper'},
  { id:'d05', name:'fw-primary',    ip:'10.0.2.1',   type:'Firewall', location:'DC-A / DMZ',    status:'ok',   latency:0.5,  loss:0.00, uptime:100,   vendor:'Palo Alto'},
  { id:'d06', name:'fw-secondary',  ip:'10.0.2.2',   type:'Firewall', location:'DC-B / DMZ',    status:'ok',   latency:0.6,  loss:0.00, uptime:100,   vendor:'Palo Alto'},
  { id:'d07', name:'dist-sw-A1',    ip:'10.1.0.1',   type:'Switch',   location:'DC-A / Floor 1',status:'crit', latency:18.4, loss:1.20, uptime:97.30, vendor:'Arista' },
  { id:'d08', name:'dist-sw-A2',    ip:'10.1.0.2',   type:'Switch',   location:'DC-A / Floor 2',status:'ok',   latency:1.0,  loss:0.00, uptime:99.97, vendor:'Arista' },
  { id:'d09', name:'acc-sw-B1',     ip:'10.2.0.1',   type:'Switch',   location:'DC-B / Floor 1',status:'ok',   latency:1.2,  loss:0.02, uptime:99.90, vendor:'Arista' },
  { id:'d10', name:'acc-sw-B2',     ip:'10.2.0.2',   type:'Switch',   location:'DC-B / Floor 2',status:'off',  latency:null, loss:null,  uptime:0,     vendor:'Arista' },
  { id:'d11', name:'lb-01',         ip:'10.0.3.1',   type:'LB',       location:'DC-A / Core',   status:'ok',   latency:0.4,  loss:0.00, uptime:99.99, vendor:'F5'     },
  { id:'d12', name:'lb-02',         ip:'10.0.3.2',   type:'LB',       location:'DC-B / Core',   status:'warn', latency:8.1,  loss:0.30, uptime:99.40, vendor:'F5'     },
];

const INCIDENTS = [
  { id:'INC-0341', title:'High packet loss on dist-sw-A1',    sev:'crit', device:'dist-sw-A1', since:'14m ago',  status:'Investigating' },
  { id:'INC-0340', title:'Latency spike on edge-router-1',    sev:'warn', device:'edge-router-1',since:'32m ago', status:'Monitoring'   },
  { id:'INC-0339', title:'acc-sw-B2 unreachable',             sev:'crit', device:'acc-sw-B2',   since:'1h 12m',  status:'Escalated'    },
  { id:'INC-0338', title:'BGP flap detected — ISP-2 peering', sev:'warn', device:'edge-router-2',since:'3h ago', status:'Resolved'     },
  { id:'INC-0337', title:'Certificate expiry on lb-02',       sev:'info', device:'lb-02',        since:'2d ago',  status:'Pending'      },
];

const ALERT_POOL = [
  { sev:'crit', msg:'Packet loss exceeds 1% threshold',     src:'dist-sw-A1'   },
  { sev:'warn', msg:'CPU utilization at 87%',               src:'edge-router-1'},
  { sev:'info', msg:'BGP session re-established',           src:'edge-router-2'},
  { sev:'crit', msg:'Interface GigE0/1 link down',          src:'acc-sw-B2'    },
  { sev:'warn', msg:'Memory usage 79% — approaching limit', src:'lb-02'        },
  { sev:'info', msg:'SNMP poll timeout (retry 2/3)',         src:'dist-sw-A1'   },
  { sev:'warn', msg:'Latency P95 = 18ms (threshold: 10ms)', src:'edge-router-1'},
  { sev:'info', msg:'Config backup completed',              src:'core-sw-01'   },
  { sev:'crit', msg:'Spanning tree topology change',        src:'dist-sw-A1'   },
  { sev:'info', msg:'NTP sync restored',                    src:'fw-primary'   },
];

const SLOS = [
  { name:'Network Availability',  target:99.95, current:99.97, unit:'%' },
  { name:'API Gateway P95',       target:10,    current:4.2,   unit:'ms' },
  { name:'Core Route Stability',  target:99.9,  current:99.6,  unit:'%' },
  { name:'Edge Throughput SLA',   target:10,    current:18.4,  unit:'Gbps', invert:true },
  { name:'Firewall Uptime',       target:99.99, current:100,   unit:'%' },
  { name:'LB Response Time',      target:5,     current:8.1,   unit:'ms' },
];

const TOPOLOGY_NODES = [
  { id:'inet', label:'Internet', x:.50, y:.05, status:'ok',   type:'cloud'  },
  { id:'er1',  label:'edge-r1',  x:.30, y:.20, status:'warn', type:'router' },
  { id:'er2',  label:'edge-r2',  x:.70, y:.20, status:'ok',   type:'router' },
  { id:'fw1',  label:'fw-pri',   x:.35, y:.38, status:'ok',   type:'fw'     },
  { id:'fw2',  label:'fw-sec',   x:.65, y:.38, status:'ok',   type:'fw'     },
  { id:'cs1',  label:'core-sw1', x:.40, y:.55, status:'ok',   type:'switch' },
  { id:'cs2',  label:'core-sw2', x:.60, y:.55, status:'ok',   type:'switch' },
  { id:'lb1',  label:'lb-01',    x:.25, y:.55, status:'ok',   type:'lb'     },
  { id:'lb2',  label:'lb-02',    x:.75, y:.55, status:'warn', type:'lb'     },
  { id:'ds1',  label:'dist-A1',  x:.20, y:.75, status:'crit', type:'switch' },
  { id:'ds2',  label:'dist-A2',  x:.45, y:.75, status:'ok',   type:'switch' },
  { id:'ds3',  label:'acc-B1',   x:.62, y:.75, status:'ok',   type:'switch' },
  { id:'ds4',  label:'acc-B2',   x:.80, y:.75, status:'off',  type:'switch' },
];

const TOPOLOGY_LINKS = [
  ['inet','er1'], ['inet','er2'],
  ['er1','fw1'], ['er2','fw2'],
  ['fw1','cs1'], ['fw2','cs2'], ['fw1','lb1'], ['fw2','lb2'],
  ['cs1','cs2'],
  ['cs1','ds1'], ['cs1','ds2'],
  ['cs2','ds3'], ['cs2','ds4'],
  ['lb1','cs1'], ['lb2','cs2'],
];

// ═══════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════

const state = {
  currentView:   'overview',
  currentChart:  'throughput',
  timeRange:     '15m',
  alertsPaused:  false,
  alertInterval: null,
  chartData:     {},
  slideover:     false,
  cmdOpen:       false,
  tableSort:     { col: 'status', asc: true },
  alertFull:     [],
};

// ═══════════════════════════════════════════
// UTILS
// ═══════════════════════════════════════════

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const now = () => new Date().toLocaleTimeString('en-US', { hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit' });

function statusColor(s) {
  return s === 'ok' ? '#22c55e' : s === 'warn' ? '#f59e0b' : s === 'crit' ? '#ef4444' : '#333340';
}
function statusBadge(s) {
  const labels = { ok:'Healthy', warn:'Warning', crit:'Critical', off:'Offline' };
  const cls    = { ok:'badge-ok', warn:'badge-warn', crit:'badge-crit', off:'badge-off' };
  return `<span class="badge ${cls[s]||'badge-off'}">${labels[s]||s}</span>`;
}
function fmtLatency(v) { return v == null ? '<span class="mono" style="color:var(--fg-muted)">—</span>' : `<span class="mono">${v.toFixed(1)}ms</span>`; }
function fmtLoss(v)    { return v == null ? '<span class="mono" style="color:var(--fg-muted)">—</span>' : `<span class="mono" style="color:${v>0.1?'var(--crit)':v>0?'var(--warn)':'var(--fg-2)'}">${v.toFixed(2)}%</span>`; }
function fmtUptime(v)  { return v === 0 ? '<span class="mono" style="color:var(--fg-muted)">—</span>' : `<span class="mono" style="color:${v<99?'var(--warn)':'var(--fg-2)'}">${v.toFixed(2)}%</span>`; }

function genTimeSeries(points = 60, base = 10, noise = 3, spike = false) {
  return Array.from({ length: points }, (_, i) => {
    let v = base + (Math.random() - .5) * noise;
    if (spike && i > 40 && i < 48) v += noise * 3;
    return Math.max(0, v);
  });
}

// ═══════════════════════════════════════════
// CHART DATA GENERATION
// ═══════════════════════════════════════════

function generateChartData() {
  state.chartData = {
    throughput: {
      labels: Array.from({ length:60 }, (_,i) => i),
      in:  genTimeSeries(60, 9,  2),
      out: genTimeSeries(60, 8,  1.5),
      unit: 'Gbps',
    },
    latency: {
      labels: Array.from({ length:60 }, (_,i) => i),
      p50: genTimeSeries(60, 2.1, .5),
      p95: genTimeSeries(60, 4.2, 1, true),
      p99: genTimeSeries(60, 6.5, 1.5, true),
      unit: 'ms',
    },
    loss: {
      labels: Array.from({ length:60 }, (_,i) => i),
      avg: genTimeSeries(60, .03, .02),
      max: genTimeSeries(60, .08, .06),
      unit: '%',
    },
  };
}

// ═══════════════════════════════════════════
// CANVAS CHART
// ═══════════════════════════════════════════

function drawChart(canvasId, type) {
  const canvas = $(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width  = rect.width  * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  const W = rect.width, H = rect.height;
  const PAD = { top: 10, right: 10, bottom: 20, left: 0 };
  const w = W - PAD.left - PAD.right;
  const h = H - PAD.top  - PAD.bottom;

  ctx.clearRect(0, 0, W, H);

  const data = state.chartData[type];
  if (!data) return;

  const series = type === 'throughput' ? [
    { values: data.in,  color: '#5e6ad2', label: 'In',  fill: 'rgba(94,106,210,.12)'  },
    { values: data.out, color: '#22c55e', label: 'Out', fill: 'rgba(34,197,94,.08)'   },
  ] : type === 'latency' ? [
    { values: data.p50, color: '#22c55e', label: 'P50', fill: 'rgba(34,197,94,.06)'  },
    { values: data.p95, color: '#f59e0b', label: 'P95', fill: 'rgba(245,158,11,.10)' },
    { values: data.p99, color: '#ef4444', label: 'P99', fill: 'rgba(239,68,68,.08)'  },
  ] : [
    { values: data.avg, color: '#5e6ad2', label: 'Avg', fill: 'rgba(94,106,210,.12)' },
    { values: data.max, color: '#f59e0b', label: 'Max', fill: 'rgba(245,158,11,.10)' },
  ];

  const allVals = series.flatMap(s => s.values);
  const maxVal  = Math.max(...allVals) * 1.15 || 1;
  const n = series[0].values.length;

  const xOf = i => PAD.left + (i / (n - 1)) * w;
  const yOf = v => PAD.top  + h - (v / maxVal) * h;

  // grid lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.04)';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = PAD.top + (g / 4) * h;
    ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(W - PAD.right, y); ctx.stroke();
  }
  ctx.restore();

  // x-axis time labels
  ctx.save();
  ctx.fillStyle = 'rgba(160,160,176,.4)';
  ctx.font = '9px Berkeley Mono, monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 4; i++) {
    const idx = Math.round(i * (n - 1) / 4);
    const ago = Math.round((n - 1 - idx) * 15 / n);
    ctx.fillText(`${ago}m`, PAD.left + (idx / (n - 1)) * w, H - 4);
  }
  ctx.restore();

  // series (fill then stroke)
  series.forEach(s => {
    const vals = s.values;
    // fill
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(vals[0]));
    for (let i = 1; i < n; i++) {
      const x0 = xOf(i - 1), y0 = yOf(vals[i - 1]);
      const x1 = xOf(i),     y1 = yOf(vals[i]);
      const cx = (x0 + x1) / 2;
      ctx.bezierCurveTo(cx, y0, cx, y1, x1, y1);
    }
    ctx.lineTo(xOf(n - 1), yOf(0));
    ctx.lineTo(xOf(0), yOf(0));
    ctx.closePath();
    ctx.fillStyle = s.fill;
    ctx.fill();
    ctx.restore();

    // line
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.moveTo(xOf(0), yOf(vals[0]));
    for (let i = 1; i < n; i++) {
      const x0 = xOf(i - 1), y0 = yOf(vals[i - 1]);
      const x1 = xOf(i),     y1 = yOf(vals[i]);
      const cx = (x0 + x1) / 2;
      ctx.bezierCurveTo(cx, y0, cx, y1, x1, y1);
    }
    ctx.stroke();
    ctx.restore();
  });

  // stats
  const primary = series[series.length > 1 ? 1 : 0].values;
  const sorted  = [...primary].sort((a,b) => a - b);
  const p50     = sorted[Math.floor(sorted.length * .5)];
  const p95     = sorted[Math.floor(sorted.length * .95)];
  const max     = sorted[sorted.length - 1];
  const avg     = primary.reduce((s,v) => s+v,0) / primary.length;
  const u       = data.unit;
  $('#stat-p50').textContent = `${p50.toFixed(2)}${u}`;
  $('#stat-p95').textContent = `${p95.toFixed(2)}${u}`;
  $('#stat-max').textContent = `${max.toFixed(2)}${u}`;
  $('#stat-avg').textContent = `${avg.toFixed(2)}${u}`;
}

// ═══════════════════════════════════════════
// MINI SPARKLINE (for table)
// ═══════════════════════════════════════════

function sparklineSVG(values, color = '#5e6ad2', w = 48, h = 18) {
  if (!values || !values.length) return '<span style="color:var(--fg-subtle)">—</span>';
  const max = Math.max(...values) || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - (v / max) * h * .9 - 1;
    return `${x},${y}`;
  }).join(' ');
  return `<svg class="sparkline" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" stroke="${color}" stroke-width="1.3" fill="none" stroke-linejoin="round"/></svg>`;
}

// ═══════════════════════════════════════════
// TOPOLOGY CANVAS
// ═══════════════════════════════════════════

function drawTopology(canvasId, interactive = false) {
  const canvas = $(canvasId);
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  canvas.width  = rect.width  * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const W = rect.width, H = rect.height;

  // position nodes
  const nodes = TOPOLOGY_NODES.map(n => ({
    ...n, px: n.x * W, py: n.y * H,
  }));
  const nodeMap = {};
  nodes.forEach(n => nodeMap[n.id] = n);

  ctx.clearRect(0, 0, W, H);

  // links
  TOPOLOGY_LINKS.forEach(([a, b]) => {
    const na = nodeMap[a], nb = nodeMap[b];
    if (!na || !nb) return;
    const anyDead = na.status === 'off' || nb.status === 'off';
    const anyCrit = na.status === 'crit' || nb.status === 'crit';
    const anyWarn = na.status === 'warn' || nb.status === 'warn';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(na.px, na.py);
    ctx.lineTo(nb.px, nb.py);
    ctx.strokeStyle = anyDead ? 'rgba(51,51,64,.4)' : anyCrit ? 'rgba(239,68,68,.4)' : anyWarn ? 'rgba(245,158,11,.35)' : 'rgba(94,106,210,.25)';
    ctx.lineWidth = anyCrit ? 1.5 : 1;
    if (anyDead) ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.restore();
  });

  // nodes
  const R = interactive ? 10 : 7;
  nodes.forEach(n => {
    const col = statusColor(n.status);
    // glow
    if (n.status !== 'off') {
      const g = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, R * 2.5);
      g.addColorStop(0, col + '30');
      g.addColorStop(1, 'transparent');
      ctx.save();
      ctx.beginPath();
      ctx.arc(n.px, n.py, R * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    // circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(n.px, n.py, R, 0, Math.PI * 2);
    ctx.fillStyle = '#16161a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // label
    if (interactive || W > 300) {
      ctx.save();
      ctx.font = `${interactive ? 10 : 9}px DM Sans, sans-serif`;
      ctx.fillStyle = 'rgba(160,160,176,.8)';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.px, n.py + R + 11);
      ctx.restore();
    }
  });
}

// ═══════════════════════════════════════════
// RENDER INCIDENTS
// ═══════════════════════════════════════════

function renderIncidents(containerId, limit = 99) {
  const el = $(containerId);
  if (!el) return;
  const active = INCIDENTS.filter(i => i.status !== 'Resolved').slice(0, limit);
  el.innerHTML = active.map(inc => `
    <div class="incident-item" data-id="${inc.id}">
      <div class="incident-sev sev-${inc.sev}"></div>
      <div class="incident-info">
        <div class="incident-title">${inc.title}</div>
        <div class="incident-meta">${inc.id} · ${inc.device} · ${inc.status}</div>
      </div>
      <div class="incident-time">${inc.since}</div>
    </div>
  `).join('');

  $$('.incident-item', el).forEach(item => {
    item.addEventListener('click', () => {
      const inc = INCIDENTS.find(i => i.id === item.dataset.id);
      if (inc) openSlideoverIncident(inc);
    });
  });
}

function renderIncidentsFull() {
  const el = $('#incident-full-list');
  if (!el) return;
  el.innerHTML = INCIDENTS.map(inc => `
    <div class="incident-item" data-id="${inc.id}" style="border-bottom:1px solid var(--border)">
      <div class="incident-sev sev-${inc.sev}"></div>
      <div class="incident-info" style="flex:1">
        <div class="incident-title">${inc.title}</div>
        <div class="incident-meta">${inc.id} · ${inc.device} · <b style="color:var(--fg)">${inc.status}</b></div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="badge badge-${inc.sev === 'crit' ? 'crit' : inc.sev === 'warn' ? 'warn' : 'info'}">${inc.sev.toUpperCase()}</span>
        <div class="incident-time">${inc.since}</div>
      </div>
    </div>
  `).join('');
  $$('.incident-item', el).forEach(item => {
    item.addEventListener('click', () => {
      const inc = INCIDENTS.find(i => i.id === item.dataset.id);
      if (inc) openSlideoverIncident(inc);
    });
  });
}

// ═══════════════════════════════════════════
// ALERT STREAM
// ═══════════════════════════════════════════

function pushAlert() {
  if (state.alertsPaused) return;
  const pool  = ALERT_POOL;
  const entry = pool[Math.floor(Math.random() * pool.length)];
  const el    = $('#alert-stream');
  if (!el) return;

  const div = document.createElement('div');
  div.className = 'alert-entry';
  div.innerHTML = `
    <span class="alert-time">${now()}</span>
    <span class="alert-sev ${entry.sev}">${entry.sev.toUpperCase()}</span>
    <span class="alert-msg">${entry.msg}</span>
    <span class="alert-src">${entry.src}</span>
  `;
  el.insertBefore(div, el.firstChild);

  // trim to 30
  while (el.children.length > 30) el.removeChild(el.lastChild);

  // update badge
  if (entry.sev === 'crit' || entry.sev === 'warn') {
    const badge = $('#alert-badge');
    if (badge) badge.textContent = parseInt(badge.textContent || 0) + 1;
  }

  // full list
  state.alertFull.unshift({ time: now(), ...entry });
  if (state.alertFull.length > 200) state.alertFull.pop();
  renderAlertsFullList();
}

function renderAlertsFullList() {
  const el    = $('#alerts-full-list');
  if (!el) return;
  const sev   = $('#alert-severity-filter')?.value || 'all';
  const items = sev === 'all' ? state.alertFull : state.alertFull.filter(a => a.sev === sev);
  el.innerHTML = items.slice(0, 100).map(a => `
    <div class="alert-entry" style="padding:8px 16px;border-bottom:1px solid var(--border)">
      <span class="alert-time">${a.time}</span>
      <span class="alert-sev ${a.sev}">${a.sev.toUpperCase()}</span>
      <span class="alert-msg">${a.msg}</span>
      <span class="alert-src">${a.src}</span>
    </div>
  `).join('') || '<div style="padding:24px;text-align:center;color:var(--fg-muted)">No alerts matching filter.</div>';
}

// ═══════════════════════════════════════════
// SLO RENDER
// ═══════════════════════════════════════════

function renderSLO(containerId, full = false) {
  const el = $(containerId);
  if (!el) return;

  if (!full) {
    el.innerHTML = SLOS.map(s => {
      const ok      = s.invert ? s.current >= s.target : s.current >= s.target;
      const pct     = s.unit === '%' ? s.current : Math.min(100, (s.current / (s.target * 1.5)) * 100);
      const color   = ok ? 'var(--ok)' : s.current > s.target * .95 ? 'var(--warn)' : 'var(--crit)';
      return `
        <div class="slo-item">
          <div class="slo-name">${s.name}</div>
          <div class="slo-bar-wrap"><div class="slo-bar" style="width:${pct}%;background:${color}"></div></div>
          <div class="slo-pct" style="color:${color}">${s.current}${s.unit}</div>
        </div>`;
    }).join('');
  } else {
    el.innerHTML = SLOS.map(s => {
      const ok    = s.invert ? s.current >= s.target : s.current >= s.target;
      const color = ok ? 'var(--ok)' : s.current > s.target * .95 ? 'var(--warn)' : 'var(--crit)';
      return `
        <div class="slo-full-card">
          <div class="slo-full-name">${s.name}</div>
          <div class="slo-full-target">Target: ${s.target}${s.unit}</div>
          <div class="slo-big-pct" style="color:${color}">${s.current}${s.unit}</div>
          <div class="slo-trend" style="color:${ok?'var(--ok)':'var(--crit)'}">
            ${ok ? '↑ Meeting SLO' : '↓ Below SLO target'}
          </div>
        </div>`;
    }).join('');
  }
}

// ═══════════════════════════════════════════
// DEVICE TABLE
// ═══════════════════════════════════════════

let devSparklines = {};

function renderDeviceTable(containerId, tbodyId, filterQuery = '', full = false) {
  const tbody = $(tbodyId);
  if (!tbody) return;

  let devices = [...DEVICES];
  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    devices = devices.filter(d =>
      d.name.toLowerCase().includes(q) || d.ip.includes(q) || d.type.toLowerCase().includes(q)
    );
  }

  // sort
  const { col, asc } = state.tableSort;
  devices.sort((a, b) => {
    let va = a[col], vb = b[col];
    if (col === 'status') {
      const order = { crit:0, warn:1, off:2, ok:3 };
      va = order[va] ?? 9; vb = order[vb] ?? 9;
    }
    if (va == null) return 1;
    if (vb == null) return -1;
    return asc ? (va < vb ? -1 : va > vb ? 1 : 0) : (va > vb ? -1 : va < vb ? 1 : 0);
  });

  // gen sparklines per device
  devices.forEach(d => {
    if (!devSparklines[d.id]) {
      devSparklines[d.id] = genTimeSeries(20, d.latency || 1, (d.latency || 1) * .3);
    }
  });

  const extraCols = full ? `<td>${d.location}</td>` : '';

  tbody.innerHTML = devices.map(d => `
    <tr data-id="${d.id}">
      <td>${statusBadge(d.status)}</td>
      <td style="color:var(--fg);font-weight:500">${d.name}</td>
      <td class="mono" style="color:var(--fg-muted)">${d.ip}</td>
      <td style="color:var(--fg-2)">${d.type}</td>
      ${full ? `<td style="color:var(--fg-muted)">${d.location}</td>` : ''}
      <td>${fmtLatency(d.latency)}</td>
      <td>${fmtLoss(d.loss)}</td>
      <td>${fmtUptime(d.uptime)}</td>
      ${!full ? `<td>${sparklineSVG(devSparklines[d.id], d.status === 'ok' ? '#22c55e' : d.status === 'warn' ? '#f59e0b' : d.status === 'crit' ? '#ef4444' : '#333340')}</td>` : ''}
      ${full ? `<td class="mono" style="font-size:10px;color:var(--fg-muted)">${d.status === 'off' ? 'Unreachable' : '1m ago'}</td>` : ''}
    </tr>
  `).join('');

  $$('tr[data-id]', tbody).forEach(row => {
    row.addEventListener('click', () => {
      const dev = DEVICES.find(d => d.id === row.dataset.id);
      if (dev) openSlideoverDevice(dev);
    });
  });
}

// ═══════════════════════════════════════════
// SLIDE-OVER
// ═══════════════════════════════════════════

function openSlideover(title, bodyHTML) {
  $('#slideover-title').textContent = title;
  $('#slideover-body').innerHTML = bodyHTML;
  $('#slideover').classList.add('open');
  $('#slideover-backdrop').classList.add('open');
  state.slideover = true;
}
function closeSlideover() {
  $('#slideover').classList.remove('open');
  $('#slideover-backdrop').classList.remove('open');
  state.slideover = false;
}

function openSlideoverDevice(dev) {
  const spark = devSparklines[dev.id] || genTimeSeries(40, dev.latency || 1, .5);
  const canvasId = 'detail-canvas-' + dev.id;
  openSlideover(dev.name, `
    <div class="detail-section">
      <div class="detail-section-title">Status</div>
      <div style="margin-bottom:8px">${statusBadge(dev.status)}</div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Details</div>
      <div class="detail-row"><span class="detail-key">IP Address</span><span class="detail-val">${dev.ip}</span></div>
      <div class="detail-row"><span class="detail-key">Type</span><span class="detail-val">${dev.type}</span></div>
      <div class="detail-row"><span class="detail-key">Vendor</span><span class="detail-val">${dev.vendor}</span></div>
      <div class="detail-row"><span class="detail-key">Location</span><span class="detail-val">${dev.location}</span></div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Performance</div>
      <div class="detail-row"><span class="detail-key">Latency</span><span class="detail-val">${dev.latency != null ? dev.latency.toFixed(1)+'ms' : '—'}</span></div>
      <div class="detail-row"><span class="detail-key">Packet Loss</span><span class="detail-val">${dev.loss != null ? dev.loss.toFixed(2)+'%' : '—'}</span></div>
      <div class="detail-row"><span class="detail-key">Uptime</span><span class="detail-val">${dev.uptime ? dev.uptime.toFixed(2)+'%' : '—'}</span></div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Latency Trend</div>
      <canvas class="detail-canvas" id="${canvasId}"></canvas>
    </div>
  `);

  // draw mini chart
  requestAnimationFrame(() => {
    const canvas = $(`#${canvasId}`);
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width  * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width, H = rect.height;
    const vals = spark;
    const max  = Math.max(...vals) * 1.1 || 1;
    const n    = vals.length;
    const xOf  = i => (i / (n - 1)) * W;
    const yOf  = v => H - (v / max) * H * .85 - 4;
    const col  = statusColor(dev.status);

    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(vals[0]));
    for (let i = 1; i < n; i++) {
      const cx = (xOf(i - 1) + xOf(i)) / 2;
      ctx.bezierCurveTo(cx, yOf(vals[i-1]), cx, yOf(vals[i]), xOf(i), yOf(vals[i]));
    }
    ctx.lineTo(xOf(n-1), H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = col + '18';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(vals[0]));
    for (let i = 1; i < n; i++) {
      const cx = (xOf(i - 1) + xOf(i)) / 2;
      ctx.bezierCurveTo(cx, yOf(vals[i-1]), cx, yOf(vals[i]), xOf(i), yOf(vals[i]));
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
}

function openSlideoverIncident(inc) {
  openSlideover(inc.id, `
    <div class="detail-section">
      <div class="detail-section-title">Incident</div>
      <div style="font-size:14px;font-weight:600;color:var(--fg);margin-bottom:8px">${inc.title}</div>
      <div class="detail-row"><span class="detail-key">Severity</span><span class="badge badge-${inc.sev==='crit'?'crit':inc.sev==='warn'?'warn':'info'}">${inc.sev.toUpperCase()}</span></div>
      <div class="detail-row"><span class="detail-key">Status</span><span class="detail-val">${inc.status}</span></div>
      <div class="detail-row"><span class="detail-key">Device</span><span class="detail-val">${inc.device}</span></div>
      <div class="detail-row"><span class="detail-key">Since</span><span class="detail-val">${inc.since}</span></div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Actions</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button onclick="this.textContent='Acknowledged ✓';this.style.color='var(--ok)'" style="background:var(--bg-3);border:1px solid var(--border);color:var(--fg);padding:8px 12px;border-radius:var(--radius-sm);text-align:left;cursor:pointer;font-size:12.5px">Acknowledge</button>
        <button onclick="this.textContent='Escalated ✓';this.style.color='var(--warn)'" style="background:var(--bg-3);border:1px solid var(--border);color:var(--fg);padding:8px 12px;border-radius:var(--radius-sm);text-align:left;cursor:pointer;font-size:12.5px">Escalate</button>
        <button onclick="this.textContent='Resolved ✓';this.style.color='var(--ok)'" style="background:var(--bg-3);border:1px solid var(--border);color:var(--fg);padding:8px 12px;border-radius:var(--radius-sm);text-align:left;cursor:pointer;font-size:12.5px">Mark Resolved</button>
      </div>
    </div>
  `);
}

// ═══════════════════════════════════════════
// PULSE VIEW
// ═══════════════════════════════════════════

function renderPulse() {
  const el = $('#pulse-grid');
  if (!el) return;
  const metrics = [
    { label:'Throughput In',  value:'9.2',  unit:'Gbps', color:'#5e6ad2', spark: genTimeSeries(30, 9, 2) },
    { label:'Throughput Out', value:'8.1',  unit:'Gbps', color:'#22c55e', spark: genTimeSeries(30, 8, 1.5) },
    { label:'Latency P50',    value:'2.1',  unit:'ms',   color:'#22c55e', spark: genTimeSeries(30, 2.1, .3) },
    { label:'Latency P95',    value:'4.2',  unit:'ms',   color:'#f59e0b', spark: genTimeSeries(30, 4.2, 1, true) },
    { label:'Packet Loss Avg',value:'0.03', unit:'%',    color:'#5e6ad2', spark: genTimeSeries(30, .03, .02) },
    { label:'Error Rate',     value:'0.8',  unit:'%',    color:'#ef4444', spark: genTimeSeries(30, .8, .3) },
    { label:'Connections',    value:'18.4k',unit:'',     color:'#3b82f6', spark: genTimeSeries(30, 18400, 1200) },
    { label:'Retransmits',    value:'142',  unit:'/min', color:'#f59e0b', spark: genTimeSeries(30, 142, 30) },
  ];
  el.innerHTML = metrics.map((m, idx) => `
    <div class="pulse-card" style="animation-delay:${idx * 40}ms">
      <div class="pulse-label">${m.label}</div>
      <div class="pulse-value" style="color:${m.color}">${m.value}<span style="font-size:14px;font-weight:400;color:var(--fg-muted);margin-left:3px">${m.unit}</span></div>
      <div class="pulse-chart">${sparklineSVG(m.spark, m.color, 180, 28)}</div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════
// COMMAND PALETTE
// ═══════════════════════════════════════════

const CMD_ITEMS = [
  { label:'Go to Overview',    cat:'Navigate', action: () => switchView('overview')  },
  { label:'Go to Topology',    cat:'Navigate', action: () => switchView('topology')  },
  { label:'Go to Alerts',      cat:'Navigate', action: () => switchView('alerts')    },
  { label:'Go to Devices',     cat:'Navigate', action: () => switchView('devices')   },
  { label:'Go to Incidents',   cat:'Navigate', action: () => switchView('incidents') },
  { label:'Go to Pulse',       cat:'Navigate', action: () => switchView('pulse')     },
  { label:'Go to SLO / SLA',   cat:'Navigate', action: () => switchView('slo')       },
  { label:'Refresh Data',      cat:'Action',   action: () => refreshData()           },
  { label:'Acknowledge All',   cat:'Action',   action: () => alert('Acknowledged all alerts') },
  { label:'Pause Alert Stream',cat:'Action',   action: () => toggleAlertPause()      },
  ...DEVICES.map(d => ({ label: d.name + ' — ' + d.ip, cat:'Device', action: () => openSlideoverDevice(d) })),
];

let cmdSelected = 0;

function openCmdPalette() {
  state.cmdOpen = true;
  $('#cmd-backdrop').classList.add('open');
  $('#cmd-palette').classList.add('open');
  $('#cmd-input').value = '';
  renderCmdResults('');
  setTimeout(() => $('#cmd-input').focus(), 50);
}
function closeCmdPalette() {
  state.cmdOpen = false;
  $('#cmd-backdrop').classList.remove('open');
  $('#cmd-palette').classList.remove('open');
}
function renderCmdResults(q) {
  const items = q
    ? CMD_ITEMS.filter(i => i.label.toLowerCase().includes(q.toLowerCase()))
    : CMD_ITEMS.slice(0, 10);
  const el = $('#cmd-results');
  if (!items.length) {
    el.innerHTML = '<div class="cmd-section-label">No results</div>';
    return;
  }
  let cur = '';
  el.innerHTML = items.map((item, idx) => {
    let html = '';
    if (item.cat !== cur) {
      cur = item.cat;
      html += `<div class="cmd-section-label">${cur}</div>`;
    }
    html += `<div class="cmd-result-item ${idx===cmdSelected?'selected':''}" data-idx="${idx}">
      <svg width="13" height="13" viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" stroke-width="1" fill="none" opacity=".4"/></svg>
      <span class="cmd-result-label">${item.label}</span>
      <span class="cmd-result-cat">${item.cat}</span>
    </div>`;
    return html;
  }).join('');

  $$('.cmd-result-item', el).forEach(item => {
    item.addEventListener('click', () => {
      CMD_ITEMS[parseInt(item.dataset.idx)]?.action();
      closeCmdPalette();
    });
  });
}

// ═══════════════════════════════════════════
// VIEW SWITCHING
// ═══════════════════════════════════════════

const VIEW_TITLES = {
  overview: 'Overview', topology: 'Topology', alerts: 'Alerts',
  devices: 'Devices', incidents: 'Incidents', pulse: 'Pulse',
  slo: 'SLO / SLA', flows: 'Flows',
};

function switchView(name) {
  if (state.currentView === name) return;
  state.currentView = name;

  $$('.view').forEach(v => v.classList.remove('active'));
  $$('.nav-item').forEach(n => n.classList.remove('active'));

  const view = $(`#view-${name}`);
  if (view) view.classList.add('active');
  const navItem = $(`.nav-item[data-view="${name}"]`);
  if (navItem) navItem.classList.add('active');
  $('#page-title').textContent = VIEW_TITLES[name] || name;

  // lazy render
  requestAnimationFrame(() => {
    if (name === 'topology') { drawTopology('#topology-full-canvas', true); }
    if (name === 'alerts')   { renderAlertsFullList(); }
    if (name === 'devices')  { renderDeviceTable('device-full-table', 'device-full-tbody', '', true); }
    if (name === 'incidents'){ renderIncidentsFull(); }
    if (name === 'pulse')    { renderPulse(); }
    if (name === 'slo')      { renderSLO('#slo-full-grid', true); }
  });
}

// ═══════════════════════════════════════════
// REFRESH
// ═══════════════════════════════════════════

function refreshData() {
  generateChartData();
  drawChart('#metric-chart', state.currentChart);
  devSparklines = {};
  renderDeviceTable('#device-table', '#device-tbody', $('#table-filter')?.value || '');

  // spin icon
  const btn = $('#refresh-btn');
  btn.classList.add('spin');
  setTimeout(() => btn.classList.remove('spin'), 800);
}

function toggleAlertPause() {
  state.alertsPaused = !state.alertsPaused;
  const btn = $('#pause-alerts');
  if (btn) {
    btn.textContent = state.alertsPaused ? 'Resume' : 'Pause';
    btn.classList.toggle('paused', state.alertsPaused);
  }
}

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════

function init() {
  generateChartData();

  // initial renders
  renderIncidents('#incident-list', 3);
  renderSLO('#slo-list');
  renderDeviceTable('#device-table', '#device-tbody');

  // charts (after layout)
  requestAnimationFrame(() => {
    drawChart('#metric-chart', 'throughput');
    drawTopology('#topology-canvas');
  });

  // ─── NAV ───
  $$('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const view = item.dataset.view;
      if (view) switchView(view);
    });
  });

  // expand topology from overview card
  $('#expand-topology')?.addEventListener('click', () => switchView('topology'));

  // ─── SIDEBAR TOGGLE ───
  $('#sidebar-toggle').addEventListener('click', () => {
    $('#sidebar').classList.toggle('collapsed');
    $('#main').classList.toggle('expanded');
    setTimeout(() => {
      drawTopology('#topology-canvas');
      drawChart('#metric-chart', state.currentChart);
    }, 240);
  });

  // ─── TIME RANGE ───
  $$('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.timeRange = btn.dataset.range;
      generateChartData();
      drawChart('#metric-chart', state.currentChart);
    });
  });

  // ─── CHART TABS ───
  $$('.chart-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.chart-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.currentChart = tab.dataset.chart;
      drawChart('#metric-chart', state.currentChart);
    });
  });

  // ─── TABLE SORT ───
  $$('.data-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (state.tableSort.col === col) state.tableSort.asc = !state.tableSort.asc;
      else { state.tableSort.col = col; state.tableSort.asc = true; }
      renderDeviceTable('#device-table', '#device-tbody', $('#table-filter')?.value || '');
    });
  });

  // ─── TABLE FILTER ───
  $('#table-filter')?.addEventListener('input', e => {
    renderDeviceTable('#device-table', '#device-tbody', e.target.value);
  });
  $('#device-full-filter')?.addEventListener('input', e => {
    renderDeviceTable('device-full-table', 'device-full-tbody', e.target.value, true);
  });

  // ─── ALERT FILTER ───
  $('#alert-severity-filter')?.addEventListener('change', () => renderAlertsFullList());
  $('#ack-all-btn')?.addEventListener('click', () => {
    state.alertFull = [];
    renderAlertsFullList();
    const badge = $('#alert-badge');
    if (badge) badge.textContent = '0';
    $('#alert-stream').innerHTML = '';
  });

  // ─── PAUSE ALERTS ───
  $('#pause-alerts')?.addEventListener('click', toggleAlertPause);

  // ─── REFRESH BTN ───
  $('#refresh-btn').addEventListener('click', refreshData);

  // ─── SLIDE-OVER ───
  $('#slideover-close').addEventListener('click', closeSlideover);
  $('#slideover-backdrop').addEventListener('click', closeSlideover);

  // ─── COMMAND PALETTE ───
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      state.cmdOpen ? closeCmdPalette() : openCmdPalette();
    }
    if (e.key === 'Escape') {
      if (state.cmdOpen) closeCmdPalette();
      if (state.slideover) closeSlideover();
    }
    if (state.cmdOpen) {
      const items = $$('.cmd-result-item');
      if (e.key === 'ArrowDown') { cmdSelected = Math.min(cmdSelected + 1, items.length - 1); renderCmdResults($('#cmd-input').value); }
      if (e.key === 'ArrowUp')   { cmdSelected = Math.max(cmdSelected - 1, 0); renderCmdResults($('#cmd-input').value); }
      if (e.key === 'Enter' && items[cmdSelected]) items[cmdSelected].click();
    }
  });
  $('#cmd-input').addEventListener('input', e => { cmdSelected = 0; renderCmdResults(e.target.value); });
  $('#cmd-backdrop').addEventListener('click', closeCmdPalette);

  // search box opens cmd palette
  $('#search-input').addEventListener('focus', () => openCmdPalette());

  // ─── ALERT STREAM interval ───
  pushAlert();
  state.alertInterval = setInterval(pushAlert, 3500 + Math.random() * 2000);

  // ─── LIVE REFRESH chart data ───
  setInterval(() => {
    // append one new point, drop oldest
    const data = state.chartData;
    ['throughput','latency','loss'].forEach(type => {
      if (!data[type]) return;
      if (type === 'throughput') {
        data[type].in.push(Math.max(0, 9 + (Math.random()-.5)*2)); data[type].in.shift();
        data[type].out.push(Math.max(0, 8 + (Math.random()-.5)*1.5)); data[type].out.shift();
      } else if (type === 'latency') {
        ['p50','p95','p99'].forEach(k => { data[type][k].push(Math.max(0, data[type][k].at(-1) + (Math.random()-.5))); data[type][k].shift(); });
      } else {
        ['avg','max'].forEach(k => { data[type][k].push(Math.max(0, data[type][k].at(-1) + (Math.random()-.5)*.02)); data[type][k].shift(); });
      }
    });
    if (state.currentView === 'overview') drawChart('#metric-chart', state.currentChart);
  }, 2000);

  // ─── TOPOLOGY animate (full view) ───
  setInterval(() => {
    if (state.currentView === 'topology') drawTopology('#topology-full-canvas', true);
    else drawTopology('#topology-canvas');
  }, 4000);

  // resize
  window.addEventListener('resize', () => {
    drawTopology('#topology-canvas');
    drawChart('#metric-chart', state.currentChart);
    if (state.currentView === 'topology') drawTopology('#topology-full-canvas', true);
  });
}

document.addEventListener('DOMContentLoaded', init);
