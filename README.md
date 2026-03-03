# NetPulse — Network Monitor Dashboard

A production-grade network monitoring dashboard built with vanilla HTML/CSS/JS. Design inspired by [Linear](https://linear.app) — dark, dense, fast.

![Overview](screenshot.png)

---

## Features

- **Live Overview** — KPI strip (uptime, latency, packet loss, throughput, incidents, devices)
- **Interactive Topology** — canvas-based network graph with node/link status colors
- **Real-time Alert Stream** — auto-push every 3–5s, pause/resume, severity filter
- **Performance Charts** — Throughput / Latency (P50/P95/P99) / Packet Loss with live updates
- **Incident Management** — acknowledge, escalate, resolve from slide-over panel
- **Device Table** — sortable, filterable, per-device sparklines
- **SLO / SLA Dashboard** — progress bars + full card grid
- **Pulse View** — 8 metric cards with mini sparklines
- **Command Palette** — `⌘K` to navigate, search devices, trigger actions
- **Slide-over Detail Panel** — device stats + latency chart, incident actions

![Topology](screenshot-topology.png)

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Vanilla HTML / CSS / JS (zero dependencies) |
| Charts | Canvas 2D API |
| Topology | Canvas 2D API |
| Fonts | DM Sans + Berkeley Mono (Google Fonts) |
| Data | Mock JSON (hardcoded) |

---

## Getting Started

```bash
# Clone
git clone https://github.com/trankong156/network-monitor-dashboard.git
cd network-monitor-dashboard

# Serve (any static server)
python3 -m http.server 8080
# then open http://localhost:8080
```

Or just open `index.html` directly in a browser — no build step needed.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open command palette |
| `Esc` | Close palette / slide-over |
| `↑ ↓` | Navigate command palette |
| `Enter` | Execute selected command |

---

## Project Structure

```
├── index.html   # App shell, layout, all views
├── style.css    # Design tokens, components, animations
└── script.js    # Mock data, charts, interactions, routing
```

---

## Views

| View | Description |
|---|---|
| Overview | KPI strip + topology mini + charts + incidents + alerts + SLO + device table |
| Topology | Full-screen interactive network graph |
| Alerts | Full alert log with severity filter + ack all |
| Devices | Complete device inventory table |
| Incidents | Incident list with detail slide-over |
| Pulse | Live metric cards with sparklines |
| SLO / SLA | Service level objective cards |
| Flows | NetFlow placeholder (connect collector to enable) |

---

## Screenshots

![Alerts](screenshot-alerts.png)
