/* ---------------- API helper ---------------- */
async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = sessionStorage.getItem('token');
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  
  const res = await fetch('/api' + path, {
    headers,
    ...opts
  });
  
  if (res.status === 401) {
    sessionStorage.clear();
    showLogin();
    throw new Error('Session expired. Please log in again.');
  }
  
  let data = null;
  try { data = await res.json(); } catch (e) { /* non-json (csv) handled by caller */ }
  if (!res.ok) throw new Error((data && data.error) || res.statusText);
  return data;
}
const get = p => api(p);
const post = (p, body) => api(p, { method: 'POST', body: JSON.stringify(body) });
const put = (p, body) => api(p, { method: 'PUT', body: JSON.stringify(body) });
const del = p => api(p, { method: 'DELETE' });

/* ---------------- Toasts ---------------- */
function toast(msg, type = 'success') {
  const c = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}
function safeRun(fn) {
  return async (...args) => {
    try { await fn(...args); } catch (e) { toast(e.message, 'error'); }
  };
}

/* ---------------- Minimal client-side PDF generator (no dependencies) ---------------- */
function makeSimplePdf(title, lines) {
  const esc = s => String(s).replace(/[()\\]/g, c => '\\' + c);
  let y = 760;
  let content = `BT /F1 16 Tf 50 ${y} Td (${esc(title)}) Tj ET\n`;
  y -= 30;
  content += 'BT /F1 10 Tf\n';
  lines.forEach(line => {
    content += `1 0 0 1 50 ${y} Tm (${esc(line)}) Tj\n`;
    y -= 14;
    if (y < 40) y = 40;
  });
  content += 'ET';
  const objs = [];
  objs.push('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj');
  objs.push('2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj');
  objs.push('3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj');
  objs.push('4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj');
  objs.push(`5 0 obj<</Length ${content.length}>>stream\n${content}\nendstream endobj`);
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach(o => { offsets.push(pdf.length); pdf += o + '\n'; });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach(off => { pdf += String(off).padStart(10, '0') + ' 00000 n \n'; });
  pdf += `trailer<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${xrefStart}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
function downloadCsvFromRows(rows, filename) {
  if (!rows.length) { toast('No rows to export', 'error'); return; }
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(',')].concat(
    rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(','))
  ).join('\n');
  downloadBlob(new Blob([csv], { type: 'text/csv' }), filename);
}

/* ---------------- Canvas Charts Library ---------------- */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width: rect.width, height: rect.height };
}

function donutChart(canvasId, value, label, color = '#3ecf6e') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 20;

  ctx.clearRect(0, 0, width, height);

  // Base ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#252a2f';
  ctx.stroke();

  // Active ring
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (value / 100) * 2 * Math.PI;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.lineWidth = 14;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Centered text
  ctx.fillStyle = '#e8e8e8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  ctx.font = '700 24px Inter';
  ctx.fillText(`${value}%`, cx, cy - 5);
  
  ctx.font = '500 11px Inter';
  ctx.fillStyle = '#9aa0a6';
  ctx.fillText(label, cx, cy + 18);
}

function barChart(canvasId, values, labels, color = '#4aa3ff') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  
  const paddingLeft = 100;
  const paddingRight = 45;
  const paddingTop = 20;
  const paddingBottom = 20;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  
  const barCount = values.length;
  if (barCount === 0) return;
  
  const barHeight = Math.min(24, chartHeight / (barCount * 1.5 || 1.5));
  const gap = barCount > 1 ? (chartHeight - (barHeight * barCount)) / (barCount - 1) : 0;
  const maxValue = Math.max(...values, 100);

  for (let i = 0; i < barCount; i++) {
    const val = values[i];
    const lbl = labels[i];
    const y = paddingTop + i * (barHeight + gap);
    const barWidth = (val / maxValue) * chartWidth;

    // Label
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '500 12px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, paddingLeft - 10, y + barHeight / 2);

    // Bar background
    ctx.fillStyle = '#252a2f';
    ctx.beginPath();
    ctx.roundRect(paddingLeft, y, chartWidth, barHeight, 4);
    ctx.fill();

    // Bar foreground
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(paddingLeft, y, barWidth, barHeight, 4);
    ctx.fill();

    // Value text
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '700 11px Inter';
    ctx.textAlign = 'left';
    ctx.fillText(val, paddingLeft + Math.max(5, barWidth + 5), y + barHeight / 2);
  }
}

function lineChart(canvasId, values, labels, color = '#ff6b6b') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const count = values.length;
  if (count === 0) return;

  const maxValue = Math.max(...values, 10);
  const minValue = 0;

  // Grid
  ctx.strokeStyle = '#2a2f34';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    const y = paddingTop + (chartHeight * i) / 4;
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    
    const val = Math.round(maxValue - ((maxValue - minValue) * i) / 4);
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '500 10px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(val, paddingLeft - 8, y);
  }
  ctx.stroke();

  const getCoords = (idx) => {
    const x = paddingLeft + (idx / (count - 1 || 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((values[idx] - minValue) / (maxValue - minValue)) * chartHeight;
    return { x, y };
  };

  // Line
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const { x, y } = getCoords(i);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Fill
  ctx.fillStyle = color + '22';
  ctx.beginPath();
  const first = getCoords(0);
  ctx.moveTo(first.x, paddingTop + chartHeight);
  ctx.lineTo(first.x, first.y);
  for (let i = 1; i < count; i++) {
    const { x, y } = getCoords(i);
    ctx.lineTo(x, y);
  }
  const last = getCoords(count - 1);
  ctx.lineTo(last.x, paddingTop + chartHeight);
  ctx.closePath();
  ctx.fill();

  // Points & labels
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const { x, y } = getCoords(i);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0b0d0f';
    ctx.stroke();

    ctx.fillStyle = '#9aa0a6';
    ctx.font = '500 10px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(labels[i], x, paddingTop + chartHeight + 8);
  }
}

/* ---------------- Auth Helpers ---------------- */
function showLogin() {
  document.getElementById('layout').style.display = 'none';
  document.getElementById('login-container').style.display = 'flex';
}
function hideLogin() {
  document.getElementById('login-container').style.display = 'none';
  document.getElementById('layout').style.display = 'flex';
}
function renderProfileCard() {
  const el = document.getElementById('user-profile');
  if (!el) return;
  
  const username = sessionStorage.getItem('username');
  const role = sessionStorage.getItem('role');
  const empId = sessionStorage.getItem('employeeId');
  const initials = username ? username.substring(0, 2).toUpperCase() : 'U';
  
  let html = `
    <div class="user-details">
      <div class="avatar">${initials}</div>
      <div class="info">
        <span class="name">${username}</span>
        <span class="role-pill">${role}</span>
      </div>
    </div>
  `;
  
  if (role === 'Employee' && empId) {
    const emp = EMPLOYEES.find(x => x.id === Number(empId));
    if (emp) {
      html += `
        <div class="metrics">
          <span>🏆 <b>${emp.xp || 0}</b> XP</span>
          <span>⭐ <b>${emp.points || 0}</b> Pts</span>
        </div>
      `;
    }
  }
  
  html += `
    <button class="logout-btn" id="logout-btn">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-log-out"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
      Sign Out
    </button>
  `;
  
  el.innerHTML = html;
  
  el.querySelector('#logout-btn').onclick = safeRun(async () => {
    try { await post('/auth/logout'); } catch(e) {}
    sessionStorage.clear();
    showLogin();
  });
}

/* ---------------- Small render helpers ---------------- */
function pill(text) {
  const cls = 'pill-' + String(text || '').toLowerCase().replace(/\s+/g, '');
  return `<span class="badge-pill ${cls}">${text}</span>`;
}
function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function table(headers, rows) {
  return `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
function fmtDate(d) { return d || '-'; }

let EMPLOYEES = [], DEPARTMENTS = [], CATEGORIES = [];
async function preloadRefData() {
  [EMPLOYEES, DEPARTMENTS, CATEGORIES] = await Promise.all([get('/employees'), get('/departments'), get('/categories')]);
}
function empName(id) { const e = EMPLOYEES.find(x => x.id === Number(id)); return e ? e.name : '#' + id; }
function deptName(id) { const d = DEPARTMENTS.find(x => x.id === Number(id)); return d ? d.name : (id ? '#' + id : '-'); }
function empOptions() {
  const role = sessionStorage.getItem('role');
  const empId = sessionStorage.getItem('employeeId');
  if (role === 'Employee' && empId) {
    const e = EMPLOYEES.find(x => x.id === Number(empId));
    return e ? `<option value="${e.id}">${e.name}</option>` : '';
  }
  return EMPLOYEES.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
}
function deptOptions(includeNone = true) {
  return (includeNone ? '<option value="">-- none --</option>' : '') +
    DEPARTMENTS.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
}

/* ---------------- Navigation model ---------------- */
const NAV = {
  dashboard: { label: 'Dashboard', icon: '📊', subs: [] },
  environmental: { label: 'Environmental', icon: '🌿', color: '#3ecf6e', subs: ['Emission Factors', 'Product ESG Profiles', 'Carbon Transactions', 'Environmental Goals'] },
  social: { label: 'Social', icon: '🤝', color: '#4aa3ff', subs: ['CSR Activities', 'Employee Participation', 'Diversity Dashboard', 'Training Completion'] },
  governance: { label: 'Governance', icon: '🏛️', color: '#b07bff', subs: ['Policies', 'Policy Acknowledgements', 'Audits', 'Compliance Issues'] },
  gamification: { label: 'Gamification', icon: '🎮', color: '#ff9633', subs: ['Challenges', 'Challenge Participation', 'Badges', 'Rewards', 'Leaderboard'] },
  reports: { label: 'Reports', icon: '📈', subs: ['Environmental Report', 'Social Report', 'Governance Report', 'ESG Summary', 'Custom Report Builder'] },
  settings: { label: 'Settings', icon: '⚙️', subs: ['Departments', 'Categories', 'ESG Configuration', 'Notification Settings'] }
};

let state = { tab: 'dashboard', sub: null };

function buildSidebar() {
  const nav = document.getElementById('sidenav');
  nav.innerHTML = '';
  const role = sessionStorage.getItem('role');
  Object.entries(NAV).forEach(([key, cfg]) => {
    if (key === 'settings' && role === 'Employee') return;
    
    const section = document.createElement('div');
    section.className = 'section';
    const title = document.createElement('div');
    title.className = 'section-title';
    title.innerHTML = `${cfg.icon} ${cfg.label}`;
    title.onclick = () => switchTab(key, cfg.subs[0] || null);
    section.appendChild(title);
    if (cfg.subs.length) {
      const sub = document.createElement('div');
      sub.className = 'sub';
      cfg.subs.forEach(s => {
        const a = document.createElement('a');
        a.textContent = s;
        a.onclick = () => switchTab(key, s);
        a.dataset.tab = key; a.dataset.sub = s;
        sub.appendChild(a);
      });
      section.appendChild(sub);
    }
    nav.appendChild(section);
  });
}

function buildTopTabs() {
  const bar = document.getElementById('mainTabs');
  bar.innerHTML = '';
  const role = sessionStorage.getItem('role');
  Object.entries(NAV).forEach(([key, cfg]) => {
    if (key === 'settings' && role === 'Employee') return;
    
    const btn = document.createElement('button');
    btn.textContent = cfg.label;
    btn.onclick = () => switchTab(key, cfg.subs[0] || null);
    btn.dataset.tab = key;
    bar.appendChild(btn);
  });
}

function switchTab(tab, sub) {
  state.tab = tab; state.sub = sub;
  document.getElementById('pageTitle').textContent = NAV[tab].label + (sub ? ': ' + sub : '');
  document.getElementById('appbar').textContent = 'EcoSphere: ' + NAV[tab].label;
  document.querySelectorAll('#mainTabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('#sidenav a').forEach(a => a.classList.toggle('active', a.dataset.tab === tab && a.dataset.sub === sub));
  document.documentElement.style.setProperty('--accent', NAV[tab].color || '#4aa3ff');
  render();
}

async function render() {
  const content = document.getElementById('content');
  content.innerHTML = '<p class="muted">Loading...</p>';
  try {
    await preloadRefData();
    const renderers = {
      dashboard: renderDashboard,
      environmental: renderEnvironmental,
      social: renderSocial,
      governance: renderGovernance,
      gamification: renderGamification,
      reports: renderReports,
      settings: renderSettings
    };
    const html = await renderers[state.tab](state.sub);
    content.innerHTML = '';
    content.appendChild(html);
  } catch (e) {
    content.innerHTML = `<div class="card">Error: ${e.message}</div>`;
  }
}

/* ================= DASHBOARD ================= */
async function renderDashboard() {
  const [dash] = await Promise.all([get('/dashboard')]);
  const s = dash.scores;
  const isAdmin = sessionStorage.getItem('role') === 'Admin';
  
  const wrap = el(`<div>
    <div class="grid cols-4">
      <div class="kpi env"><div class="label">Environmental Score</div><div class="value">${s.environmental}/100</div></div>
      <div class="kpi soc"><div class="label">Social Score</div><div class="value">${s.social}/100</div></div>
      <div class="kpi gov"><div class="label">Governance Score</div><div class="value">${s.governance}/100</div></div>
      <div class="kpi overall"><div class="label">Overall ESG Score</div><div class="value">${s.overall}/100</div></div>
    </div>
    
    <div class="grid cols-3" style="margin-top: 16px;">
      <div class="card" style="text-align: center;">
        <h3>📊 Overall ESG Score</h3>
        <div class="chart-container" style="height: 180px;">
          <canvas id="overallEsgChart" class="chart-canvas"></canvas>
        </div>
      </div>
      <div class="card">
        <h3>🌱 Carbon Emissions Trend</h3>
        <div class="chart-container" style="height: 180px;">
          <canvas id="carbonTrendChart" class="chart-canvas"></canvas>
        </div>
      </div>
      <div class="card">
        <h3>🏆 Department Rankings</h3>
        <div class="chart-container" style="height: 180px;">
          <canvas id="deptRankingChart" class="chart-canvas"></canvas>
        </div>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>🏆 Department ESG Details</h3>
        ${table(['Department', 'Env', 'Soc', 'Gov', 'Total Score'], dash.departmentRanking.map(d => `<tr><td>${d.name || '#' + d.departmentId}</td><td>${d.environmentalScore}</td><td>${d.socialScore}</td><td>${d.governanceScore}</td><td>${d.totalScore}</td></tr>`))}
      </div>
      <div class="card">
        <h3>🕒 Recent Activity</h3>
        <ul>${dash.recentActivity.map(r => `<li class="small">${fmtDate(r.date)} — ${r.text}</li>`).join('') || '<li class="muted">No recent activity</li>'}</ul>
      </div>
    </div>
    
    ${isAdmin ? `
    <div class="card">
      <h3>⚡ Quick Actions</h3>
      <button class="btn env" id="qaLogCarbon">+ Log Carbon Data</button>
      <button class="btn primary" id="qaViewReports">📄 View Reports</button>
      <span class="muted small" style="margin-left:12px;">Open compliance issues: ${dash.openComplianceIssues} · Active challenges: ${dash.activeChallenges}</span>
      <div id="qaForm"></div>
    </div>
    ` : `
    <div class="card" style="text-align: center;">
      <h3>🎮 Challenge Yourself!</h3>
      <p class="muted">Participate in ESG challenges and CSR activities to earn points and badges!</p>
      <button class="btn game" id="qaStartChallenge">🏁 Go to Challenges</button>
    </div>
    `}
  </div>`);

  setTimeout(() => {
    donutChart('overallEsgChart', s.overall, 'Overall Score', '#4aa3ff');
    
    const trendValues = dash.carbonTrend ? dash.carbonTrend.map(t => t.co2) : [100, 150, 80, 200, 180, 250];
    const trendLabels = dash.carbonTrend ? dash.carbonTrend.map(t => t.label) : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    lineChart('carbonTrendChart', trendValues, trendLabels, '#ff6b6b');
    
    const rankValues = dash.departmentRanking.map(d => d.totalScore);
    const rankLabels = dash.departmentRanking.map(d => d.name || '#' + d.departmentId);
    barChart('deptRankingChart', rankValues, rankLabels, '#3ecf6e');
  }, 50);

  if (isAdmin) {
    wrap.querySelector('#qaViewReports').onclick = () => switchTab('reports', 'ESG Summary');
    wrap.querySelector('#qaLogCarbon').onclick = async () => {
      const factors = await get('/emissionFactors');
      const formHost = wrap.querySelector('#qaForm');
      formHost.innerHTML = '';
      formHost.appendChild(el(`<div class="form-row" style="margin-top:12px;">
        <label>Source Type<select id="qaSource"><option>Purchase</option><option>Manufacturing</option><option>Expense</option><option>Fleet</option></select></label>
        <label>Department<select id="qaDept">${deptOptions(false)}</select></label>
        <label>Emission Factor<select id="qaFactor">${factors.map(f => `<option value="${f.id}">${f.name} (${f.co2PerUnit}/${f.unit})</option>`).join('')}</select></label>
        <label>Quantity<input id="qaQty" type="number" value="10" /></label>
        <label>Reference<input id="qaRef" placeholder="e.g. PO-1044" /></label>
        <label>&nbsp;<button class="btn env" id="qaSubmit">Save</button></label>
      </div>`));
      formHost.querySelector('#qaSubmit').onclick = safeRun(async () => {
        await post('/business-operations', {
          sourceType: formHost.querySelector('#qaSource').value,
          departmentId: Number(formHost.querySelector('#qaDept').value),
          emissionFactorId: Number(formHost.querySelector('#qaFactor').value),
          quantity: Number(formHost.querySelector('#qaQty').value),
          sourceRef: formHost.querySelector('#qaRef').value
        });
        toast('Carbon transaction logged (auto emission calc applied if enabled)');
        render();
      });
    };
  } else {
    wrap.querySelector('#qaStartChallenge').onclick = () => switchTab('gamification', 'Challenges');
  }
  
  return wrap;
}

/* ================= ENVIRONMENTAL ================= */
async function renderEnvironmental(sub) {
  sub = sub || 'Emission Factors';
  const wrap = el(`<div><div class="subtabs" id="envSub"></div><div id="envBody"></div></div>`);
  const subBar = wrap.querySelector('#envSub');
  NAV.environmental.subs.forEach(s => {
    const b = document.createElement('button');
    b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('environmental', s);
    subBar.appendChild(b);
  });
  const body = wrap.querySelector('#envBody');
  const isAdmin = sessionStorage.getItem('role') === 'Admin';

  if (sub === 'Emission Factors') {
    const rows = await get('/emissionFactors');
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Emission Factors</h3></div>
      ${table(['Name', 'Category', 'Unit', 'CO2 / Unit', ...(isAdmin ? [''] : [])], rows.map(r => `<tr><td>${r.name}</td><td>${r.category}</td><td>${r.unit}</td><td>${r.co2PerUnit}</td>
        ${isAdmin ? `<td><button class="btn danger small" data-del="${r.id}">Delete</button></td>` : ''}</tr>`))}
      ${isAdmin ? `
      <div class="form-row" style="margin-top:10px;">
        <label>Name<input id="efName" /></label>
        <label>Category<input id="efCat" placeholder="Fleet / Manufacturing..." /></label>
        <label>Unit<input id="efUnit" placeholder="litre / kWh" /></label>
        <label>CO2 per Unit<input id="efCo2" type="number" step="0.01" /></label>
        <label>&nbsp;<button class="btn env" id="efAdd">+ Add Factor</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/emissionFactors/' + b.dataset.del); render(); }));
      body.querySelector('#efAdd').onclick = safeRun(async () => {
        await post('/emissionFactors', {
          name: body.querySelector('#efName').value, category: body.querySelector('#efCat').value,
          unit: body.querySelector('#efUnit').value, co2PerUnit: Number(body.querySelector('#efCo2').value)
        });
        toast('Emission factor added'); render();
      });
    }
  }

  if (sub === 'Product ESG Profiles') {
    const rows = await get('/productEsgProfiles');
    body.appendChild(el(`<div class="card">
      <h3>Product ESG Profiles</h3>
      ${table(['Product', 'Category', 'CO2 / Unit', 'Notes', ...(isAdmin ? [''] : [])], rows.map(r => `<tr><td>${r.productName}</td><td>${r.category}</td><td>${r.co2PerUnit}</td><td>${r.notes || ''}</td>
        ${isAdmin ? `<td><button class="btn danger small" data-del="${r.id}">Delete</button></td>` : ''}</tr>`))}
      ${isAdmin ? `
      <div class="form-row" style="margin-top:10px;">
        <label>Product Name<input id="pName" /></label>
        <label>Category<input id="pCat" /></label>
        <label>CO2 / Unit<input id="pCo2" type="number" step="0.01" /></label>
        <label>Notes<input id="pNotes" /></label>
        <label>&nbsp;<button class="btn env" id="pAdd">+ Add Profile</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/productEsgProfiles/' + b.dataset.del); render(); }));
      body.querySelector('#pAdd').onclick = safeRun(async () => {
        await post('/productEsgProfiles', {
          productName: body.querySelector('#pName').value, category: body.querySelector('#pCat').value,
          co2PerUnit: Number(body.querySelector('#pCo2').value), notes: body.querySelector('#pNotes').value
        });
        toast('Product ESG profile added'); render();
      });
    }
  }

  if (sub === 'Carbon Transactions') {
    const rows = await get('/carbonTransactions');
    body.appendChild(el(`<div class="card">
      <h3>Carbon Transactions</h3>
      <p class="muted small">Auto-generated transactions come from Purchase / Manufacturing / Expense / Fleet operations via the "Log Carbon Data" quick action or the business-operations API, using the linked Emission Factor.</p>
      ${table(['Department', 'Source', 'Reference', 'Quantity', 'CO2 (t/kg)', 'Date', 'Auto?'], rows.map(r => `<tr><td>${deptName(r.departmentId)}</td><td>${r.sourceType}</td><td>${r.sourceRef || '-'}</td><td>${r.quantity}</td><td>${r.co2Amount}</td><td>${r.date}</td><td>${r.autoGenerated ? '✅' : '—'}</td></tr>`))}
    </div>`));
  }

  if (sub === 'Environmental Goals') {
    const rows = await get('/environmentalGoals');
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Environmental Goals</h3>${isAdmin ? '<button class="btn env" id="egAddBtn">+ New Goal</button>' : ''}</div>
      ${table(['Name', 'Department', 'Target CO2', 'Current CO2', 'Progress', 'Deadline', 'Status', ...(isAdmin ? [''] : [])], rows.map(r => {
        const baseline = r.targetCo2 * 2;
        const pct = r.targetCo2 > 0 ? Math.max(0, Math.min(100, Math.round(((baseline - r.currentCo2) / (baseline - r.targetCo2)) * 100))) : 0;
        return `<tr><td>${r.name}</td><td>${deptName(r.departmentId)}</td><td>${r.targetCo2}t</td><td>${r.currentCo2}t</td>
        <td><span class="progress-bar"><div style="width:${pct}%"></div></span> ${pct}%</td>
        <td>${r.deadline}</td><td>${pill(r.status)}</td>${isAdmin ? `<td><button class="btn danger small" data-del="${r.id}">Delete</button></td>` : ''}</tr>`;
      }))}
      ${isAdmin ? `
      <div class="form-row" id="egForm" style="display:none;margin-top:10px;">
        <label>Name<input id="egName" /></label>
        <label>Department<select id="egDept">${deptOptions(false)}</select></label>
        <label>Target CO2 (t)<input id="egTarget" type="number" /></label>
        <label>Current CO2 (t)<input id="egCurrent" type="number" /></label>
        <label>Deadline<input id="egDeadline" type="date" /></label>
        <label>Status<select id="egStatus"><option>Active</option><option>On Track</option><option>At Risk</option><option>Completed</option></select></label>
        <label>&nbsp;<button class="btn env" id="egSave">Save Goal</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/environmentalGoals/' + b.dataset.del); render(); }));
      body.querySelector('#egAddBtn').onclick = () => body.querySelector('#egForm').style.display = 'flex';
      body.querySelector('#egSave').onclick = safeRun(async () => {
        await post('/environmentalGoals', {
          name: body.querySelector('#egName').value, departmentId: Number(body.querySelector('#egDept').value),
          targetCo2: Number(body.querySelector('#egTarget').value), currentCo2: Number(body.querySelector('#egCurrent').value),
          deadline: body.querySelector('#egDeadline').value, status: body.querySelector('#egStatus').value
        });
        toast('Goal created'); render();
      });
    }
  }
  return wrap;
}

/* ================= SOCIAL ================= */
async function renderSocial(sub) {
  sub = sub || 'CSR Activities';
  const wrap = el(`<div><div class="subtabs" id="socSub"></div><div id="socBody"></div></div>`);
  const subBar = wrap.querySelector('#socSub');
  NAV.social.subs.forEach(s => {
    const b = document.createElement('button'); b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('social', s); subBar.appendChild(b);
  });
  const body = wrap.querySelector('#socBody');
  const isAdmin = sessionStorage.getItem('role') === 'Admin';

  if (sub === 'CSR Activities') {
    const [rows, cfg] = await Promise.all([get('/csrActivities'), get('/config')]);
    const cards = rows.map(r => `<div class="card">
      <h3>${r.title}</h3>
      <p class="small muted">${r.description || ''}</p>
      <p class="small">${pill(r.status)} ${r.evidenceRequired ? '<span class="small muted">· Evidence Required</span>' : '<span class="small muted">· Open</span>'}</p>
      <select data-join-emp="${r.id}" style="margin-bottom:6px;">${empOptions()}</select>
      <button class="btn primary" data-join="${r.id}">Join</button>
    </div>`).join('');
    
    body.appendChild(el(`<div>
      <div class="grid cols-3">${cards}</div>
      ${isAdmin ? `
      <div class="card">
        <div class="flex-between"><h3>+ New CSR Activity</h3></div>
        <div class="form-row">
          <label>Title<input id="csrTitle" /></label>
          <label>Category<select id="csrCat">${CATEGORIES.filter(c=>c.type==='CSR Activity').map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
          <label>Description<input id="csrDesc" /></label>
          <label>Date<input id="csrDate" type="date" /></label>
          <label>Evidence Required?<select id="csrEv"><option value="true">Yes</option><option value="false">No</option></select></label>
          <label>&nbsp;<button class="btn primary" id="csrAdd">+ New Activity</button></label>
        </div>
      </div>` : ''}
    </div>`));
    
    body.querySelectorAll('[data-join]').forEach(b => b.onclick = safeRun(async () => {
      const empSel = body.querySelector(`[data-join-emp="${b.dataset.join}"]`);
      await post('/employeeParticipations', { employeeId: Number(empSel.value), activityId: Number(b.dataset.join), pointsEarned: 50, completionDate: new Date().toISOString().slice(0,10) });
      toast('Joined activity — pending approval'); render();
    }));
    
    if (isAdmin) {
      body.querySelector('#csrAdd').onclick = safeRun(async () => {
        await post('/csrActivities', {
          title: body.querySelector('#csrTitle').value, categoryId: Number(body.querySelector('#csrCat').value),
          description: body.querySelector('#csrDesc').value, date: body.querySelector('#csrDate').value,
          evidenceRequired: body.querySelector('#csrEv').value === 'true', status: 'Open'
        });
        toast('CSR activity created'); render();
      });
    }
  }

  if (sub === 'Employee Participation') {
    const [rows, activities] = await Promise.all([get('/employeeParticipations'), get('/csrActivities')]);
    const actName = id => (activities.find(a => a.id === id) || {}).title || '#' + id;
    body.appendChild(el(`<div class="card">
      <h3>Employee Participation: approval queue</h3>
      ${table(['Employee', 'Activity', 'Proof', 'Points', 'Approval', ...(isAdmin ? ['Actions'] : [])], rows.map(r => `<tr>
        <td>${empName(r.employeeId)}</td><td>${actName(r.activityId)}</td><td>${r.proof || '<span class="muted">none</span>'}</td>
        <td>${r.pointsEarned}</td><td>${pill(r.approvalStatus)}</td>
        ${isAdmin ? `<td>${r.approvalStatus === 'Pending' ? `<button class="btn env small" data-appr="${r.id}">Approve</button><button class="btn danger small" data-rej="${r.id}">Reject</button>` : ''}</td>` : ''}
      </tr>`))}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-appr]').forEach(b => b.onclick = safeRun(async () => { await put(`/employeeParticipations/${b.dataset.appr}/decision`, { approvalStatus: 'Approved' }); toast('Approved'); render(); }));
      body.querySelectorAll('[data-rej]').forEach(b => b.onclick = safeRun(async () => { await put(`/employeeParticipations/${b.dataset.rej}/decision`, { approvalStatus: 'Rejected' }); toast('Rejected'); render(); }));
    }
  }

  if (sub === 'Diversity Dashboard') {
    const divMetrics = await get('/diversityMetrics');
    
    const cardEl = el(`<div>
      <div class="grid cols-3">
        <div class="card" style="text-align: center;">
          <h3>🤝 Gender Mix</h3>
          <div class="chart-container" style="height: 180px;">
            <canvas id="genderMixChart" class="chart-canvas"></canvas>
          </div>
        </div>
        <div class="card" style="text-align: center;">
          <h3>🕒 Age Profile</h3>
          <div class="chart-container" style="height: 180px;">
            <canvas id="ageProfileChart" class="chart-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <h3>💼 Diversity Mix by Dept</h3>
          <div style="max-height: 180px; overflow-y: auto;">
            ${table(['Dept', 'Male', 'Female'], divMetrics.departmentGenderMix.map(d => `<tr><td>${d.name}</td><td>${d.mix.Male}</td><td>${d.mix.Female}</td></tr>`))}
          </div>
        </div>
      </div>
      <div class="card">
        <h3>👥 Employees Directory</h3>
        ${table(['Name', 'Email', 'Department', 'Gender', 'Age', 'XP'], EMPLOYEES.map(e => `<tr><td>${e.name}</td><td>${e.email}</td><td>${deptName(e.departmentId)}</td><td>${e.gender || '-'}</td><td>${e.age || '-'}</td><td>${e.xp || 0}</td></tr>`))}
      </div>
    </div>`);
    
    body.appendChild(cardEl);
    
    setTimeout(() => {
      const genderVals = divMetrics.genderDistribution.map(g => g.count);
      const genderLbls = divMetrics.genderDistribution.map(g => g.gender);
      barChart('genderMixChart', genderVals, genderLbls, '#b07bff');
      
      const ageVals = divMetrics.ageDistribution.map(a => a.count);
      const ageLbls = divMetrics.ageDistribution.map(a => a.group);
      barChart('ageProfileChart', ageVals, ageLbls, '#ff9633');
    }, 50);
  }

  if (sub === 'Training Completion') {
    const role = sessionStorage.getItem('role');
    const empId = sessionStorage.getItem('employeeId');
    
    const [stats, programs, records] = await Promise.all([
      get('/trainingCompletion'),
      get('/trainingPrograms'),
      get('/trainingRecords')
    ]);
    
    const container = el(`<div></div>`);
    
    if (isAdmin) {
      const dashboard = el(`<div>
        <div class="grid cols-2">
          <div class="card" style="text-align: center;">
            <h3>🎓 Completion rate by Program</h3>
            <div class="chart-container" style="height: 180px;">
              <canvas id="progCompletionChart" class="chart-canvas"></canvas>
            </div>
          </div>
          <div class="card" style="text-align: center;">
            <h3>🏛 Completion rate by Dept</h3>
            <div class="chart-container" style="height: 180px;">
              <canvas id="deptCompletionChart" class="chart-canvas"></canvas>
            </div>
          </div>
        </div>
        
        <div class="card">
          <h3>📋 Assigned Training Log</h3>
          <div style="overflow-x: auto;">
            ${table(['Employee', 'Program', 'Due Date', 'Status', 'Completed Date'], records.map(r => {
              const prog = programs.find(p => p.id === r.trainingProgramId) || {};
              return `<tr>
                <td>${empName(r.employeeId)}</td>
                <td>${prog.name || '#' + r.trainingProgramId}</td>
                <td>${fmtDate(prog.dueDate)}</td>
                <td>${pill(r.status)}</td>
                <td>${fmtDate(r.completionDate)}</td>
              </tr>`;
            }))}
          </div>
        </div>
        
        <div class="grid cols-2">
          <div class="card">
            <h3>➕ Assign Training Program</h3>
            <div class="form-row">
              <label>Employee<select id="assignEmp">${empOptions()}</select></label>
              <label>Program<select id="assignProg">${programs.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
              <label>&nbsp;<button class="btn primary" id="btnAssign">Assign</button></label>
            </div>
          </div>
          
          <div class="card">
            <h3>📚 Create Training Program</h3>
            <div class="form-row">
              <label>Name<input id="tpName" placeholder="e.g. Health & Safety" /></label>
              <label>Description<input id="tpDesc" /></label>
              <label>Mandatory<select id="tpMandatory"><option value="true">Yes</option><option value="false">No</option></select></label>
              <label>Due Date<input id="tpDue" type="date" /></label>
              <label>&nbsp;<button class="btn primary" id="btnCreateProg">+ Create</button></label>
            </div>
          </div>
        </div>
      </div>`);
      
      container.appendChild(dashboard);
      
      dashboard.querySelector('#btnAssign').onclick = safeRun(async () => {
        const employeeId = Number(dashboard.querySelector('#assignEmp').value);
        const trainingProgramId = Number(dashboard.querySelector('#assignProg').value);
        
        const exists = records.some(r => r.employeeId === employeeId && r.trainingProgramId === trainingProgramId);
        if (exists) throw new Error('Training program already assigned to this employee.');
        
        await post('/trainingRecords', { employeeId, trainingProgramId, status: 'Assigned', completionDate: null });
        toast('Training assigned successfully.');
        render();
      });
      
      dashboard.querySelector('#btnCreateProg').onclick = safeRun(async () => {
        const name = dashboard.querySelector('#tpName').value.trim();
        const description = dashboard.querySelector('#tpDesc').value.trim();
        const mandatory = dashboard.querySelector('#tpMandatory').value === 'true';
        const dueDate = dashboard.querySelector('#tpDue').value;
        if (!name || !dueDate) throw new Error('Name and Due Date are required.');
        
        await post('/trainingPrograms', { name, description, mandatory, dueDate, status: 'Active' });
        toast('Training program created.');
        render();
      });
      
      setTimeout(() => {
        const progVals = stats.byProgram.map(p => p.completionRate);
        const progLbls = stats.byProgram.map(p => p.name);
        barChart('progCompletionChart', progVals, progLbls, '#3ecf6e');
        
        const deptVals = stats.byDepartment.map(d => d.completionRate);
        const deptLbls = stats.byDepartment.map(d => d.name);
        barChart('deptCompletionChart', deptVals, deptLbls, '#4aa3ff');
      }, 50);
      
    } else {
      const empStats = stats.byEmployee.find(e => e.employeeId === Number(empId)) || { totalAssigned: 0, completed: 0, completionRate: 0 };
      
      const empView = el(`<div>
        <div class="grid cols-3" style="margin-bottom: 16px;">
          <div class="kpi overall"><div class="label">Assigned Courses</div><div class="value">${empStats.totalAssigned}</div></div>
          <div class="kpi env"><div class="label">Completed Courses</div><div class="value">${empStats.completed}</div></div>
          <div class="kpi soc"><div class="label">Completion Rate</div><div class="value">${empStats.completionRate}%</div></div>
        </div>
        
        <div class="card">
          <h3>📚 My Active ESG Trainings</h3>
          ${table(['Program Name', 'Due Date', 'Status', 'Completed Date', 'Actions'], records.map(r => {
            const prog = programs.find(p => p.id === r.trainingProgramId) || {};
            const isCompleted = r.status === 'Completed';
            return `<tr>
              <td><b>${prog.name || '#' + r.trainingProgramId}</b><br/><span class="small muted">${prog.description || ''}</span></td>
              <td>${fmtDate(prog.dueDate)}</td>
              <td>${pill(r.status)}</td>
              <td>${fmtDate(r.completionDate)}</td>
              <td>${!isCompleted ? `<button class="btn env small" data-complete-tr="${r.id}">✓ Complete</button>` : '—'}</td>
            </tr>`;
          }))}
        </div>
      </div>`);
      
      container.appendChild(empView);
      
      empView.querySelectorAll('[data-complete-tr]').forEach(btn => {
        btn.onclick = safeRun(async () => {
          await put(`/trainingRecords/${btn.dataset.completeTr}/complete`, {});
          toast('Congratulations! Training marked completed.');
          render();
        });
      });
    }
    
    body.appendChild(container);
  }

  return wrap;
}

/* ================= GOVERNANCE ================= */
async function renderGovernance(sub) {
  sub = sub || 'Policies';
  const wrap = el(`<div><div class="subtabs" id="govSub"></div><div id="govBody"></div></div>`);
  const subBar = wrap.querySelector('#govSub');
  NAV.governance.subs.forEach(s => {
    const b = document.createElement('button'); b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('governance', s); subBar.appendChild(b);
  });
  const body = wrap.querySelector('#govBody');
  const isAdmin = sessionStorage.getItem('role') === 'Admin';

  if (sub === 'Policies') {
    const rows = await get('/esgPolicies');
    body.appendChild(el(`<div class="card">
      <h3>ESG Policies</h3>
      ${table(['Title', 'Category', 'Version', 'Status', 'Published', ...(isAdmin ? [''] : [])], rows.map(r => `<tr><td>${r.title}</td><td>${r.category}</td><td>${r.version}</td><td>${pill(r.status)}</td><td>${r.publishedDate}</td>
        ${isAdmin ? `<td><button class="btn danger small" data-del="${r.id}">Delete</button></td>` : ''}</tr>`))}
      ${isAdmin ? `
      <div class="form-row" style="margin-top:10px;">
        <label>Title<input id="polTitle" /></label>
        <label>Category<input id="polCat" placeholder="Governance / Environmental / Social" /></label>
        <label>Version<input id="polVer" value="1.0" /></label>
        <label>Description<input id="polDesc" /></label>
        <label>&nbsp;<button class="btn gov" id="polAdd">+ New Policy</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/esgPolicies/' + b.dataset.del); render(); }));
      body.querySelector('#polAdd').onclick = safeRun(async () => {
        await post('/esgPolicies', {
          title: body.querySelector('#polTitle').value, category: body.querySelector('#polCat').value,
          version: body.querySelector('#polVer').value, description: body.querySelector('#polDesc').value,
          status: 'Published', publishedDate: new Date().toISOString().slice(0, 10)
        });
        toast('Policy published'); render();
      });
    }
  }

  if (sub === 'Policy Acknowledgements') {
    const [rows, policies] = await Promise.all([get('/policyAcknowledgements'), get('/esgPolicies')]);
    const polName = id => (policies.find(p => p.id === id) || {}).title || '#' + id;
    body.appendChild(el(`<div class="card">
      <h3>Policy Acknowledgements</h3>
      ${table(['Employee', 'Policy', 'Date'], rows.map(r => `<tr><td>${empName(r.employeeId)}</td><td>${polName(r.policyId)}</td><td>${r.acknowledgedDate}</td></tr>`))}
      <div class="form-row" style="margin-top:10px;">
        <label>Employee<select id="ackEmp">${empOptions()}</select></label>
        <label>Policy<select id="ackPol">${policies.map(p => `<option value="${p.id}">${p.title}</option>`).join('')}</select></label>
        <label>&nbsp;<button class="btn gov" id="ackAdd">Record Acknowledgement</button></label>
      </div>
    </div>`));
    body.querySelector('#ackAdd').onclick = safeRun(async () => {
      await post('/policyAcknowledgements', { employeeId: Number(body.querySelector('#ackEmp').value), policyId: Number(body.querySelector('#ackPol').value), acknowledgedDate: new Date().toISOString().slice(0, 10) });
      toast('Acknowledgement recorded'); render();
    });
  }

  if (sub === 'Audits') {
    const rows = await get('/audits');
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Audits</h3>${isAdmin ? '<button class="btn gov" id="audAddBtn">+ New Audit</button>' : ''}</div>
      ${table(['Title', 'Department', 'Auditor', 'Date', 'Findings', 'Status'], rows.map(r => `<tr><td>${r.title}</td><td>${deptName(r.departmentId)}</td><td>${r.auditor}</td><td>${r.date}</td><td>${r.findings}</td><td>${pill(r.status)}</td></tr>`))}
      ${isAdmin ? `
      <div class="form-row" id="audForm" style="display:none;margin-top:10px;">
        <label>Title<input id="audTitle" /></label>
        <label>Department<select id="audDept">${deptOptions(false)}</select></label>
        <label>Auditor<input id="audAuditor" /></label>
        <label>Date<input id="audDate" type="date" /></label>
        <label>Findings<input id="audFindings" /></label>
        <label>Status<select id="audStatus"><option>Under Review</option><option>Completed</option></select></label>
        <label>&nbsp;<button class="btn gov" id="audSave">Save Audit</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelector('#audAddBtn').onclick = () => body.querySelector('#audForm').style.display = 'flex';
      body.querySelector('#audSave').onclick = safeRun(async () => {
        await post('/audits', {
          title: body.querySelector('#audTitle').value, departmentId: Number(body.querySelector('#audDept').value),
          auditor: body.querySelector('#audAuditor').value, date: body.querySelector('#audDate').value,
          findings: body.querySelector('#audFindings').value, status: body.querySelector('#audStatus').value
        });
        toast('Audit recorded'); render();
      });
    }
  }

  if (sub === 'Compliance Issues') {
    const rows = await get('/complianceIssues');
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Compliance Issues</h3></div>
      <p class="small muted">Raised from Audits — severity-tagged, resolution tracked. Every issue requires an Owner and Due Date; overdue Open issues are auto-flagged and notified.</p>
      ${table(['Issue', 'Severity', 'Department', 'Owner', 'Due Date', 'Status', ...(isAdmin ? [''] : [])], rows.map(r => `<tr><td>${r.description}</td><td>${pill(r.severity)}</td><td>${deptName(r.departmentId)}</td><td>${r.owner}</td><td>${r.dueDate}</td><td>${pill(r.status)}</td>
        ${isAdmin ? `<td>${r.status !== 'Resolved' ? `<button class="btn env small" data-res="${r.id}">Resolve</button>` : ''}</td>` : ''}</tr>`))}
      ${isAdmin ? `
      <div class="form-row" style="margin-top:10px;">
        <label>Description<input id="ciDesc" /></label>
        <label>Severity<select id="ciSev"><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label>Department<select id="ciDept">${deptOptions(false)}</select></label>
        <label>Owner<input id="ciOwner" /></label>
        <label>Due Date<input id="ciDue" type="date" /></label>
        <label>&nbsp;<button class="btn danger" id="ciAdd">+ Raise Issue</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-res]').forEach(b => b.onclick = safeRun(async () => { await put('/complianceIssues/' + b.dataset.res, { status: 'Resolved' }); toast('Issue resolved'); render(); }));
      body.querySelector('#ciAdd').onclick = safeRun(async () => {
        await post('/complianceIssues', {
          description: body.querySelector('#ciDesc').value, severity: body.querySelector('#ciSev').value,
          departmentId: Number(body.querySelector('#ciDept').value), owner: body.querySelector('#ciOwner').value,
          dueDate: body.querySelector('#ciDue').value
        });
        toast('Compliance issue raised — notification sent'); render();
      });
    }
  }
  return wrap;
}

/* ================= GAMIFICATION ================= */
async function renderGamification(sub) {
  sub = sub || 'Challenges';
  const wrap = el(`<div><div class="subtabs" id="gamSub"></div><div id="gamBody"></div></div>`);
  const subBar = wrap.querySelector('#gamSub');
  NAV.gamification.subs.forEach(s => {
    const b = document.createElement('button'); b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('gamification', s); subBar.appendChild(b);
  });
  const body = wrap.querySelector('#gamBody');
  const STATUSES = ['Draft', 'Active', 'Under Review', 'Completed', 'Archived'];
  const isAdmin = sessionStorage.getItem('role') === 'Admin';

  if (sub === 'Challenges') {
    const rows = await get('/challenges');
    const filterBar = `<div class="subtabs">${STATUSES.map(s => `<button data-filter="${s}" class="${s==='Active'?'active':''}">${s}</button>`).join('')}<button data-filter="All">All</button></div>`;
    const cardsHtml = status => rows.filter(r => status === 'All' || r.status === status).map(r => `<div class="challenge-card">
        <h3>${r.title}</h3>
        <div class="xp">XP: ${r.xp} · ${r.difficulty} · Deadline ${r.deadline}</div>
        <p class="small muted">${r.description || ''}</p>
        ${pill(r.status)}
        <div style="margin-top:8px;">
          <select data-join-emp="${r.id}" style="margin-bottom:6px;">${empOptions()}</select>
          <button class="btn game small" data-join="${r.id}">Join Challenge</button>
        </div>
        ${isAdmin ? `
        <div style="margin-top:6px;">
          ${STATUSES.filter(s => s !== r.status).map(s => `<button class="btn ghost small" data-move="${r.id}" data-to="${s}">→ ${s}</button>`).join(' ')}
        </div>` : ''}
      </div>`).join('');
    body.appendChild(el(`<div>
      ${filterBar}
      <div class="grid cols-3" id="chGrid">${cardsHtml('Active')}</div>
      ${isAdmin ? `
      <div class="card">
        <h3>+ New Challenge</h3>
        <div class="form-row">
          <label>Title<input id="chTitle" /></label>
          <label>Category<select id="chCat">${CATEGORIES.filter(c=>c.type==='Challenge').map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
          <label>XP<input id="chXp" type="number" value="100" /></label>
          <label>Difficulty<select id="chDiff"><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
          <label>Deadline<input id="chDeadline" type="date" /></label>
          <label>Evidence Required?<select id="chEv"><option value="false">No</option><option value="true">Yes</option></select></label>
          <label>Description<input id="chDesc" /></label>
          <label>&nbsp;<button class="btn game" id="chAdd">+ New Challenge</button></label>
        </div>
      </div>` : ''}
    </div>`));
    const grid = body.querySelector('#chGrid');
    function wireCards() {
      grid.querySelectorAll('[data-join]').forEach(b => b.onclick = safeRun(async () => {
        const empSel = grid.querySelector(`[data-join-emp="${b.dataset.join}"]`);
        await post('/challengeParticipations', { employeeId: Number(empSel.value), challengeId: Number(b.dataset.join), progress: 0 });
        toast('Joined challenge — pending approval'); render();
      }));
      if (isAdmin) {
        grid.querySelectorAll('[data-move]').forEach(b => b.onclick = safeRun(async () => { await put('/challenges/' + b.dataset.move + '/status', { status: b.dataset.to }); toast('Challenge moved to ' + b.dataset.to); render(); }));
      }
    }
    wireCards();
    body.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => {
      body.querySelectorAll('[data-filter]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      grid.innerHTML = cardsHtml(b.dataset.filter);
      wireCards();
    });
    if (isAdmin) {
      body.querySelector('#chAdd').onclick = safeRun(async () => {
        await post('/challenges', {
          title: body.querySelector('#chTitle').value, categoryId: Number(body.querySelector('#chCat').value),
          xp: Number(body.querySelector('#chXp').value), difficulty: body.querySelector('#chDiff').value,
          deadline: body.querySelector('#chDeadline').value, evidenceRequired: body.querySelector('#chEv').value === 'true',
          description: body.querySelector('#chDesc').value, status: 'Draft'
        });
        toast('Challenge created as Draft'); render();
      });
    }
  }

  if (sub === 'Challenge Participation') {
    const [rows, challenges] = await Promise.all([get('/challengeParticipations'), get('/challenges')]);
    const chName = id => (challenges.find(c => c.id === id) || {}).title || '#' + id;
    body.appendChild(el(`<div class="card">
      <h3>Challenge Participation: approval queue</h3>
      ${table(['Employee', 'Challenge', 'Progress', 'Proof', 'Approval', 'XP Awarded', ...(isAdmin ? ['Actions'] : [])], rows.map(r => `<tr>
        <td>${empName(r.employeeId)}</td><td>${chName(r.challengeId)}</td><td>${r.progress}%</td><td>${r.proof || '<span class="muted">none</span>'}</td>
        <td>${pill(r.approval)}</td><td>${r.xpAwarded}</td>
        ${isAdmin ? `<td>${r.approval === 'Pending' ? `<button class="btn env small" data-appr="${r.id}">Approve</button><button class="btn danger small" data-rej="${r.id}">Reject</button>` : ''}</td>` : ''}
      </tr>`))}
    </div>`));
    if (isAdmin) {
      body.querySelectorAll('[data-appr]').forEach(b => b.onclick = safeRun(async () => { await put(`/challengeParticipations/${b.dataset.appr}/decision`, { approval: 'Approved' }); toast('Approved — XP awarded'); render(); }));
      body.querySelectorAll('[data-rej]').forEach(b => b.onclick = safeRun(async () => { await put(`/challengeParticipations/${b.dataset.rej}/decision`, { approval: 'Rejected' }); toast('Rejected'); render(); }));
    }
  }

  if (sub === 'Badges') {
    const [badges, empBadges] = await Promise.all([get('/badges'), get('/employeeBadges')]);
    body.appendChild(el(`<div class="card"><h3>🎖 Badge Gallery</h3>
      <div class="grid cols-4">${badges.map(b => `<div class="challenge-card" style="border-color:#ff9633;">
        <h3>${b.icon || '🏅'} ${b.name}</h3><p class="small muted">${b.description}</p>
        <p class="small">Awarded: ${empBadges.filter(e => e.badgeId === b.id).length} employee(s)</p></div>`).join('')}</div>
      ${isAdmin ? `
      <div class="form-row" style="margin-top:14px;">
        <label>Name<input id="bgName" /></label>
        <label>Description<input id="bgDesc" /></label>
        <label>Icon<input id="bgIcon" placeholder="emoji" /></label>
        <label>Unlock: XP threshold<input id="bgXp" type="number" placeholder="e.g. 100" /></label>
        <label>&nbsp;<button class="btn game" id="bgAdd">+ New Badge</button></label>
      </div>` : ''}
    </div>`));
    if (isAdmin) {
      body.querySelector('#bgAdd').onclick = safeRun(async () => {
        await post('/badges', { name: body.querySelector('#bgName').value, description: body.querySelector('#bgDesc').value, icon: body.querySelector('#bgIcon').value || '🏅', unlockRule: { type: 'xp', value: Number(body.querySelector('#bgXp').value || 0) } });
        toast('Badge created'); render();
      });
    }
  }

  if (sub === 'Rewards') {
    const rows = await get('/rewards');
    body.appendChild(el(`<div class="card"><h3>🎁 Reward Catalog</h3>
      <div class="grid cols-3">${rows.map(r => `<div class="challenge-card" style="border-color:#4aa3ff;">
        <h3>${r.name}</h3><p class="small muted">${r.description}</p>
        <p class="small">Points required: ${r.pointsRequired} · Stock: ${r.stock} ${pill(r.status)}</p>
        <select data-redeem-emp="${r.id}" style="margin-bottom:6px;">${empOptions()}</select>
        <button class="btn primary small" data-redeem="${r.id}" ${r.stock <= 0 ? 'disabled' : ''}>Redeem</button>
      </div>`).join('')}</div>
      ${isAdmin ? `
      <div class="form-row" style="margin-top:14px;">
        <label>Name<input id="rwName" /></label>
        <label>Description<input id="rwDesc" /></label>
        <label>Points Required<input id="rwPts" type="number" /></label>
        <label>Stock<input id="rwStock" type="number" /></label>
        <label>&nbsp;<button class="btn primary" id="rwAdd">+ New Reward</button></label>
      </div>` : ''}
    </div>`));
    body.querySelectorAll('[data-redeem]').forEach(b => b.onclick = safeRun(async () => {
      const empSel = body.querySelector(`[data-redeem-emp="${b.dataset.redeem}"]`);
      await post('/rewardRedemptions', { employeeId: Number(empSel.value), rewardId: Number(b.dataset.redeem) });
      toast('Reward redeemed'); render();
    }));
    if (isAdmin) {
      body.querySelector('#rwAdd').onclick = safeRun(async () => {
        await post('/rewards', { name: body.querySelector('#rwName').value, description: body.querySelector('#rwDesc').value, pointsRequired: Number(body.querySelector('#rwPts').value), stock: Number(body.querySelector('#rwStock').value), status: 'Active' });
        toast('Reward added'); render();
      });
    }
  }

  if (sub === 'Leaderboard') {
    const [empBoard, deptBoard] = await Promise.all([get('/leaderboard?scope=employee'), get('/leaderboard?scope=department')]);
    body.appendChild(el(`<div class="grid cols-2">
      <div class="card"><h3>🏅 Employee Leaderboard</h3>
        ${table(['Rank', 'Employee', 'XP'], empBoard.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td>${r.xp}</td></tr>`))}
      </div>
      <div class="card"><h3>🏅 Department Leaderboard</h3>
        ${table(['Rank', 'Department', 'XP'], deptBoard.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td>${r.xp}</td></tr>`))}
      </div>
    </div>`));
  }
  return wrap;
}

/* ================= REPORTS ================= */
async function renderReports(sub) {
  sub = sub || 'Environmental Report';
  const wrap = el(`<div><div class="subtabs" id="repSub"></div><div id="repBody"></div></div>`);
  const subBar = wrap.querySelector('#repSub');
  NAV.reports.subs.forEach(s => {
    const b = document.createElement('button'); b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('reports', s); subBar.appendChild(b);
  });
  const body = wrap.querySelector('#repBody');
  const out = el('<div id="repOut" class="card" style="display:none;"></div>');

  if (sub === 'Environmental Report') {
    body.appendChild(el(`<div class="card"><h3>🌿 Environmental Report</h3><p class="small muted">Emissions, goals, vendor & product breakdown</p><button class="btn env" id="genBtn">Generate</button></div>`));
    body.appendChild(out);
    body.querySelector('#genBtn').onclick = safeRun(async () => {
      const r = await get('/reports/environmental');
      out.style.display = 'block';
      out.innerHTML = `<h3>Environmental Report — Total CO2: ${r.totalCo2}</h3>
        ${table(['Department', 'Source', 'CO2', 'Date'], r.transactions.map(t => `<tr><td>${deptName(t.departmentId)}</td><td>${t.sourceType}</td><td>${t.co2Amount}</td><td>${t.date}</td></tr>`))}
        <div style="margin-top:10px;">
          <button class="btn small" id="expPdf">Export PDF</button>
          <button class="btn small" id="expCsv">Export CSV</button>
        </div>`;
      out.querySelector('#expPdf').onclick = () => downloadBlob(makeSimplePdf('Environmental Report', [`Total CO2: ${r.totalCo2}`, ...r.transactions.map(t => `${deptName(t.departmentId)} | ${t.sourceType} | ${t.co2Amount} | ${t.date}`)]), 'environmental-report.pdf');
      out.querySelector('#expCsv').onclick = () => downloadCsvFromRows(r.transactions, 'environmental-report.csv');
    });
  }

  if (sub === 'Social Report') {
    body.appendChild(el(`<div class="card"><h3>🤝 Social Report</h3><p class="small muted">Diversity, CSR participation, training completion</p><button class="btn primary" id="genBtn">Generate</button></div>`));
    body.appendChild(out);
    body.querySelector('#genBtn').onclick = safeRun(async () => {
      const r = await get('/reports/social');
      out.style.display = 'block';
      out.innerHTML = `<h3>Social Report — Training completion: ${r.trainingCompletion}</h3>
        ${table(['Employee', 'Activity', 'Points', 'Approval'], r.participations.map(p => `<tr><td>${empName(p.employeeId)}</td><td>#${p.activityId}</td><td>${p.pointsEarned}</td><td>${pill(p.approvalStatus)}</td></tr>`))}
        <div style="margin-top:10px;">
          <button class="btn small" id="expPdf">Export PDF</button>
          <button class="btn small" id="expCsv">Export CSV</button>
        </div>`;
      out.querySelector('#expPdf').onclick = () => downloadBlob(makeSimplePdf('Social Report', r.participations.map(p => `${empName(p.employeeId)} | #${p.activityId} | ${p.pointsEarned} | ${p.approvalStatus}`)), 'social-report.pdf');
      out.querySelector('#expCsv').onclick = () => downloadCsvFromRows(r.participations, 'social-report.csv');
    });
  }

  if (sub === 'Governance Report') {
    body.appendChild(el(`<div class="card"><h3>🏛 Governance Report</h3><p class="small muted">Policies, audits, compliance & risk summary</p><button class="btn gov" id="genBtn">Generate</button></div>`));
    body.appendChild(out);
    body.querySelector('#genBtn').onclick = safeRun(async () => {
      const r = await get('/reports/governance');
      out.style.display = 'block';
      out.innerHTML = `<h3>Governance Report</h3>
        ${table(['Issue', 'Severity', 'Owner', 'Due', 'Status'], r.complianceIssues.map(i => `<tr><td>${i.description}</td><td>${pill(i.severity)}</td><td>${i.owner}</td><td>${i.dueDate}</td><td>${pill(i.status)}</td></tr>`))}
        <div style="margin-top:10px;">
          <button class="btn small" id="expPdf">Export PDF</button>
          <button class="btn small" id="expCsv">Export CSV</button>
        </div>`;
      out.querySelector('#expPdf').onclick = () => downloadBlob(makeSimplePdf('Governance Report', r.complianceIssues.map(i => `${i.description} | ${i.severity} | ${i.owner} | ${i.dueDate} | ${i.status}`)), 'governance-report.pdf');
      out.querySelector('#expCsv').onclick = () => downloadCsvFromRows(r.complianceIssues, 'governance-report.csv');
    });
  }

  if (sub === 'ESG Summary') {
    body.appendChild(el(`<div class="card"><h3>📊 ESG Summary</h3><p class="small muted">Executive overview: all 4 scores + dept comparison</p><button class="btn primary" id="genBtn">Generate</button></div>`));
    body.appendChild(out);
    body.querySelector('#genBtn').onclick = safeRun(async () => {
      const r = await get('/reports/esg-summary');
      out.style.display = 'block';
      out.innerHTML = `<h3>ESG Summary</h3>
        <div class="grid cols-4">
          <div class="kpi env"><div class="label">Environmental</div><div class="value">${r.environmental}</div></div>
          <div class="kpi soc"><div class="label">Social</div><div class="value">${r.social}</div></div>
          <div class="kpi gov"><div class="label">Governance</div><div class="value">${r.governance}</div></div>
          <div class="kpi overall"><div class="label">Overall</div><div class="value">${r.overall}</div></div>
        </div>
        ${table(['Department', 'Env', 'Soc', 'Gov', 'Total'], r.departmentScores.map(d => `<tr><td>${deptName(d.departmentId)}</td><td>${d.environmentalScore}</td><td>${d.socialScore}</td><td>${d.governanceScore}</td><td>${d.totalScore}</td></tr>`))}
        <div style="margin-top:10px;"><button class="btn small" id="expPdf">Export PDF</button></div>`;
      out.querySelector('#expPdf').onclick = () => downloadBlob(makeSimplePdf('ESG Summary Report', [`Environmental: ${r.environmental}`, `Social: ${r.social}`, `Governance: ${r.governance}`, `Overall: ${r.overall}`, '', ...r.departmentScores.map(d => `${deptName(d.departmentId)} | E:${d.environmentalScore} S:${d.socialScore} G:${d.governanceScore} T:${d.totalScore}`)]), 'esg-summary.pdf');
    });
  }

  if (sub === 'Custom Report Builder') {
    body.appendChild(el(`<div class="card">
      <h3>🛠 Custom Report Builder: Filters</h3>
      <div class="form-row">
        <label>Date From<input id="cfFrom" type="date" /></label>
        <label>Date To<input id="cfTo" type="date" /></label>
        <label>Department<select id="cfDept">${deptOptions()}</select></label>
        <label>Module<select id="cfModule"><option value="">All</option><option value="environmental">Environmental</option><option value="social">Social</option><option value="governance">Governance</option></select></label>
        <label>Employee<select id="cfEmp"><option value="">Any</option>${empOptions()}</select></label>
        <label>Challenge ID<input id="cfChallenge" placeholder="optional" /></label>
      </div>
      <button class="btn primary" id="cfRun">▶ Run Report</button>
      <button class="btn small" id="cfPdf">Export: PDF</button>
      <button class="btn small" id="cfCsv">Export: CSV</button>
      <button class="btn small" id="cfXls">Export: Excel</button>
    </div>`));
    body.appendChild(out);
    function filters() {
      return {
        from: body.querySelector('#cfFrom').value || undefined,
        to: body.querySelector('#cfTo').value || undefined,
        departmentId: body.querySelector('#cfDept').value || undefined,
        module: body.querySelector('#cfModule').value || undefined,
        employeeId: body.querySelector('#cfEmp').value || undefined,
        challengeId: body.querySelector('#cfChallenge').value || undefined
      };
    }
    let lastResult = null;
    body.querySelector('#cfRun').onclick = safeRun(async () => {
      lastResult = await post('/reports/custom', filters());
      out.style.display = 'block';
      let html = '<h3>Custom Report Results</h3>';
      if (lastResult.environmental) html += `<h4>Environmental (${lastResult.environmental.length})</h4>` + table(['Dept', 'Source', 'CO2', 'Date'], lastResult.environmental.map(t => `<tr><td>${deptName(t.departmentId)}</td><td>${t.sourceType}</td><td>${t.co2Amount}</td><td>${t.date}</td></tr>`));
      if (lastResult.social) html += `<h4>Social (${lastResult.social.length})</h4>` + table(['Employee', 'Activity', 'Points', 'Status'], lastResult.social.map(p => `<tr><td>${empName(p.employeeId)}</td><td>#${p.activityId}</td><td>${p.pointsEarned}</td><td>${pill(p.approvalStatus)}</td></tr>`));
      if (lastResult.governance) html += `<h4>Governance (${lastResult.governance.length})</h4>` + table(['Issue', 'Severity', 'Status'], lastResult.governance.map(i => `<tr><td>${i.description}</td><td>${pill(i.severity)}</td><td>${pill(i.status)}</td></tr>`));
      out.innerHTML = html;
    });
    body.querySelector('#cfPdf').onclick = () => {
      if (!lastResult) return toast('Run the report first', 'error');
      const lines = [];
      Object.entries(lastResult).forEach(([k, rows]) => { lines.push(`--- ${k} (${rows.length}) ---`); rows.forEach(r => lines.push(JSON.stringify(r))); });
      downloadBlob(makeSimplePdf('Custom ESG Report', lines), 'custom-report.pdf');
    };
    body.querySelector('#cfCsv').onclick = () => {
      if (!lastResult) return toast('Run the report first', 'error');
      const firstKey = Object.keys(lastResult)[0];
      downloadCsvFromRows(lastResult[firstKey] || [], 'custom-report.csv');
    };
    body.querySelector('#cfXls').onclick = () => {
      if (!lastResult) return toast('Run the report first', 'error');
      const firstKey = Object.keys(lastResult)[0];
      const rows = lastResult[firstKey] || [];
      if (!rows.length) return toast('No rows to export', 'error');
      const headers = Object.keys(rows[0]);
      const html = `<table border="1"><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${headers.map(h => `<td>${r[h] ?? ''}</td>`).join('')}</tr>`).join('')}</table>`;
      downloadBlob(new Blob([html], { type: 'application/vnd.ms-excel' }), 'custom-report.xls');
    };
  }
  return wrap;
}

/* ================= SETTINGS ================= */
async function renderSettings(sub) {
  sub = sub || 'Departments';
  const wrap = el(`<div><div class="subtabs" id="setSub"></div><div id="setBody"></div></div>`);
  const subBar = wrap.querySelector('#setSub');
  NAV.settings.subs.forEach(s => {
    const b = document.createElement('button'); b.textContent = s; b.className = s === sub ? 'active' : '';
    b.onclick = () => switchTab('settings', s); subBar.appendChild(b);
  });
  const body = wrap.querySelector('#setBody');

  if (sub === 'Departments') {
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Departments</h3><button class="btn primary" id="dpAddBtn">+ New Department</button></div>
      ${table(['Name', 'Code', 'Head', 'Parent Dept', 'Employees', 'Status', ''], DEPARTMENTS.map(d => `<tr><td>${d.name}</td><td>${d.code}</td><td>${d.head}</td><td>${deptName(d.parentDepartmentId) === '-' ? '—' : deptName(d.parentDepartmentId)}</td><td>${d.employeeCount}</td><td>${pill(d.status)}</td>
        <td><button class="btn danger small" data-del="${d.id}">Delete</button></td></tr>`))}
      <div class="form-row" id="dpForm" style="display:none;margin-top:10px;">
        <label>Name<input id="dpName" /></label>
        <label>Code<input id="dpCode" /></label>
        <label>Head<input id="dpHead" /></label>
        <label>Parent Dept<select id="dpParent">${deptOptions()}</select></label>
        <label>Employee Count<input id="dpCount" type="number" /></label>
        <label>Status<select id="dpStatus"><option>Active</option><option>Inactive</option></select></label>
        <label>&nbsp;<button class="btn primary" id="dpSave">Save Department</button></label>
      </div>
    </div>`));
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/departments/' + b.dataset.del); render(); }));
    body.querySelector('#dpAddBtn').onclick = () => body.querySelector('#dpForm').style.display = 'flex';
    body.querySelector('#dpSave').onclick = safeRun(async () => {
      await post('/departments', {
        name: body.querySelector('#dpName').value, code: body.querySelector('#dpCode').value, head: body.querySelector('#dpHead').value,
        parentDepartmentId: body.querySelector('#dpParent').value ? Number(body.querySelector('#dpParent').value) : null,
        employeeCount: Number(body.querySelector('#dpCount').value || 0), status: body.querySelector('#dpStatus').value
      });
      toast('Department created'); render();
    });
  }

  if (sub === 'Categories') {
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Categories</h3></div>
      ${table(['Name', 'Type', 'Status', ''], CATEGORIES.map(c => `<tr><td>${c.name}</td><td>${c.type}</td><td>${pill(c.status)}</td>
        <td><button class="btn danger small" data-del="${c.id}">Delete</button></td></tr>`))}
      <div class="form-row" style="margin-top:10px;">
        <label>Name<input id="catName" /></label>
        <label>Type<select id="catType"><option>CSR Activity</option><option>Challenge</option></select></label>
        <label>&nbsp;<button class="btn primary" id="catAdd">+ New Category</button></label>
      </div>
    </div>`));
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = safeRun(async () => { await del('/categories/' + b.dataset.del); render(); }));
    body.querySelector('#catAdd').onclick = safeRun(async () => {
      await post('/categories', { name: body.querySelector('#catName').value, type: body.querySelector('#catType').value, status: 'Active' });
      toast('Category created'); render();
    });
  }

  if (sub === 'ESG Configuration') {
    const cfg = await get('/config');
    body.appendChild(el(`<div class="card">
      <h3>ESG Configuration & Notifications</h3>
      <div class="toggle-row"><label class="switch"><input type="checkbox" id="cfgAuto" ${cfg.autoEmissionCalculation ? 'checked' : ''}><span class="slider"></span></label> Enable auto emission calculation</div>
      <div class="toggle-row"><label class="switch"><input type="checkbox" id="cfgEvidence" ${cfg.requireEvidenceForCSR ? 'checked' : ''}><span class="slider"></span></label> Require evidence for all CSR activities</div>
      <div class="toggle-row"><label class="switch"><input type="checkbox" id="cfgBadge" ${cfg.autoAwardBadges ? 'checked' : ''}><span class="slider"></span></label> Auto-award badges on challenge/CSR completion</div>
      <div class="toggle-row"><label class="switch"><input type="checkbox" id="cfgEmail" ${cfg.emailAlertsForComplianceIssues ? 'checked' : ''}><span class="slider"></span></label> Email alerts for new compliance issues</div>
      <div class="section-gap"></div>
      <h3>Scoring Weights (%)</h3>
      <div class="form-row">
        <label>Environmental<input id="wEnv" type="number" value="${cfg.weights.environmental}" /></label>
        <label>Social<input id="wSoc" type="number" value="${cfg.weights.social}" /></label>
        <label>Governance<input id="wGov" type="number" value="${cfg.weights.governance}" /></label>
      </div>
      <button class="btn primary" id="cfgSave">Save Configuration</button>
    </div>`));
    body.querySelector('#cfgSave').onclick = safeRun(async () => {
      await put('/config', {
        autoEmissionCalculation: body.querySelector('#cfgAuto').checked,
        requireEvidenceForCSR: body.querySelector('#cfgEvidence').checked,
        autoAwardBadges: body.querySelector('#cfgBadge').checked,
        emailAlertsForComplianceIssues: body.querySelector('#cfgEmail').checked,
        weights: { environmental: Number(body.querySelector('#wEnv').value), social: Number(body.querySelector('#wSoc').value), governance: Number(body.querySelector('#wGov').value) }
      });
      toast('Configuration saved'); render();
    });
  }

  if (sub === 'Notification Settings') {
    const notifs = await get('/notifications');
    body.appendChild(el(`<div class="card">
      <div class="flex-between"><h3>Notifications</h3><button class="btn small" id="checkOverdue">Run Overdue Check</button></div>
      ${table(['Type', 'Message', 'Time', 'Read', ''], notifs.map(n => `<tr><td>${n.type}</td><td>${n.message}</td><td>${new Date(n.createdAt).toLocaleString()}</td><td>${n.read ? '✅' : '🔔'}</td>
        <td>${!n.read ? `<button class="btn small" data-read="${n.id}">Mark read</button>` : ''}</td></tr>`))}
    </div>`));
    body.querySelectorAll('[data-read]').forEach(b => b.onclick = safeRun(async () => { await put('/notifications/' + b.dataset.read + '/read', {}); render(); }));
    body.querySelector('#checkOverdue').onclick = safeRun(async () => {
      const r = await post('/maintenance/check-overdue', {});
      toast(`Overdue check complete — ${r.flagged.length} issue(s) flagged`);
      render();
    });
  }
  return wrap;
}

/* ---------------- Boot & Initialization ---------------- */
async function initializeApp() {
  hideLogin();
  await preloadRefData();
  buildSidebar();
  buildTopTabs();
  renderProfileCard();
  switchTab('dashboard', null);
}

document.getElementById('login-btn').onclick = safeRun(async () => {
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value;
  if (!u || !p) throw new Error('Please enter both username and password');
  
  const data = await post('/auth/login', { username: u, password: p });
  
  sessionStorage.setItem('token', data.token);
  sessionStorage.setItem('username', data.username);
  sessionStorage.setItem('role', data.role);
  sessionStorage.setItem('employeeId', data.employeeId || '');
  
  toast('Welcome back, ' + data.username + '!');
  await initializeApp();
});

window.onload = async () => {
  const token = sessionStorage.getItem('token');
  if (token) {
    try {
      await initializeApp();
    } catch (e) {
      showLogin();
    }
  } else {
    showLogin();
  }
};
