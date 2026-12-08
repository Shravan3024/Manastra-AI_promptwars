const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', '..', 'client', 'src', 'index.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Find the old admin light mode section
const startMarker = 'ADMIN PORTAL \u2014 LIGHT MODE OVERRIDES';
const endMarker = '[data-theme="light"] .adm-loading { color: var(--on-surface-variant); }';

const startIdx = css.indexOf(startMarker);
if (startIdx === -1) {
  console.error('Start marker not found');
  process.exit(1);
}

// Find the comment start (3 lines before the marker text)
let sectionStart = css.lastIndexOf('/*', startIdx);

const endIdx = css.indexOf(endMarker, startIdx);
if (endIdx === -1) {
  console.error('End marker not found');
  process.exit(1);
}
const sectionEnd = endIdx + endMarker.length;

const newSection = `/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN PORTAL — LIGHT MODE OVERRIDES (Complete)
   ═══════════════════════════════════════════════════════════════════════════ */
[data-theme="light"] .adm-layout { background: #f4f6fb; }
[data-theme="light"] .adm-sidebar { background: rgba(255,255,255,0.92); backdrop-filter: blur(20px); border-right: 1px solid rgba(0,0,0,0.06); box-shadow: 2px 0 24px rgba(0,0,0,0.03); }
[data-theme="light"] .adm-sb-logo { border-bottom-color: rgba(0,0,0,0.06); }
[data-theme="light"] .adm-sb-logo-name { color: #111827; }
[data-theme="light"] .adm-sb-logo-badge { background: rgba(139,92,246,0.1); color: #6d28d9; }
[data-theme="light"] .adm-sb-item { color: #6b7280; }
[data-theme="light"] .adm-sb-item:hover { color: #111827; background: rgba(79,124,255,0.06); }
[data-theme="light"] .adm-sb-active { color: #4F7CFF !important; background: rgba(79,124,255,0.08) !important; }
[data-theme="light"] .adm-sb-bottom { border-top-color: rgba(0,0,0,0.06); }
[data-theme="light"] .adm-sb-uname { color: #111827; }
[data-theme="light"] .adm-sb-urole { color: #6b7280; }
[data-theme="light"] .adm-sb-collapse { background: #fff; border-color: rgba(0,0,0,0.1); color: #6b7280; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
[data-theme="light"] .adm-sb-collapse:hover { color: #111; border-color: #4F7CFF; }
/* Topbar */
[data-theme="light"] .adm-topbar { background: rgba(255,255,255,0.85); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(0,0,0,0.06); }
[data-theme="light"] .adm-topbar-title { color: #111827; }
[data-theme="light"] .adm-mobile-toggle { color: #111827; }
/* Cards */
[data-theme="light"] .adm-metric-card,
[data-theme="light"] .adm-chart-card,
[data-theme="light"] .adm-path-card { background: #ffffff; border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 2px 12px rgba(0,0,0,0.03); }
[data-theme="light"] .adm-metric-card:hover,
[data-theme="light"] .adm-chart-card:hover,
[data-theme="light"] .adm-path-card:hover { border-color: rgba(79,124,255,0.25); box-shadow: 0 6px 24px rgba(79,124,255,0.06); }
[data-theme="light"] .adm-mc-label { color: #6b7280; }
[data-theme="light"] .adm-mc-value { color: #111827; }
[data-theme="light"] .adm-mc-trend { color: #6b7280; }
[data-theme="light"] .adm-mc-glow { opacity: 0.05; }
[data-theme="light"] .adm-chart-card h3 { color: #111827; }
[data-theme="light"] .adm-chart-sub { color: #6b7280; }
[data-theme="light"] .adm-no-data { color: #9ca3af; }
[data-theme="light"] .adm-path-header h4 { color: #111827; }
/* Tables */
[data-theme="light"] .adm-table-wrap { background: #ffffff; border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 2px 12px rgba(0,0,0,0.03); }
[data-theme="light"] .adm-table th { color: #4F7CFF; border-bottom: 1px solid rgba(0,0,0,0.06); background: rgba(79,124,255,0.02); }
[data-theme="light"] .adm-table td { color: #111827; border-bottom: 1px solid rgba(0,0,0,0.04); }
[data-theme="light"] .adm-table-row:hover { background: rgba(79,124,255,0.03); }
[data-theme="light"] .adm-user-avatar { background: linear-gradient(135deg, rgba(79,124,255,0.12), rgba(139,92,246,0.12)); color: #4F7CFF; }
[data-theme="light"] .adm-cell-muted { color: #6b7280 !important; }
/* Page header & search */
[data-theme="light"] .adm-page-header h2 { color: #111827; }
[data-theme="light"] .adm-page-header p { color: #6b7280; }
[data-theme="light"] .adm-search-form input { background: #ffffff; border: 1px solid rgba(0,0,0,0.08); color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,0.03); }
[data-theme="light"] .adm-search-form input::placeholder { color: #9ca3af; }
[data-theme="light"] .adm-search-form input:focus { border-color: #4F7CFF; box-shadow: 0 0 0 3px rgba(79,124,255,0.08); }
[data-theme="light"] .adm-search-icon { color: #9ca3af; }
/* Insights */
[data-theme="light"] .adm-insight { color: #374151; }
[data-theme="light"] .adm-insight-success { background: rgba(5,150,105,0.06); border-color: rgba(5,150,105,0.12); color: #047857; }
[data-theme="light"] .adm-insight-warning { background: rgba(245,158,11,0.06); border-color: rgba(245,158,11,0.12); color: #b45309; }
[data-theme="light"] .adm-insight-alert { background: rgba(220,38,38,0.06); border-color: rgba(220,38,38,0.12); color: #b91c1c; }
/* Weakness / Activity */
[data-theme="light"] .adm-weak-rank { color: #6b7280; }
[data-theme="light"] .adm-weak-name { color: #111827; }
[data-theme="light"] .adm-weak-bar { background: rgba(0,0,0,0.05); }
[data-theme="light"] .adm-weak-count { color: #6b7280; }
[data-theme="light"] .adm-activity-item:hover { background: rgba(79,124,255,0.03); }
[data-theme="light"] .adm-act-avatar { background: rgba(79,124,255,0.08); color: #4F7CFF; }
[data-theme="light"] .adm-act-name { color: #111827; }
[data-theme="light"] .adm-act-detail { color: #6b7280; }
[data-theme="light"] .adm-pie-legend span { color: #6b7280; }
/* Inputs & buttons */
[data-theme="light"] .adm-input { background: #ffffff; border-color: rgba(0,0,0,0.08); color: #111827; }
[data-theme="light"] .adm-input::placeholder { color: #9ca3af; }
[data-theme="light"] .adm-input:focus { border-color: #4F7CFF; box-shadow: 0 0 0 3px rgba(79,124,255,0.08); }
[data-theme="light"] .adm-label { color: #6b7280; }
[data-theme="light"] .adm-btn-sm { background: rgba(79,124,255,0.06); color: #4F7CFF; border-color: rgba(79,124,255,0.15); }
[data-theme="light"] .adm-btn-sm:hover { background: rgba(79,124,255,0.12); color: #3b5bdb; }
[data-theme="light"] .adm-btn-sm.green { background: rgba(5,150,105,0.06); color: #047857; border-color: rgba(5,150,105,0.15); }
[data-theme="light"] .adm-btn-sm.red { background: rgba(220,38,38,0.06); color: #b91c1c; border-color: rgba(220,38,38,0.15); }
/* Drawer */
[data-theme="light"] .adm-drawer { background: #ffffff; border-left: 1px solid rgba(0,0,0,0.06); box-shadow: -8px 0 32px rgba(0,0,0,0.08); }
[data-theme="light"] .adm-drawer-close { color: #9ca3af; }
[data-theme="light"] .adm-drawer-header { border-bottom-color: rgba(0,0,0,0.06); }
[data-theme="light"] .adm-drawer-header h3 { color: #111827; }
[data-theme="light"] .adm-drawer-header p { color: #6b7280; }
[data-theme="light"] .adm-drawer-section h4 { color: #4F7CFF; }
[data-theme="light"] .adm-drawer-row { color: #374151; border-bottom-color: rgba(0,0,0,0.04); }
[data-theme="light"] .adm-flash { background: rgba(5,150,105,0.06); color: #047857; border-color: rgba(5,150,105,0.15); }
/* Pagination */
[data-theme="light"] .adm-pagination button { background: rgba(79,124,255,0.06); border-color: rgba(79,124,255,0.1); color: #4F7CFF; }
[data-theme="light"] .adm-pagination button:hover:not(:disabled) { background: rgba(79,124,255,0.12); }
[data-theme="light"] .adm-pagination span { color: #6b7280; }
/* Skeleton */
[data-theme="light"] .adm-skeleton { background: linear-gradient(90deg, rgba(0,0,0,0.03), rgba(0,0,0,0.06), rgba(0,0,0,0.03)); background-size: 200% 100%; }
/* Audit */
[data-theme="light"] .adm-audit-item { border-bottom-color: rgba(0,0,0,0.04); }
[data-theme="light"] .adm-audit-item::before { background: rgba(0,0,0,0.06); }
[data-theme="light"] .adm-audit-dot { background: rgba(79,124,255,0.06); }
[data-theme="light"] .adm-audit-action { color: #111827; }
[data-theme="light"] .adm-audit-target { color: #6b7280; }
[data-theme="light"] .adm-audit-details { color: #6b7280; }
[data-theme="light"] .adm-audit-meta { color: #9ca3af; }
[data-theme="light"] .adm-loading { color: #6b7280; }
[data-theme="light"] .adm-loading-spinner { border-color: rgba(79,124,255,0.12); border-top-color: #4F7CFF; }
/* Skills panel */
[data-theme="light"] .adm-skills-panel { border-top-color: rgba(0,0,0,0.06); }
[data-theme="light"] .adm-skill-row { color: #6b7280; border-bottom-color: rgba(0,0,0,0.04); }
[data-theme="light"] .adm-skill-name { color: #111827; }
/* Score / Diff badges */
[data-theme="light"] .adm-diff-badge.easy { color: #047857; background: rgba(5,150,105,0.08); }
[data-theme="light"] .adm-diff-badge.medium { color: #b45309; background: rgba(245,158,11,0.08); }
[data-theme="light"] .adm-diff-badge.hard { color: #b91c1c; background: rgba(220,38,38,0.08); }`;

css = css.substring(0, sectionStart) + newSection + css.substring(sectionEnd);
fs.writeFileSync(cssPath, css, 'utf8');
console.log('Admin light mode CSS updated successfully!');
