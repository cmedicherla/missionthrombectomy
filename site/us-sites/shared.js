/* Shared by the site list and the map: loads the hospitals and applies the latest check to each one. */
const US = {
  STATES: {AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',PR:'Puerto Rico',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'},
  LEVELS: {
    CSC: 'Comprehensive Stroke Center (CSC)',
    TSC: 'Thrombectomy-Capable Stroke Center (TSC)',
    PSC: 'Primary stroke center that does thrombectomy',
    MT: 'Does thrombectomy, other or no certification',
    NO: 'Does not do thrombectomy',
    ASK: 'Primary stroke center, thrombectomy not confirmed',
  },
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  day: iso => new Date(iso).toLocaleDateString('en-US', {year: 'numeric', month: 'short', day: 'numeric'}),
  place: s => [s.address, s.city, `${s.state}${s.zip ? ' ' + s.zip : ''}`].filter(Boolean).join(', '),
  async load() {
    const sites = await fetch('/us-sites/sites.json').then(r => { if (!r.ok) throw 0; return r.json(); });
    let rows = [], live = true;
    try {
      const r = await fetch('/api/site-checks/', {signal: AbortSignal.timeout(20000)});
      if (!r.ok) throw 0;
      rows = (await r.json()).rows;
    } catch { live = false; }
    const byId = new Map(sites.map(s => [s.id, {...s, listed: s.level, checks: []}]));
    rows.forEach(r => US.apply(byId, r));
    return {byId, live};
  },
  /* the latest check wins; earlier ones stay in the history */
  apply(byId, r) {
    if (r.added && !byId.has(r.site)) byId.set(r.site, {id: r.site, ...r.added, addedBy: r.by, listed: r.level, checks: []});
    const s = byId.get(r.site);
    if (!s) return;
    s.checks.push(r); s.level = r.level;
  },
};
