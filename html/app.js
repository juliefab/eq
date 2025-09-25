// app.js
const grid   = document.getElementById('grid');
const status = document.getElementById('status');
const searchInput = document.getElementById('searchInput');
const chips = Array.from(document.querySelectorAll('.chip'));

const PLACEHOLDER_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="72" height="72">
    <rect width="100%" height="100%" rx="12" ry="12" fill="#eaf1f8"/>
    <g fill="#9ab3c9" font-family="Arial" font-size="18" text-anchor="middle">
      <text x="36" y="43">👤</text>
    </g>
  </svg>
`);

let raw = [];
let view = [];
let activeFilter = 'all';
let q = '';

function isDeparture(evType) {
  return evType === 'RESIGNATION' || evType === 'REMOVED_FROM_WEBSITE';
}
function isAppointment(evType) {
  return evType === 'NEW_POSITION' || evType === 'TITLE_CHANGE';
}
function groupForEvent(evType){
  return isDeparture(evType) ? 'departure' : isAppointment(evType) ? 'appointment' : 'other';
}

function computeSourceLabel(src){
  if (!src) return 'Unknown';
  const SEC = new Set(['TAGGER', 'TAGGER_WEBSITE', 'TAGGER_FORM_D', 'TAGGER_FORM_4']);
  const WEBSITE = new Set(['PE_INFO','CRUNCHBASE','IEI','JCATT','WEBSITE_CHECKER']);
  if (src === 'PRESS_RELEASE') return 'Press Release';
  if (src === 'COMPANIES_HOUSE') return 'Companies House';
  if (SEC.has(src)) return 'SEC';
  if (WEBSITE.has(src)) return 'Website';
  return src.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function shouldHideEffectiveDate(src){
  const HIDE = new Set(['COMPANIES_HOUSE','IEI','JCATT','WEBSITE_CHECKER','TAGGER_WEBSITE']);
  return HIDE.has(src);
}

function pickDisplayDate(item){
  // Prefer effectiveDate if source is COMPANIES_HOUSE, CRUNCHBASE, or PE_INFO
  const prefer = new Set(['COMPANIES_HOUSE','CRUNCHBASE','PE_INFO']);
  const src = item?.source;
  const eff = item?.effectiveDate;
  const pub = item?.publishDate || item?.publishedDate || item?.date;

  if (shouldHideEffectiveDate(src)) return null;
  if (prefer.has(src) && eff) return eff;
  return eff || pub || null;
}

function normalize(records){
  return (records || []).map(r => {
    const name   = r?.personName || (r?.first_name && r?.last_name ? `${r.first_name} ${r.last_name}` : 'Unknown');
    const title  = r?.title || '—';
    const company= r?.org?.name || r?.company || r?.company_name || '—';
    const img    = r?.profileImageUrl || r?.personImage || r?.headshot_url || null;
    const source = r?.source || r?.sourceType || null;
    const eventType = r?.eventType || r?.type || 'UNKNOWN';

    return {
      name,
      title,
      company,
      image: img || PLACEHOLDER_IMG,
      source,
      sourceLabel: computeSourceLabel(source),
      group: groupForEvent(eventType),
      date: pickDisplayDate(r),
      raw: r
    };
  });
}

function render(list){
  grid.setAttribute('aria-busy', 'false');
  if (!list.length){
    grid.innerHTML = `
      <div class="card">
        <img class="avatar" alt="" src="${PLACEHOLDER_IMG}"/>
        <div class="meta">
          <h3 class="name">No results</h3>
          <p class="title">Try adjusting your search or filters.</p>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(item => {
    const dateStr = item.date ? new Date(item.date).toLocaleDateString() : '';
    const badges = [
      `<span class="badge ${item.group === 'appointment' ? 'badge--appointment' : item.group === 'departure' ? 'badge--departure' : ''}">
        ${item.group === 'appointment' ? 'Appointment' : item.group === 'departure' ? 'Departure' : 'Appointment'}
      </span>`,
      `<span class="badge badge--source">${item.sourceLabel}</span>`
    ].join('');

    return `
      <article class="card" role="article" aria-label="${item.name}">
        <img class="avatar" alt="" src="${item.image}" loading="lazy" />
        <div class="meta">
          <h3 class="name">${escapeHtml(item.name)}</h3>
          <p class="title">${escapeHtml(item.title)}</p>
          <p class="company">${escapeHtml(item.company)}</p>
          <div class="subrow">
            ${badges}
            ${dateStr ? `<span class="date" title="Effective/Publish Date">${dateStr}</span>` : ''}
          </div>
        </div>
      </article>`;
  }).join('');
}

function applyFilters(){
  const needle = q.trim().toLowerCase();
  view = raw.filter(item => {
    const matchesText = !needle ||
      item.name.toLowerCase().includes(needle) ||
      item.company.toLowerCase().includes(needle);
    const matchesGroup = (activeFilter === 'all') || (item.group === activeFilter);
    return matchesText && matchesGroup;
  });
  status.textContent = `${view.length} result${view.length===1?'':'s'}`;
  render(view);
}

function escapeHtml(s){
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

async function load(){
  try{
    grid.setAttribute('aria-busy', 'true');
    status.textContent = 'Loading…';

    const res = await fetch('proxy.php', { method: 'GET' }); // ← using proxy to serve local data
    // const res = await fetch('data/executives.json', { method: 'GET' }); // ← direct-file mode (disabled)

    if (!res.ok) {
      const err = await safeJson(res);
      throw new Error(`Load error (${res.status}): ${err?.error || res.statusText}`);
    }
    const data = await res.json();
    const records = Array.isArray(data) ? data : (data?.executives || data?.data || data?.results || []);
    raw = normalize(records);
    applyFilters();
  } catch (e){
    console.error(e);
    status.textContent = 'Failed to load data. Please try again.';
    grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = `
      <div class="card">
        <img class="avatar" alt="" src="${PLACEHOLDER_IMG}"/>
        <div class="meta">
          <h3 class="name">Couldn’t load updates</h3>
          <p class="title">Error: ${escapeHtml(e.message)}</p>
        </div>
      </div>`;
  }
}

async function safeJson(res){
  try{ return await res.json(); } catch{ return null; }
}

// Events
searchInput.addEventListener('input', (e) => {
  q = e.target.value || '';
  applyFilters();
});

chips.forEach(btn => {
  btn.addEventListener('click', () => {
    chips.forEach(b => {
      const active = b === btn;
      b.classList.toggle('chip--active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    activeFilter = btn.dataset.filter;
    applyFilters();
  });
});

load();

