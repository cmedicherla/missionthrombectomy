/* Shared by the site list and the map: loads the hospitals and applies the latest check to each one.
   The list is kept in private storage and comes from /api/site-data/. US hospitals are in sites.json and have no `country`; every other country is in world.json. */
const Sites = {
  STATES: {AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',GU:'Guam',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',PR:'Puerto Rico',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'},
  LEVELS: {
    CSC: 'Comprehensive Stroke Center (CSC)',
    TSC: 'Thrombectomy-Capable Stroke Center (TSC)',
    PSC: 'Primary stroke center that does thrombectomy',
    MT: 'Does thrombectomy, other or no certification',
    NO: 'Does not do thrombectomy',
    ASK: 'Primary stroke center, thrombectomy not confirmed',
  },
  /* CSC and TSC are US certifications, so elsewhere the question is only whether a hospital does thrombectomy */
  WORLD: {MT: 'Does thrombectomy', NO: 'Does not do thrombectomy', ASK: 'Thrombectomy not confirmed'},
  WCERT: {GOV: ['Government or health service'], SOC: ['National stroke society'], WSO: ['World Stroke Organization'], ESO: ['European Stroke Organisation'], NONE: ['Not certified']},
  /* where the levels were checked, October 7, 2026. States are the address of the list each state publishes */
  CERT: {TJC: ['Joint Commission', 'https://www.jointcommission.org/en-us/about-us/recognizing-excellence/find-accredited-organizations'], DNV: ['DNV'], ACHC: ['ACHC', 'https://achc.org/search-facilities/'], CIHQ: ['CIHQ', 'https://cihq.org/acc-hospital-quality-check.asp'], STATE: ['State or county'], NONE: ['Not certified']},
  LISTS: {"CO": "https://www.google.com/maps/d/viewer?mid=1ycTrLHBXBauP8PkbPmNdysdcf5Y", "CT": "https://portal.ct.gov/dph/emergency-medical-services/ems/certified-stroke-centers", "DE": "https://www.dhss.delaware.gov/dph/ems/files/strokecenterdescriptions.pdf", "FL": "https://ahca.myflorida.com/file/hqa/8%20Hospital%20Stroke%20Programs%20Report%20CSC.pdf", "GA": "https://dph.georgia.gov/media/92486/download", "ID": "https://ems.idaho.gov/idaho-tse-system/tse-facility-designations/", "IL": "https://idph.illinois.gov/DPHPublicInformation/api/EMS/getEMSStrokeCenters?region=", "IN": "https://www.in.gov/health/trauma-system/indiana-stroke-centers/", "KY": "https://www.chfs.ky.gov/agencies/dph/dpqi/cdpb/KHDSP/Kentucky%20Certified%20Stroke%20Centers%20Map%20July%202026.pdf", "LA": "https://lern.la.gov/wp-content/uploads/Regional-Attestation-Document_6.17.2026.pdf", "MA": "https://www.mass.gov/doc/primary-stroke-service-in-massachusetts-facility-details-data-download/download", "MD": "https://www.miemss.org/home/Hospitals/Stroke-Centers", "MI": "https://www.michigan.gov/-/media/Project/Websites/mdhhs/Keeping-Michigan-Healthy/Chronic-Disease-Epidemiology/Stroke-Epi/Partnerships-Collaborations/Hospitals/MiSP-Hospitals-with-Stroke-Certification.pdf", "MN": "https://www.health.state.mn.us/diseases/cardiovascular/stroke/designationlist.html", "MO": "https://gis.mo.gov/arcgis/rest/services/DHSS/medicalFacility/MapServer/0/query?where=Stroke+IS+NOT+NULL&outFields=*&f=json", "NC": "https://info.ncdhhs.gov/DHSR/AHC/pdf/strokecenters.pdf", "ND": "https://www.hhs.nd.gov/sites/default/files/documents/DOH%20Legacy/EMS/Stroke/asrh-designation-list-exclusion.pdf", "NE": "https://dhhs.ne.gov/Pages/EHSStroke.aspx", "NJ": "https://www.nj.gov/health/healthcarequality/documents/Website_Designated_Stroke_Centers_July2026a.pdf", "NM": "https://nmhealth.org/about/erd/emsb/stemi/", "NV": "https://www.hcqc.nv.gov/regulatory/health-facility-licensing-and-information/primary-stroke-centers/", "NY": "https://www.health.ny.gov/diseases/cardiovascular/stroke/designation/stroke_designated_centers.htm", "PA": "https://www.pa.gov/content/dam/copapwp-pagov/en/health/documents/topics/documents/ems/Designated%20Stroke%20Centers.pdf", "SC": "https://dph.sc.gov/diseases-conditions/conditions/heart-disease-stroke/south-carolina-stroke-system-care", "TN": "https://www.tn.gov/content/dam/tn/hfc/documents/HFC-Hospital_STEMI_Report_July2026.xlsx", "TX": "https://www.dshs.texas.gov/dshs-ems-trauma-systems/stroke-system-development/texas-stroke-facilities", "VA": "https://www.vdh.virginia.gov/content/uploads/sites/133/2025/08/HospitalDirectory_Website-1.pdf", "WA": "https://doh.wa.gov/sites/default/files/2022-02/345299.pdf", "WV": "https://dhhr.wv.gov/oems/Documents/stoke%20center%20list%20%205_13_22.pdf"},
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  day: iso => new Date(iso).toLocaleDateString('en-US', {year: 'numeric', month: 'short', day: 'numeric'}),
  counted: s => !s.lead || s.status === 'yes',
  isUS: s => !s.country || s.country === 'US',
  cc: s => s.country || 'US',
  country: c => { try { return (Sites.names ??= new Intl.DisplayNames(['en'], {type: 'region'})).of(c); } catch { return c; } },
  level: (s, k = s.level) => (Sites.isUS(s) ? Sites.LEVELS : Sites.WORLD)[k] || Sites.LEVELS[k],
  place: s => [s.address, s.city, Sites.isUS(s) ? `${s.state}${s.zip ? ' ' + s.zip : ''}` : s.region !== s.city && s.region].filter(Boolean).join(', '),
  /* who lists a hospital, and at what level: [text, link] pairs */
  sources: s => (s.cert || []).map(c => {
    const via = c.via && Sites.STATES[c.via], who = c.who || Sites.CERT[c.by]?.[0] || (Sites.STATES[c.by] ? `${Sites.STATES[c.by]} state list` : 'Hospital website');
    return [`${who}: ${c.as}${via ? ` (from the ${via} state list)` : c.from ? ` (from ${c.from})` : ''}`, c.url || Sites.LISTS[c.via || c.by] || Sites.CERT[c.by]?.[1]];
  }),
  /* why a hospital is flagged, or '' */
  flag: s => s.split ? `People disagree: ${s.split}` : s.conflict ? `Sources disagree${s.conflict === true ? ' on the level' : `: ${s.conflict}`}` : s.cert_level && s.level === s.listed ? 'The source lists a different level' : '',
  async load() {
    const get = f => fetch(f === 'countries' ? '/sites/countries.json' : `/api/site-data/?file=${f}`).then(r => { if (!r.ok) throw 0; return r.json(); });
    const [us, world, bounds, leads] = await Promise.all([...['sites', 'world', 'countries'].map(get), get('leads').catch(() => [])]);
    /* leads are hospitals we could not prove. They stay out of the list, the counts and the map until someone verifies them */
    const sites = us.concat(world, leads.map(s => ({...s, lead: true, level: 'ASK'})));
    /* `verified` in world.json is a check that came to us outside the page, such as a list from specialists in that country */
    let rows = [], live = true;
    try {
      const r = await fetch('/api/site-checks/', {signal: AbortSignal.timeout(20000)});
      if (!r.ok) throw 0;
      rows = (await r.json()).rows;
    } catch { live = false; }
    const byId = new Map(sites.map(s => [s.id, {...s, listed: s.level, checks: s.verified ? [{site: s.id, level: s.level, ...s.verified}] : []}]));
    byId.forEach(Sites.settle);
    rows.forEach(r => Sites.apply(byId, r));
    return {byId, live, bounds};
  },
  apply(byId, r) {
    if (r.added && !byId.has(r.site)) byId.set(r.site, {id: r.site, ...r.added, addedBy: r.by, listed: r.level, checks: []});
    const s = byId.get(r.site);
    if (s) { s.checks.push(r); Sites.settle(s); }
  },
  /* Each person's latest answer counts, and of those the newest Verify or Reject decides.
     Unknown is recorded but never replaces what someone else said. Earlier answers stay in the history.
     status is 'yes', 'no', 'unknown' or 'todo'; `check` is the answer that decided it */
  settle(s) {
    const people = new Map();
    s.checks.forEach(c => { const k = c.by.trim().toLowerCase(); people.delete(k); people.set(k, c); });
    const latest = [...people.values()], said = latest.filter(c => c.answer !== 'unknown'), last = said.at(-1);
    const no = said.filter(c => c.level === 'NO'), yes = said.filter(c => c.level !== 'NO'), names = a => a.map(c => c.by).join(', ');
    s.people = latest.length;
    s.check = last || latest.at(-1);
    s.status = last ? (last.level === 'NO' ? 'no' : 'yes') : latest.length ? 'unknown' : 'todo';
    s.level = last ? last.level : s.listed;
    s.split = no.length && yes.length ? `verified by ${names(yes)}; rejected by ${names(no)}` : '';
  },
  /* the level a Verify stands for: the one shown, or plain "does thrombectomy" where it was not confirmed */
  verifyLevel(s) {
    const l = [s.level, ...s.checks.map(c => c.level).reverse(), s.listed].find(l => l && l !== 'NO' && l !== 'ASK');
    return l || (Sites.isUS(s) ? 'PSC' : 'MT');
  },
};
