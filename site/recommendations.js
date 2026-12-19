/* Center and regional stroke-system recommendations mapped to MTAS ratings.
   Grounded in:
   - Aroor SR et al. Stroke. 2025;56(1):158-167 (doi:10.1161/STROKEAHA.124.047805)
   - Prabhakaran S et al. 2026 AHA/ASA Guideline for the Early Management of Patients With Acute Ischemic Stroke.
     Stroke. 2026;57(8):e316-e436 (doi:10.1161/STR.0000000000000513)
   - Majidi S et al. Endovascular Thrombectomy in Medium and Distal Vessel Occlusions: A Focused Guideline From
     the SVIN Guidelines and Practice Standards Committee. Stroke Vasc Interv Neurol. 2026;6(4):e002314
     (doi:10.1161/SVIN.125.002314)

   Content rules:
   - Never assign qualitative cut-points (e.g., good/poor) to the total MTAS score.
   - Recommendations target individual attribute barriers (0-3) and cross-attribute system patterns.
   - For center quality improvement and regional system planning, not individual patient decisions. */
(function (root) {
  'use strict';

  const BARRIER_NAMES = ['Information', 'Physical', 'Financial'];

  const GUIDELINES = {
    mtas: {
      short: 'Aroor et al. 2025 (MTAS)',
      citation: 'Aroor SR, Zevallos CB, Asif KS, et al. Mechanical Thrombectomy Access Score: a systematic review and modified Delphi of global barriers to endovascular therapy. Stroke. 2025;56(1):158-167.',
      doi: '10.1161/STROKEAHA.124.047805'
    },
    aha2026: {
      short: '2026 AHA/ASA AIS Guideline',
      citation: 'Prabhakaran S, Gonzalez NR, Zachrison KS, et al. 2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke: a guideline from the American Heart Association/American Stroke Association. Stroke. 2026;57(8):e316-e436.',
      doi: '10.1161/STR.0000000000000513'
    },
    svin2026: {
      short: '2026 SVIN DMVO Guideline',
      citation: 'Majidi S, Mehta A, Al-Kasab S, et al. Endovascular thrombectomy in medium and distal vessel occlusions: a focused guideline from the Society of Vascular and Interventional Neurology Guidelines and Practice Standards Committee. Stroke Vasc Interv Neurol. 2026;6(4):e002314.',
      doi: '10.1161/SVIN.125.002314'
    }
  };

  /* Attribute-level guidance indexed by published MTAS attribute id and score level (0 to 3). */
  const ITEMS = {
    edu: {
      scope: 'Center & regional',
      roles: ['Vascular neurologist', 'Emergency physician', 'EMS leader', 'Hospital administrator', 'Ministry or public health official'],
      levels: [
        {
          title: 'Launch community stroke-recognition campaigns',
          summary: 'Establish structured public education teaching stroke warning signs and immediate emergency-services activation across diverse communities.',
          actions: [
            'Deploy recurring warning-sign messaging (such as FAST/BE-FAST and calling emergency services immediately) through hospital outreach, primary care clinics, schools, and local media.',
            'Tailor materials for local languages, literacy levels, and demographic or socioeconomic groups facing the largest prehospital delays.'
          ],
          basis: 'AHA/ASA 2026 Section 2.1 recommends public education programs on stroke recognition targeting diverse populations to close knowledge gaps and reduce prehospital delay (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 2.1 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Extend urban stroke education to rural catchments',
          summary: 'Expand existing urban awareness programs into surrounding suburban and rural referral areas to reduce geographic disparities in arrival times.',
          actions: [
            'Partner with spoke hospitals, rural primary care practices, and community organizations to deliver culturally adapted stroke warning-sign campaigns.',
            'Pair community messaging with targeted refresher education for primary care clinicians and local EMS personnel.'
          ],
          basis: 'AHA/ASA 2026 Section 2.1 emphasizes equitable outreach across demographic, socioeconomic, and geographic groups alongside healthcare-provider education (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 2.1 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Sustain longitudinal campaigns and link to national efforts',
          summary: 'Maintain continuous, multi-channel public education so stroke-recognition gains do not decay between episodic regional drives.',
          actions: [
            'Schedule sustained, repeating regional campaigns coordinated with national stroke-awareness initiatives and local emergency-dispatch services.',
            'Track onset-to-arrival times by ZIP code or district in your stroke registry to direct follow-up outreach toward high-delay communities.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.1 and 2.10 support sustained community education (Class 1, LOE B-NR) paired with registry tracking to identify persistent prehospital disparities (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.1 & 2.10 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Incorporate equity audits and pediatric stroke awareness',
          summary: 'Maintain comprehensive local-to-national campaigns while auditing reach in underserved groups and adding pediatric stroke recognition.',
          actions: [
            'Audit arrival delays across age, language, and rural/urban subgroups to sustain equitable public preparedness.',
            'Include pediatric acute stroke warning signs in family, school, and primary-care outreach alongside the first-ever AHA/ASA 2026 pediatric acute stroke guidance.'
          ],
          basis: 'AHA/ASA 2026 Section 2.1 (Class 1, LOE B-NR) reinforces equity-focused stroke preparedness and introduces dedicated pediatric acute ischemic stroke care pathways.',
          evidence: 'AHA/ASA 2026 · Sec. 2.1 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        }
      ]
    },

    ems: {
      scope: 'Regional',
      roles: ['EMS leader', 'Emergency physician', 'Hospital administrator', 'Ministry or public health official'],
      levels: [
        {
          title: 'Address emergency-transport access and dispatch recognition',
          summary: 'Pair public messaging on calling emergency services with EMS dispatch stroke screening and engagement on ambulance availability and affordability.',
          actions: [
            'Collaborate with EMS medical directors to implement a standardized telephone stroke assessment tool at emergency dispatch to speed ambulance prioritization.',
            'Engage municipal leaders, payers, and hospital leadership on ambulance availability and out-of-pocket transport cost barriers driving private-vehicle arrivals.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.1–2.3 recommend public stroke-preparedness outreach (Class 1, LOE B-NR) and EMS dispatch telephone stroke screening tools (Class 2a, LOE B-NR) to shorten prehospital times.',
          evidence: 'AHA/ASA 2026 · Sec. 2.1–2.3 · Class 1 / 2a',
          sources: ['aha2026', 'mtas']
        },
        {
          title: 'Reduce walk-in arrivals through EMS integration and outreach',
          summary: 'Audit why most stroke patients arrive without EMS and strengthen dispatch screening, response reliability, and hospital-EMS feedback.',
          actions: [
            'Track the share of walk-in versus EMS stroke arrivals at your center by catchment area to pinpoint cost, wait-time, or awareness barriers.',
            'Ensure EMS agencies use telephone dispatch screening (Class 2a, LOE B-NR), brief field stroke scales (Class 1, LOE A), and hospital prenotification (Class 1, LOE B-NR) so EMS arrival measurably accelerates care.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.2–2.3 tie structured EMS dispatch, validated field screening (Class 1, LOE A), and hospital prenotification (Class 1, LOE B-NR) to faster reperfusion and lower in-hospital mortality.',
          evidence: 'AHA/ASA 2026 · Sec. 2.2–2.3 · Class 1 (LOE A/B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Close neighborhood EMS gaps and monitor prehospital metrics',
          summary: 'Partner with EMS leadership to push EMS utilization higher while auditing dispatch, on-scene, and prenotification performance.',
          actions: [
            'Review prehospital quality indicators jointly with EMS agencies: dispatch times, documented stroke screen, blood glucose check, last-known-well time, and ED prenotification.',
            'Focus community outreach on subpopulations with disproportionately high private-transport arrival rates.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.2–2.3 emphasize prehospital quality metric tracking, field stroke screening (Class 1, LOE A), and prenotification (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 2.2–2.3 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Evaluate Mobile Stroke Unit integration where feasible',
          summary: 'Sustain high EMS utilization with closed-loop feedback and evaluate Mobile Stroke Unit (MSU) deployment in dense, integrated systems.',
          actions: [
            'Continue routine EMS-to-hospital case feedback covering prehospital stroke-screen accuracy, on-scene duration, and door-to-treatment times.',
            'In well-resourced urban or regional networks where an MSU can be integrated into local EMS dispatch, evaluate MSU deployment for CT-equipped prehospital thrombolysis.'
          ],
          basis: 'AHA/ASA 2026 Section 2.5 recommends Mobile Stroke Units over conventional EMS where operational and integrated into local systems of care to accelerate thrombolysis and improve functional outcomes (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.5 · Class 1',
          sources: ['aha2026']
        }
      ]
    },

    lvo: {
      scope: 'Regional',
      roles: ['EMS leader', 'Vascular neurologist', 'Neurointerventionalist', 'Emergency physician'],
      levels: [
        {
          title: 'Establish designated stroke-center EMS routing and field screening',
          summary: 'Replace nearest-hospital transport with validated EMS stroke screening and destination protocols directing patients to designated stroke centers.',
          actions: [
            'Adopt a brief, validated prehospital stroke assessment tool across regional EMS agencies to identify suspected acute stroke and LVO in the field.',
            'Work with regional regulators and EMS medical directors to route suspected stroke patients to designated stroke-capable centers rather than non-stroke hospitals.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.3–2.4 recommend brief validated prehospital stroke assessment tools (Class 1, LOE A) and regional EMS destination protocols matched to certified stroke-center capabilities.',
          evidence: 'AHA/ASA 2026 · Sec. 2.3–2.4 · Class 1 (LOE A)',
          sources: ['aha2026']
        },
        {
          title: 'Add validated LVO screening and calibrate regional destination rules',
          summary: 'Integrate prehospital LVO severity screening with a local-system destination policy balancing direct EVT transport against spoke transfer speed.',
          actions: [
            'Train EMS crews on a single regional LVO severity scale paired with standardized last-known-well assessment and hospital prenotification.',
            'Calibrate bypass criteria to real local performance: route suspected LVO directly to an EVT-capable hospital where spoke transfer times are slow, while keeping nearest thrombolytic-center routing only if local IVT and DIDO times are consistently fast (direct transport: Class 2a with a local thrombectomy center, Class 2b without one).'
          ],
          basis: 'AHA/ASA 2026 Section 2.4 adopts context-dependent destination management—supporting direct transport where a thrombectomy center is local (Class 2a) and allowing it where one is not and rapid interhospital transfer is absent (Class 2b), while noting routine 45–60 min extra bypass in well-optimized local networks offers no 3-month benefit (Class 3: No Benefit).',
          evidence: 'AHA/ASA 2026 · Sec. 2.3–2.4 · Class 1 / 2a / 2b / 3',
          sources: ['aha2026']
        },
        {
          title: 'Standardize LVO triage adherence and audit bypass thresholds',
          summary: 'Move from inconsistent bypass adherence to unified regional EMS protocols backed by outcome feedback and explicit travel-time thresholds.',
          actions: [
            'Publish clear regional transport-time cutoffs and audit protocol adherence quarterly with EMS agencies, reviewing both missed LVOs and overtriage.',
            'Verify that prehospital protocols avoid unproven routine prehospital blood-pressure lowering or glyceryl trinitrate (Class 3) and note that adult stroke scales perform poorly in children (Class 2b).'
          ],
          basis: 'AHA/ASA 2026 Sections 2.3–2.4 recommend validated prehospital scales (Class 1, LOE A), system-calibrated destination policies (avoiding routine 45–60 min extra bypass where spoke transfer is rapid; Class 3: No Benefit), and excluding ineffective prehospital BP/GTN interventions (Class 3).',
          evidence: 'AHA/ASA 2026 · Sec. 2.3–2.4 · Class 1 / Class 3',
          sources: ['aha2026']
        },
        {
          title: 'Maintain LVO triage audits and align with 2026 DMVO and pediatric updates',
          summary: 'Keep prehospital bypass calibrated to live transfer metrics while updating EMS training on pediatric limitations and non-LVO/DMVO pathways.',
          actions: [
            'Continuously audit triage accuracy, onset-to-puncture times, and spoke-vs-hub load to verify bypass thresholds remain beneficial as local transfer times evolve.',
            'Educate EMS personnel that adult prehospital screening tools perform poorly in pediatric stroke (Class 2b) and that non-LVO or milder suspected distal-vessel presentations still require rapid access to IV thrombolysis.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.3–2.4 (Class 1, LOE A; pediatric screening Class 2b) and SVIN 2026 DMVO guidance emphasize rapid thrombolysis access without routine unselected bypass for distal branch occlusions.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 2.3–2.4',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    trn: {
      scope: 'Center & regional',
      roles: ['Hospital administrator', 'EMS leader', 'Emergency physician', 'Vascular neurologist', 'Neurointerventionalist'],
      levels: [
        {
          title: 'Build formal hub-spoke transfer agreements and pre-transfer alerts',
          summary: 'Establish written interhospital transfer agreements, a single-call transfer line, and mandatory pre-transfer communication with EMS and hub teams.',
          actions: [
            'Create formal agreements between referring hospitals, EVT-capable hubs, and interfacility EMS agencies prioritizing acute stroke transfer dispatch.',
            'Implement direct pre-transfer communication so the receiving EVT center confirms acceptance and activates neurointerventional teams before departure.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.4 and 2.9 strongly recommend formal hospital and EMS agreements and standardized protocols prioritizing interhospital transfer to reduce door-in–door-out (DIDO) times (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 2.4 & 2.9 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Formalize official transfer protocols and electronic image sharing',
          summary: 'Replace informal provider-to-provider phone or text transfers with standardized hub-and-spoke transfer agreements and rapid cloud imaging transfer.',
          actions: [
            'Adopt written spoke-to-hub transfer criteria, priority EMS ambulance dispatch (or "keep EMS on scene" workflows for high-probability LVO), and standardized handoff checklists.',
            'Deploy electronic/cloud NCCT and CTA image sharing so hub neurointerventionalists review anatomy before transfer rather than repeating scans on arrival.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.4 and 2.9 recommend formal interhospital transfer agreements and streamlined communication pathways to minimize DIDO delays (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 2.4 & 2.9 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Monitor DIDO times (target ≤120 min) and streamline drip-and-ship',
          summary: 'Add systematic DIDO and transfer-time tracking with regular spoke-hub feedback and single-bolus tenecteplase to accelerate interfacility transfers.',
          actions: [
            'Measure and report door-in–door-out (DIDO) times for every transferred EVT candidate, targeting ≤120 minutes through parallel imaging, consent, and ambulance activation.',
            'Consider transitioning eligible drip-and-ship IV thrombolysis protocols to single-bolus tenecteplase (Class 1 within 4.5 h) to eliminate infusion-pump delays during ambulance transfer.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.4, 2.9, and IVT recommendations endorse active DIDO reduction (Class 1, LOE B-NR), cite ≤120 minutes as the recommended target, and support either tenecteplase or alteplase as Class 1 within 4.5 hours.',
          evidence: 'AHA/ASA 2026 · Sec. 2.4 & 2.9 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Align monitored transfer networks with 2026 EVT and DMVO selection',
          summary: 'Sustain DIDO benchmarking while updating hub-spoke transfer criteria for expanded 2026 LVO indications and selective DMVO review.',
          actions: [
            'Update regional transfer criteria to rapidly move eligible patients meeting 2026 Class 1 EVT criteria—including large-core anterior LVO (ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h) and basilar artery occlusion (NIHSS ≥10 within 24 h).',
            'Use hub vascular-imaging review before transfer so patients with disabling dominant M2 occlusions transfer promptly while non-indicated distal/non-dominant occlusions avoid unnecessary transfer.'
          ],
          basis: 'AHA/ASA 2026 (Class 1 for basilar EVT and for large-core ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h; Class 3: No Benefit for non-dominant/distal branch EVT) and SVIN 2026 DMVO guidance support hub imaging review to focus transfer capacity on EVT-eligible patients.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 2.4 & EVT',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    edt: {
      scope: 'Center',
      roles: ['Emergency physician', 'Vascular neurologist', 'Hospital administrator'],
      levels: [
        {
          title: 'Implement a standardized ED Code Stroke triage protocol',
          summary: 'Establish an immediate Code Stroke activation pathway mobilizing a multidisciplinary team on arrival to achieve rapid imaging and reperfusion.',
          actions: [
            'Institute a single-call Code Stroke alert mobilizing emergency medicine, neurology/telestroke, radiology, nursing, and pharmacy with direct-to-CT workflows.',
            'Set explicit center benchmarks: initial brain imaging within 25 minutes of arrival (Class 1, LOE B-NR) and IV thrombolysis (alteplase or tenecteplase) within 60 minutes (ideally 30–45 minutes) without waiting for non-essential labs.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.7 and 3.2 recommend organized multidisciplinary acute stroke teams (Class 1), emergent brain imaging within 25 minutes (Class 1, LOE B-NR), and rapid IV thrombolysis within 4.5 hours (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.7 & 3.2 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Standardize Code Stroke execution across all shifts and EDs',
          summary: 'Eliminate site-to-site and off-hours variation by making standardized triage checklists, parallel order sets, and time-metric audits universal.',
          actions: [
            'Deploy uniform Code Stroke order sets, point-of-care glucose checks, and bedside NIHSS scoring across every ED receiving stroke patients, including nights and weekends.',
            'Audit door-to-CT (≤25 min), door-to-needle (≤60 min), and door-to-puncture times monthly with team debriefs for delays.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.7 and 2.10 endorse standardized acute stroke team workflows (Class 1) and continuous quality improvement tracking (Class 1) to eliminate in-hospital delays.',
          evidence: 'AHA/ASA 2026 · Sec. 2.7 & 2.10 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Integrate mandatory EMS prenotification into Code Stroke alerts',
          summary: 'Link EMS field alerts directly to ED Code Stroke pre-activation so the stroke team and CT scanner are ready before ambulance arrival.',
          actions: [
            'Establish a dedicated EMS-to-ED prenotification channel triggering pre-registration, CT scanner hold, and Code Stroke team arrival prior to patient handoff.',
            'Track the percentage of EMS stroke arrivals with documented prenotification and compare door-to-imaging and door-to-needle times with and without prenotification.'
          ],
          basis: 'AHA/ASA 2026 Section 2.3 recommends EMS prenotification of the receiving hospital (Class 1, LOE B-NR) to compress door-to-imaging and door-to-needle times and reduce in-hospital mortality.',
          evidence: 'AHA/ASA 2026 · Sec. 2.3 & 2.7 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Update Code Stroke protocols for 2026 thrombolysis and pediatric guidance',
          summary: 'Refine established prenotification-driven ED protocols with 2026 AHA/ASA updates on tenecteplase, minor non-disabling stroke, and pediatric pathways.',
          actions: [
            'Include either single-bolus tenecteplase or alteplase as Class 1 IV thrombolysis options within 4.5 hours for clearly disabling deficits, while directing minor non-disabling non-cardioembolic strokes to dual antiplatelet therapy rather than IVT (Class 3).',
            'Add a dedicated pediatric acute stroke alert pathway (ages 28 days to 18 years) with rapid pediatric neurology and MRI/MRA coordination per the 2026 guideline.'
          ],
          basis: 'AHA/ASA 2026 establishes Class 1 equivalence for alteplase and tenecteplase within 4.5 h, Class 3 against IVT for minor non-disabling deficits, and first-ever pediatric acute stroke alert guidance.',
          evidence: 'AHA/ASA 2026 · Sec. 2.7 & IVT · Class 1 / Class 3',
          sources: ['aha2026']
        }
      ]
    },

    cta: {
      scope: 'Center & regional',
      roles: ['Emergency physician', 'Vascular neurologist', 'Neurointerventionalist', 'Hospital administrator'],
      levels: [
        {
          title: 'Institute 24/7 emergent NCCT plus CTA without creatinine delays',
          summary: 'Build immediate non-contrast CT and cervical-to-intracranial CTA into the acute stroke pathway for suspected AIS within 24 hours.',
          actions: [
            'Acquire initial non-contrast CT within 25 minutes (Class 1, LOE A/B-NR) followed immediately by cervical and intracranial CTA in a single scanner session for potential EVT candidates within 24 hours.',
            'Remove institutional policies requiring serum creatinine results before contrast CTA in suspected acute LVO (Class 1, LOE B-NR).'
          ],
          basis: 'AHA/ASA 2026 Section 3.2 recommends emergent brain imaging (Class 1, LOE A; ≤25 min, LOE B-NR) and noninvasive vascular imaging without delaying for serum creatinine (Class 1, LOE B-NR).',
          evidence: 'AHA/ASA 2026 · Sec. 3.2 · Class 1 (LOE A/B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Expand emergent CTA protocols to referring primary stroke centers',
          summary: 'Move LVO vascular imaging upstream from EVT hubs alone to primary and spoke hospitals with rapid image sharing.',
          actions: [
            'Equip primary stroke centers to run combined NCCT + CTA during the initial Code Stroke scan—without waiting for serum creatinine (Class 1, LOE B-NR)—and without delaying IV thrombolysis.',
            'Implement immediate electronic/teleradiology image sharing with hub neurointerventionalists to cut duplicate imaging and speed transfer decisions.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.8 and 3.2 support rapid noninvasive vascular imaging without creatinine delay (Class 1, LOE B-NR) paired with teleradiology review (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.8 & 3.2 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Extend routine CTA and image sharing to non-thrombolytic spoke EDs',
          summary: 'Standardize Code Stroke CTA across community and acute stroke-ready EDs while protecting rapid IV thrombolysis initiation.',
          actions: [
            'Roll out standardized NCCT + CTA protocols with creatinine-waiver policies and cloud image transfer at referring EDs that do not administer IV thrombolysis.',
            'Verify that IV thrombolysis within 4.5 hours is initiated immediately after NCCT excludes hemorrhage and is never delayed waiting for CTA interpretation or advanced perfusion scans.'
          ],
          basis: 'AHA/ASA 2026 Section 3.2 emphasizes immediate vascular imaging without creatinine waits (Class 1, LOE B-NR) while ensuring IV thrombolysis in clearly disabling early-window strokes is not delayed for advanced imaging.',
          evidence: 'AHA/ASA 2026 · Sec. 3.2 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Add 2026 ASPECTS, perfusion mismatch, pediatric MRI, and DMVO criteria',
          summary: 'Leverage universal CTA infrastructure to support expanded 2026 EVT/IVT windows, pediatric MRI/MRA pathways, and precise DMVO triage.',
          actions: [
            'Standardize baseline ASPECTS and posterior-circulation imaging interpretation to identify newly Class 1 EVT candidates with basilar artery occlusion up to 24 hours or large core (ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h), plus CTP/MRI mismatch for extended-window thrombolysis and EVT.',
            'Use high-resolution CTA and perfusion profiles to distinguish disabling dominant M2 occlusions (where EVT remains reasonable per SVIN 2026) from non-dominant/distal occlusions, and prioritize MRI/MRA in suspected pediatric AIS when feasible (Class 2a).'
          ],
          basis: 'AHA/ASA 2026 Section 3.2 (Class 1 vascular imaging; Class 2a pediatric MRI/MRA; expanded large-core/basilar/extended-window selection) and SVIN 2026 DMVO imaging triage recommendations.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 3.2',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    edx: {
      scope: 'Center',
      roles: ['Emergency physician', 'Vascular neurologist', 'Hospital administrator'],
      levels: [
        {
          title: 'Build ED stroke competency and bridge coverage with telestroke',
          summary: 'Develop emergency-clinician stroke expertise through structured training while pairing immediately with 24/7 telestroke consultation.',
          actions: [
            'Designate an ED physician and nursing stroke champion, mandate annual NIHSS certification, and run quarterly Code Stroke simulations.',
            'Connect the ED to a 24/7 audio-video telestroke hub so stroke-trained vascular neurologists support every acute thrombolysis and EVT transfer decision.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.1, 2.7, and 2.8 recommend multidisciplinary stroke teams (Class 1), clinician stroke education (Class 1), and telestroke consultation where on-site neurology is unavailable (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.7 & 2.8 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Formalize multidisciplinary ED stroke teams across receiving sites',
          summary: 'Expand structured stroke-trained coverage across receiving EDs using combined on-site champions, continuing education, and hub telestroke.',
          actions: [
            'Ensure every ED receiving acute stroke patients has defined 24/7 access to stroke-trained clinicians—on-site at hubs and via formal telestroke protocols at spokes.',
            'Provide structured training for emergency physicians on 2026 thrombolysis eligibility, rapid vascular imaging, and blood-pressure management around reperfusion.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.7 and 2.8 support organized multidisciplinary stroke teams and 24/7 neurological expertise (on-site or via telestroke; Class 1) to accelerate treatment.',
          evidence: 'AHA/ASA 2026 · Sec. 2.7 & 2.8 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Close off-hours and spoke gaps in ED stroke expertise',
          summary: 'Achieve consistent 24/7 specialist-backed acute stroke evaluation across nights, weekends, and smaller network EDs.',
          actions: [
            'Audit door-to-needle and door-to-puncture performance by time of day and day of week to identify off-hours expertise gaps.',
            'Backstop any non-specialist shifts with formal telestroke coverage and joint ED–neurology quality-review rounds.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.7, 2.8, and 2.10 link continuous 24/7 acute stroke expertise and registry performance feedback (Class 1) to reliable treatment timelines.',
          evidence: 'AHA/ASA 2026 · Sec. 2.7–2.10 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Update ED stroke teams on 2026 AHA/ASA and SVIN care pathways',
          summary: 'Keep 24/7 stroke-trained ED teams current on 2026 guideline shifts and leverage center specialists to support regional spoke networks.',
          actions: [
            'Incorporate 2026 AHA/ASA updates—tenecteplase, DAPT for minor non-disabling stroke, expanded large-core/basilar EVT, and pediatric stroke pathways—plus SVIN 2026 DMVO selection criteria into annual team education.',
            'Deploy center vascular neurology expertise as a hub resource for regional telestroke, EMS feedback, and spoke-hospital mentoring.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.7–2.9 (Class 1) and SVIN 2026 emphasize multidisciplinary coordination across updated acute ischemic stroke pathways.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 2.7–2.9',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    tel: {
      scope: 'Center & regional',
      roles: ['Vascular neurologist', 'Emergency physician', 'Hospital administrator', 'Ministry or public health official'],
      levels: [
        {
          title: 'Establish a 24/7 audio-video telestroke and teleradiology network',
          summary: 'Deploy formal hub-and-spoke telestroke consultation and remote brain-imaging review to deliver immediate vascular neurology expertise to underserved EDs.',
          actions: [
            'Partner with a certified TSC or CSC hub to provide 24/7 two-way audio-video neurological evaluation and real-time teleradiology review of emergent NCCT and CTA.',
            'Pair telestroke deployment with explicit IV thrombolysis protocols and written interhospital transfer agreements so remote consults translate into faster reperfusion.'
          ],
          basis: 'AHA/ASA 2026 Section 2.8 recommends telestroke consultation and teleradiology imaging review (Class 1) to guide acute reperfusion decisions when on-site vascular neurology is absent, paired with structured transfer workflows.',
          evidence: 'AHA/ASA 2026 · Sec. 2.8 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Standardize telestroke activation and coverage across spoke EDs',
          summary: 'Eliminate inconsistent telestroke usage by embedding mandatory activation triggers and integrated image viewing across rural and community EDs.',
          actions: [
            'Define automatic Code Stroke telestroke activation criteria (including suspected LVO and extended-window presentations up to 24 hours) at every spoke without 24/7 on-site neurology.',
            'Monitor telestroke call-to-video response times, spoke door-to-needle times, and DIDO transfer intervals.'
          ],
          basis: 'AHA/ASA 2026 Section 2.8 supports institutional investment in reliable 24/7 telestroke and teleradiology systems (Class 1) combined with localized workflow tracking to improve transfer and treatment speed.',
          evidence: 'AHA/ASA 2026 · Sec. 2.8 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Upgrade informal phone/text consults to a formal telestroke network',
          summary: 'Transition ad-hoc phone or text consultations into a structured 24/7 audio-video telestroke and teleradiology platform with transfer integration.',
          actions: [
            'Replace informal phone/text decision-making with reliable high-definition audio-video examination and direct PACS/cloud CTA viewing to maximize diagnostic accuracy for thrombolysis and EVT triage.',
            'Embed formal hub-spoke transfer escalation and standardized EHR documentation into the telestroke workflow so consultations actively shorten DIDO times.'
          ],
          basis: 'AHA/ASA 2026 Section 2.8 highlights high diagnostic agreement of hub telestroke/teleradiology evaluations (Class 1) and notes that telestroke requires structured local workflows to improve transfer timelines.',
          evidence: 'AHA/ASA 2026 · Sec. 2.8 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Use established telestroke networks for 2026 extended-window and DMVO triage',
          summary: 'Optimize mature telestroke networks to screen expanded 2026 EVT indications rapidly and prevent unnecessary transfers for non-indicated distal occlusions.',
          actions: [
            'Ensure hub telestroke and teleradiology workflows support rapid ASPECTS, basilar CTA, and perfusion-mismatch review up to 24 hours, as well as pediatric tele-neurology escalation where available.',
            'Use hub tele-review of vascular imaging to identify disabling dominant M2 occlusions for transfer while guiding local IVT and medical management for non-dominant/distal occlusions per AHA/ASA 2026 and SVIN 2026.'
          ],
          basis: 'AHA/ASA 2026 Section 2.8 (Class 1) and SVIN 2026 DMVO guidance support hub imaging and specialist review to tailor transfer decisions and optimize regional EVT capacity.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 2.8',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    ops: {
      scope: 'Center & regional',
      roles: ['Neurointerventionalist', 'Neurosurgeon', 'Hospital administrator', 'Ministry or public health official'],
      levels: [
        {
          title: 'Build accredited neurointerventional workforce pipelines and interim hub links',
          summary: 'Initiate formal neurointerventional training and credentialing pathways while securing reliable interregional EVT hub access in the interim.',
          actions: [
            'Establish institutional credentialing standards aligned with recognized neurointerventional training guidelines before launching or expanding local EVT coverage (Class 1).',
            'Support regional fellowship, proctoring, and multidisciplinary neurointerventional training pipelines while maintaining formal transfer links to established EVT hubs.'
          ],
          basis: 'AHA/ASA 2026 Section 2.9 states that hospitals providing EVT should credential neurointerventionalists using established, agreed-upon training and certification standards (Class 1) and track procedural outcomes (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.9 · Class 1',
          sources: ['aha2026', 'mtas']
        },
        {
          title: 'Consolidate hub call coverage and credential neurointerventionalists',
          summary: 'Strengthen 24/7 operator availability by concentrating volume at designated hubs, enforcing credentialing standards, and planning for rising 2026 EVT demand.',
          actions: [
            'Credential all EVT operators using established training and certification standards (Class 1) and concentrate limited operator capacity into sustainable regional hub call pools rather than low-volume fragmented centers.',
            'Forecast staffing needs for expanding 2026 Class 1 EVT indications—including large-core anterior LVO (ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h) and basilar artery occlusion.'
          ],
          basis: 'AHA/ASA 2026 Section 2.9 mandates standardized neurointerventionalist credentialing and comprehensive metric tracking (door-to-puncture, reperfusion, outcomes; Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.9 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Scale 24/7 call sustainability and benchmark EVT procedural outcomes',
          summary: 'Expand operator capacity to eliminate off-hours bottlenecks and systematically track door-to-puncture, reperfusion, and 90-day outcomes.',
          actions: [
            'Track center and operator metrics—door-to-puncture time, successful reperfusion (mTICI 2b/2c/3), symptomatic hemorrhage, and 90-day functional outcomes—within a stroke quality registry (Class 1).',
            'Ensure 24/7 call schedules and neurointerventional team staffing can accommodate rising large-core, extended-window, and basilar EVT volumes without delaying time to puncture.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.9–2.10 recommend tracking EVT time and reperfusion metrics (Class 1), standardized credentialing (Class 1), and quality-registry benchmarking (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.9–2.10 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Maintain outcome benchmarking and calibrate complex 2026 EVT selection',
          summary: 'Sustain rigorous credentialing and registry auditing while aligning experienced operators on large-core, pediatric, and selective DMVO protocols.',
          actions: [
            'Maintain routine registry review of door-to-puncture, first-pass mTICI 2b/2c/3 reperfusion, and 90-day outcomes (Class 1).',
            'Establish multidisciplinary case-selection criteria for expanded 2026 pathways—selected ASPECTS 0–2 (Class 2a), specialized pediatric LVO (Class 2a for age 6 and older, Class 2b for 28 days to 6 years), and selective disabling dominant M2 occlusions while avoiding routine non-dominant/distal EVT (AHA/ASA 2026 Class 3; SVIN 2026).'
          ],
          basis: 'AHA/ASA 2026 Section 2.9 (Class 1 credentialing/tracking; EVT updates) and SVIN 2026 emphasize operator expertise and disciplined patient selection for complex distal anatomy.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · Sec. 2.9 & EVT',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    ctr: {
      scope: 'Regional',
      roles: ['Hospital administrator', 'Ministry or public health official', 'Vascular neurologist', 'Neurointerventionalist'],
      levels: [
        {
          title: 'Develop a tiered regional stroke system and anchor hub EVT center',
          summary: 'Create a phased regional stroke network pairing local acute stroke-ready/primary certification with a plan to establish an accredited EVT hub.',
          actions: [
            'Certify existing hospitals as Acute Stroke Ready Hospitals (ASRH) or Primary Stroke Centers (PSC) with rapid IV thrombolysis, CTA, and telestroke while developing an accredited Thrombectomy-Capable or Comprehensive Stroke Center (TSC/CSC).',
            'Establish cross-regional transfer agreements and enroll hospitals in a stroke quality registry to document unmet LVO demand and outcomes.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.6, 2.9, and 2.10 recommend independently certified or state-designated tiered stroke centers (ASRH, PSC, TSC, CSC; Class 1, LOE B-NR) integrated with stroke registries (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.6 & 2.10 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Connect urban EVT hubs to certified spoke networks with registry tracking',
          summary: 'Formalize regional hub-and-spoke tiers around existing urban EVT centers and use registry data to guide strategic capacity growth.',
          actions: [
            'Pursue independent external certification or state designation across ASRH, PSC, TSC, and CSC tiers (Class 1, LOE B-NR) linked by written transfer protocols.',
            'Use stroke-registry catchment and transfer-time data (Class 1) to guide where additional TSC designation improves geographic access without diluting procedural volume.'
          ],
          basis: 'AHA/ASA 2026 Sections 2.6, 2.9, and 2.10 endorse tiered stroke-center certification (Class 1, LOE B-NR), regional system integration, and registry-driven quality improvement (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.6, 2.9 & 2.10 · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Close urban-rural EVT disparities through rural spokes and regional TSCs',
          summary: 'Extend equitable thrombectomy access beyond urban cores via strengthened rural ASRH/PSC spokes, telestroke, rapid transfers, and targeted regional hubs.',
          actions: [
            'Anchor rural areas with certified ASRH/PSC hospitals equipped for 24/7 telestroke, emergent CTA, single-bolus tenecteplase, and monitored DIDO transfer pathways (Class 1).',
            'Evaluate strategic regional TSC designation where case volume supports neurointerventional credentialing and quality benchmarks, and audit rural vs. urban outcomes in a stroke registry (Class 1).'
          ],
          basis: 'AHA/ASA 2026 Sections 2.6 and 2.10 emphasize ASRH/PSC anchors in rural settings, external stroke-center certification (Class 1, LOE B-NR), and registry benchmarking to reduce geographic disparities (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.6 & 2.10 · Class 1 (LOE B-NR)',
          sources: ['aha2026']
        },
        {
          title: 'Benchmark certified centers on equity, outcomes, and pediatric readiness',
          summary: 'Maintain external certification across urban and rural tiers while tracking risk-adjusted outcomes, safety-net equity, and pediatric referral links.',
          actions: [
            'Participate in a recognized stroke quality registry (such as Get With The Guidelines–Stroke; Class 1) to monitor risk-adjusted reperfusion rates, door-to-puncture times, and disparities across safety-net and rural populations.',
            'Define clear regional referral pathways to specialized pediatric-ready stroke centers for pediatric LVO evaluation and EVT (newly addressed in AHA/ASA 2026).'
          ],
          basis: 'AHA/ASA 2026 Sections 2.6 and 2.10 recommend certified stroke tiers (Class 1, LOE B-NR) and continuous quality-registry benchmarking (Class 1), alongside new specialized pediatric stroke-center pathways.',
          evidence: 'AHA/ASA 2026 · Sec. 2.6 & 2.10 · Class 1',
          sources: ['aha2026']
        }
      ]
    },

    dev: {
      scope: 'Center',
      roles: ['Neurointerventionalist', 'Neurosurgeon', 'Hospital administrator', 'Ministry or public health official'],
      levels: [
        {
          title: 'Secure essential first-line EVT device inventory and supply chains',
          summary: 'Establish reliable hospital procurement for core mechanical thrombectomy hardware to enable standard Class 1 LVO reperfusion.',
          actions: [
            'Prioritize stocking core access catheters and at least one proven first-line stent retriever or contact aspiration platform (Class 1) to achieve mTICI 2b/2c/3 reperfusion.',
            'Explore regional pooled purchasing, hospital-system contracting, or global access initiatives (such as SVIN Mission Thrombectomy) to lower unit device costs and prevent stockouts.'
          ],
          basis: 'AHA/ASA 2026 recommends stent retrievers, contact aspiration, or combined mechanical thrombectomy techniques as first-line standards of care for eligible LVO (Class 1).',
          evidence: 'AHA/ASA 2026 · EVT Devices · Class 1',
          sources: ['aha2026', 'mtas']
        },
        {
          title: 'Expand beyond a single device to both stent retriever and aspiration options',
          summary: 'Equip the neurointerventional suite with both stent retrievers and contact aspiration catheters to support first-line choice and combined rescue.',
          actions: [
            'Maintain both stent retriever and contact aspiration platforms on the shelf so operators can select first-line modality or combine techniques (Class 1) when facing refractory clots or challenging anatomy.',
            'Standardize inventory par levels around 24/7 emergency availability so device shortages never delay reperfusion.'
          ],
          basis: 'AHA/ASA 2026 establishes stent retrievers, contact aspiration (non-inferior to stent retrievers), and combined techniques as Class 1 first-line options to achieve rapid mTICI 2b/2c/3 reperfusion.',
          evidence: 'AHA/ASA 2026 · EVT Devices · Class 1',
          sources: ['aha2026']
        },
        {
          title: 'Broaden catheter sizing and low-profile options for expanded cases',
          summary: 'Add full-range guide, aspiration, and lower-profile micro-devices to handle rising 2026 LVO volume and selected disabling dominant M2 occlusions.',
          actions: [
            'Stock full-range proximal access, aspiration, and stent retriever sizes to support rising 2026 large-core and basilar artery EVT volumes without supply bottlenecks.',
            'Include appropriate lower-profile aspiration catheters and smaller-caliber stent retrievers for carefully selected disabling dominant M2 occlusions where distal navigation safety is critical.'
          ],
          basis: 'AHA/ASA 2026 (Class 1 first-line stent retriever/aspiration/combined EVT) and SVIN 2026 DMVO guidance highlight lower-profile, navigable hardware as an important technical consideration for selected dominant M2 procedures.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · EVT Technique',
          sources: ['aha2026', 'svin2026']
        },
        {
          title: 'Pair full device inventory with evidence-based DMVO stewardship',
          summary: 'Maintain Class 1 first-pass reperfusion workflows while ensuring specialized distal hardware is used selectively under updated 2026 guidelines.',
          actions: [
            'Track first-pass mTICI 2b/2c/3 reperfusion rates, complications, and per-case device utilization in your stroke registry to guide value-based inventory stewardship.',
            'Ensure availability of low-profile distal catheters does not drive routine unselected EVT in non-dominant/co-dominant M2, M3, ACA, or PCA occlusions (AHA/ASA 2026 Class 3: No Benefit; SVIN 2026).'
          ],
          basis: 'AHA/ASA 2026 (Class 1 EVT devices; Class 3: No Benefit for unselected non-dominant/distal EVT) and SVIN 2026 support selective use of low-profile distal devices primarily in disabling acute dominant M2 occlusions.',
          evidence: 'AHA/ASA 2026 & SVIN 2026 · EVT & DMVO',
          sources: ['aha2026', 'svin2026']
        }
      ]
    },

    cov: {
      scope: 'Center & regional',
      roles: ['Hospital administrator', 'Ministry or public health official', 'Vascular neurologist', 'Neurointerventionalist'],
      levels: [
        {
          title: 'Build registry evidence for public coverage and remove upfront payment barriers',
          summary: 'Use MTAS barrier data and stroke-registry outcomes to advocate for EVT reimbursement while protecting emergent patients from upfront payment delays.',
          actions: [
            'Establish institutional emergency-care pathways so inability to pay upfront never delays emergent imaging, IV thrombolysis, or LVO thrombectomy.',
            'Document local LVO burden, disability prevented, and outcomes in a stroke registry (Class 1) to build a health-economic case with health ministries and public insurers.'
          ],
          basis: 'Aroor et al. 2025 identifies health-insurance reimbursement as a primary financial barrier to global MT access; AHA/ASA 2026 Section 2.10 recommends stroke registries (Class 1) to track outcomes and equity gaps.',
          evidence: 'MTAS 2025 & AHA/ASA 2026 · Sec. 2.10 · Class 1',
          sources: ['mtas', 'aha2026']
        },
        {
          title: 'Advocate for bundled acute stroke reimbursement without pre-authorization',
          summary: 'Address major coverage gaps by pursuing bundled payer reimbursement across imaging, thrombolysis, transfer, and EVT.',
          actions: [
            'Audit uninsured or underinsured EVT exclusions in your stroke registry (Class 1) to quantify financial attrition along the acute stroke pathway.',
            'Work with payers and health authorities to eliminate prior-authorization delays for emergency LVO reperfusion and bundle CTA, thrombolysis, interhospital transport, and EVT coverage.'
          ],
          basis: 'Aroor et al. 2025 frames insurance coverage as a core quantifiable policy lever; AHA/ASA 2026 Section 2.10 supports registry data (Class 1) to expose socioeconomic barriers in acute stroke care.',
          evidence: 'MTAS 2025 & AHA/ASA 2026 · Sec. 2.10 · Class 1',
          sources: ['mtas', 'aha2026']
        },
        {
          title: 'Close remaining payer gaps and align coverage with 2026 EVT indications',
          summary: 'Extend coverage across safety-net and rural populations and update reimbursement policies for expanded 2026 guideline criteria.',
          actions: [
            'Use registry equity audits (Class 1) to identify patient groups still facing high out-of-pocket costs for interhospital transport, telestroke, or EVT devices.',
            'Engage payers to update coverage criteria for newly Class 1 2026 indications—including large-core anterior LVO (ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h), basilar artery occlusion, extended 6–24 h windows, and single-bolus tenecteplase.'
          ],
          basis: 'AHA/ASA 2026 broadens Class 1 reperfusion indications (tenecteplase, large-core ASPECTS 3–5, basilar EVT) and emphasizes registry-tracked equity across healthcare settings (Section 2.10, Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.10 & EVT · Class 1',
          sources: ['aha2026', 'mtas']
        },
        {
          title: 'Ensure payer policies cover 2026 guideline updates and telestroke/MSU care',
          summary: 'Keep mature reimbursement frameworks synchronized with 2026 AHA/ASA clinical updates and monitor safety-net access equity.',
          actions: [
            'Confirm payer reimbursement covers single-bolus tenecteplase, extended-window perfusion imaging, expanded large-core/basilar/pediatric EVT pathways, telestroke consults, and Mobile Stroke Units where deployed.',
            'Continue tracking socioeconomic and insurance-stratified treatment rates and 90-day outcomes in your stroke quality registry (Class 1).'
          ],
          basis: 'AHA/ASA 2026 Sections 2.5, 2.8, and 2.10 support sustainable institutional resourcing for MSUs (Class 1), 24/7 telestroke (Class 1), and equity-focused stroke registries (Class 1).',
          evidence: 'AHA/ASA 2026 · Sec. 2.5, 2.8 & 2.10 · Class 1',
          sources: ['aha2026']
        }
      ]
    }
  };

  /* Cross-attribute clinical/system insights that reflect multi-factor 2026 guideline logic. */
  const COMPOUND_RULES = [
    {
      id: 'bypass-while-building-transfer',
      check: (s) => s.lvo !== null && s.lvo <= 2 && s.trn !== null && s.trn <= 1 && s.ctr !== null && s.ctr >= 1,
      title: 'Prioritize direct LVO transport while formalizing interhospital transfers',
      scope: 'Regional',
      roles: ['EMS leader', 'Emergency physician', 'Vascular neurologist', 'Neurointerventionalist', 'Hospital administrator'],
      evidence: 'AHA/ASA 2026 · Sec. 2.4 · Class 2a / 2b; transfer agreements Class 1',
      sources: ['aha2026'],
      summary: 'Your ratings combine limited interhospital transfer protocols with regional EVT center availability. Under the 2026 AHA/ASA guideline, destination routing depends directly on local transfer speed.',
      actions: [
        'Where rapid, reliable interhospital transfers do not yet exist, coordinate with EMS to route suspected LVO patients directly to the closest EVT-capable center rather than delaying at a hospital without formal transfer pathways (Class 2a with a local thrombectomy center, Class 2b without one, if transport will not rule out IV thrombolysis).',
        'In parallel, establish written hub-and-spoke transfer agreements and DIDO monitoring (Class 1, LOE B-NR) so patients presenting to spoke hospitals still transfer swiftly.'
      ],
      basis: 'AHA/ASA 2026 Section 2.4 shifts away from a one-size-fits-all destination rule, supporting direct transport where a thrombectomy center is local (Class 2a, LOE B-NR) and allowing it where one is not and local transfer networks are not well coordinated (Class 2b, LOE B-NR), while recommending formal transfer agreements to cut DIDO times (Class 1, LOE B-NR).'
    },
    {
      id: 'avoid-long-bypass-strong-spoke',
      check: (s) => s.trn !== null && s.trn >= 2 && s.edt !== null && s.edt >= 2 && s.lvo !== null && s.lvo <= 2,
      title: 'Calibrate LVO bypass thresholds to avoid unnecessary long-distance diversions',
      scope: 'Regional',
      roles: ['EMS leader', 'Emergency physician', 'Vascular neurologist', 'Hospital administrator'],
      evidence: 'AHA/ASA 2026 · Sec. 2.4 · Class 3: No Benefit / Class 1',
      sources: ['aha2026'],
      summary: 'Your system already has established ED stroke triage and official hub-spoke transport protocols. In well-coordinated local networks, bypassing a proficient spoke for a long extra drive may not improve outcomes.',
      actions: [
        'Audit local spoke door-to-needle and DIDO times before mandating long-distance bypass: routine bypass adding 45–60 minutes of extra travel in well-functioning local systems shows no 3-month functional benefit (Class 3: No Benefit).',
        'Focus instead on tightening spoke DIDO times (Class 1, LOE B-NR; target ≤120 min), adopting single-bolus tenecteplase for drip-and-ship transfers (Class 1), and sharing CTA images electronically.'
      ],
      basis: 'AHA/ASA 2026 Section 2.4 notes that in well-coordinated stroke systems with rapid local thrombolysis and efficient transfer, bypassing a closer stroke center for an extra 45–60 minute drive does not improve 3-month functional outcomes (Class 3: No Benefit).'
    },
    {
      id: 'dual-expertise-gap',
      check: (s) => s.edx !== null && s.edx <= 1 && s.tel !== null && s.tel <= 1,
      title: 'Bridge simultaneous ED specialist and telestroke gaps first',
      scope: 'Center & regional',
      roles: ['Hospital administrator', 'Emergency physician', 'Vascular neurologist', 'Ministry or public health official'],
      evidence: 'AHA/ASA 2026 · Sec. 2.7 & 2.8 · Class 1',
      sources: ['aha2026'],
      summary: 'Both in-house ED stroke expertise and telestroke networks are rated 0 or 1. Deploying telestroke and teleradiology is the fastest evidence-backed lever to close acute decision-making gaps.',
      actions: [
        'Establish a 24/7 audio-video telestroke and teleradiology consult link with a hub TSC/CSC (Class 1) before waiting on multi-year specialist recruitment.',
        'Pair telestroke rollout with ED stroke champions, NIHSS training, and standardized Code Stroke order sets so spoke teams act rapidly on remote recommendations.'
      ],
      basis: 'AHA/ASA 2026 Sections 2.7 and 2.8 establish multidisciplinary stroke teams and 24/7 telestroke plus teleradiology review as Class 1 recommendations when on-site vascular neurology coverage is absent.'
    },
    {
      id: 'spoke-cta-bottleneck',
      check: (s) => s.cta !== null && s.cta <= 1 && s.trn !== null && s.trn <= 2,
      title: 'Move CTA upstream to referring centers to cut interhospital transfer delays',
      scope: 'Center & regional',
      roles: ['Emergency physician', 'Vascular neurologist', 'Neurointerventionalist', 'Hospital administrator'],
      evidence: 'AHA/ASA 2026 · Sec. 2.4 & 3.2 · Class 1 (LOE B-NR)',
      sources: ['aha2026', 'svin2026'],
      summary: 'When vascular imaging is performed rarely or only at EVT hubs, referring hospitals cannot confirm LVO before transfer—lengthening DIDO times and triggering avoidable transfers.',
      actions: [
        'Enable immediate NCCT + cervical/intracranial CTA at referring centers without waiting for serum creatinine (Class 1, LOE B-NR), paired with rapid cloud image sharing to hubs.',
        'Use upstream CTA review by hub specialists to mobilize angiography suites before patient arrival for LVO and dominant M2 strokes while avoiding unnecessary transfers for non-indicated distal occlusions.'
      ],
      basis: 'AHA/ASA 2026 Section 3.2 (Class 1, LOE B-NR) and SVIN 2026 emphasize early vascular imaging and hub image review to direct rapid EVT transfer toward patients most likely to benefit.'
    },
    {
      id: 'expanded-evt-capacity',
      check: (s) => s.ctr !== null && s.ctr >= 1 && s.ops !== null && s.ops <= 2 && s.cta !== null && s.cta >= 1,
      title: 'Plan operator and center capacity for expanded 2026 EVT eligibility',
      scope: 'Center & regional',
      roles: ['Neurointerventionalist', 'Neurosurgeon', 'Hospital administrator', 'Vascular neurologist'],
      evidence: 'AHA/ASA 2026 · Sec. 2.9 & EVT · Class 1 / Class 2a / 2b',
      sources: ['aha2026'],
      summary: 'Your region has EVT centers and vascular imaging, but constrained operator availability (rated 0–2). The 2026 AHA/ASA guideline substantially expands EVT-eligible stroke volume.',
      actions: [
        'Model increased thrombectomy demand from newly Class 1 2026 indications: large-core anterior LVO (ASPECTS 3–5, in selected patients under 80 without significant mass effect from 6 to 24 h) and basilar artery occlusion (NIHSS ≥10 within 24 h), plus selected ASPECTS 0–2 within 6 h (Class 2a) and specialized pediatric LVO pathways (Class 2a for age 6 and older, Class 2b for 28 days to 6 years).',
        'Enforce established neurointerventionalist credentialing standards (Class 1), optimize regional on-call sharing, and track door-to-puncture and reperfusion metrics in a stroke registry (Class 1).'
      ],
      basis: 'AHA/ASA 2026 expands Class 1 EVT recommendations to large-core anterior LVO and basilar artery occlusion while mandating standardized credentialing and outcome tracking at EVT-providing hospitals (Section 2.9, Class 1).'
    },
    {
      id: 'dmvo-protocol-calibration',
      check: (s) => s.ctr !== null && s.ctr >= 1 && ((s.ops !== null && s.ops >= 1) || (s.dev !== null && s.dev >= 1) || (s.cta !== null && s.cta >= 2)),
      title: 'Calibrate center protocols for medium and distal vessel occlusions (DMVO)',
      scope: 'Center',
      roles: ['Neurointerventionalist', 'Neurosurgeon', 'Vascular neurologist', 'Emergency physician'],
      evidence: 'AHA/ASA 2026 (Class 3: No Benefit) & SVIN 2026',
      sources: ['aha2026', 'svin2026'],
      summary: 'Centers with active EVT programs should update clinical and transfer protocols to reflect recent randomized DMVO trial evidence synthesized in the 2026 AHA/ASA and SVIN guidelines.',
      actions: [
        'Avoid routine, unselected EVT for non-dominant or co-dominant proximal M2, distal M2, M3, ACA, or PCA occlusions (AHA/ASA 2026 Class 3: No Benefit; SVIN 2026 concludes routine DMVO EVT is not supported by current evidence).',
        'Reserve selective EVT consideration for disabling acute dominant M2 occlusions (SVIN 2026), guided by deficit severity, high-resolution CTA/perfusion mismatch, collateral status, and appropriate lower-profile devices.',
        'Prioritize rapid IV thrombolysis (tenecteplase or alteplase within 4.5 h; Class 1) for eligible disabling DMVO strokes and require hub neurointerventional review before transferring isolated distal branch occlusions.'
      ],
      basis: 'AHA/ASA 2026 assigns Class 3: No Benefit to EVT in non-dominant/co-dominant proximal M2, distal M2, ACA, and PCA occlusions. The companion SVIN 2026 Focused Guideline (Majidi et al.) confirms routine DMVO EVT is unsupported following DISTAL, ESCAPE-MeVO, and DISCOUNT, while affirming EVT remains reasonable in disabling acute dominant M2 occlusion.'
    }
  ];

  function evaluate(scores, attributes, opts) {
    const o = opts || {};
    const byId = {};
    const rated = [];
    attributes.forEach((attr, idx) => {
      const val = Array.isArray(scores) ? scores[idx] : null;
      byId[attr.id] = val;
      if (val !== null && val !== undefined) rated.push({ attr, idx, val });
    });

    const total = rated.reduce((acc, r) => acc + r.val, 0);
    const ratedCount = rated.length;
    const role = o.role && o.role !== 'Other' ? o.role : '';

    /* Barrier summaries are strictly descriptive (locating relative barrier gaps, never labeling total score). */
    const barriers = BARRIER_NAMES.map((name, b) => {
      const group = attributes.map((attr, idx) => ({ attr, idx })).filter((x) => x.attr.b === b);
      const groupRated = group.filter((x) => scores[x.idx] !== null && scores[x.idx] !== undefined);
      const score = groupRated.reduce((acc, x) => acc + scores[x.idx], 0);
      const ratedMax = groupRated.length * 3;
      const fullMax = group.length * 3;
      const pct = ratedMax > 0 ? score / ratedMax : null;
      return { index: b, name, score, max: fullMax, rated: groupRated.length, totalItems: group.length, ratedMax, pct, isLowest: false };
    });

    const ratedBarriers = barriers.filter((b) => b.pct !== null);
    if (ratedBarriers.length > 0) {
      const minPct = Math.min(...ratedBarriers.map((b) => b.pct));
      const maxPct = Math.max(...ratedBarriers.map((b) => b.pct));
      if (minPct < 1 && (ratedBarriers.length === 1 || minPct < maxPct)) {
        ratedBarriers.forEach((b) => {
          if (Math.abs(b.pct - minPct) < 1e-9) b.isLowest = true;
        });
      }
    }

    const entries = rated.map(({ attr, idx, val }) => {
      const meta = ITEMS[attr.id];
      const rec = meta.levels[val];
      const tier = val <= 1 ? 'priority' : val === 2 ? 'advance' : 'maintain';
      return {
        id: attr.id,
        index: idx,
        barrier: attr.b,
        barrierName: BARRIER_NAMES[attr.b],
        attribute: attr.n,
        score: val,
        descriptor: attr.a[val],
        tier,
        scope: meta.scope,
        roles: meta.roles,
        roleMatch: role ? meta.roles.includes(role) : false,
        title: rec.title,
        summary: rec.summary,
        actions: rec.actions,
        basis: rec.basis,
        evidence: rec.evidence,
        sources: rec.sources
      };
    });

    const priority = entries
      .filter((e) => e.tier === 'priority')
      .sort((a, b) => a.score - b.score || a.index - b.index);
    const advance = entries
      .filter((e) => e.tier === 'advance')
      .sort((a, b) => a.index - b.index);
    const maintain = entries
      .filter((e) => e.tier === 'maintain')
      .sort((a, b) => a.index - b.index);

    const insights = COMPOUND_RULES
      .filter((rule) => rule.check(byId))
      .map((rule) => ({
        id: rule.id,
        title: rule.title,
        scope: rule.scope,
        roles: rule.roles,
        roleMatch: role ? rule.roles.includes(role) : false,
        evidence: rule.evidence,
        sources: rule.sources,
        summary: rule.summary,
        actions: rule.actions,
        basis: rule.basis
      }));

    return {
      ratedCount,
      total,
      complete: ratedCount === attributes.length,
      role,
      isExample: !!o.isExample,
      counts: {
        priority: priority.length,
        advance: advance.length,
        maintain: maintain.length,
        insights: insights.length
      },
      barriers,
      priority,
      advance,
      maintain,
      insights
    };
  }

  function formatPlanText(plan, meta) {
    const m = meta || {};
    const lines = [
      `MTAS Center & System Recommendations (${plan.total} / 36; ${plan.ratedCount} of 12 attributes rated)`
    ];
    if (m.context) lines.push(m.context);
    if (m.rater) lines.push(m.rater);
    lines.push('');

    const lowest = plan.barriers.filter((b) => b.isLowest);
    if (lowest.length) {
      lines.push(`Primary barrier focus: ${lowest.map((b) => `${b.name} (${b.score}/${b.ratedMax})`).join(', ')}`);
      lines.push('');
    }

    if (plan.insights.length) {
      lines.push('SYSTEM-LEVEL CONSIDERATIONS');
      plan.insights.forEach((ins) => {
        lines.push(`- ${ins.title} [${ins.evidence}]`);
        ins.actions.forEach((a) => lines.push(`  * ${a}`));
      });
      lines.push('');
    }

    const emitGroup = (heading, list) => {
      if (!list.length) return;
      lines.push(heading);
      list.forEach((item) => {
        lines.push(`- ${item.attribute} (Rated ${item.score}: ${item.descriptor}) — ${item.title} [${item.evidence}]`);
        item.actions.forEach((a) => lines.push(`  * ${a}`));
      });
      lines.push('');
    };

    emitGroup('PRIORITY TARGETS (RATED 0-1)', plan.priority);
    emitGroup('ADVANCEMENT TARGETS (RATED 2)', plan.advance);
    emitGroup('2026 GUIDELINE ALIGNMENT (RATED 3)', plan.maintain);

    lines.push('Guideline references:');
    lines.push(`- ${GUIDELINES.mtas.citation} doi:${GUIDELINES.mtas.doi}`);
    lines.push(`- ${GUIDELINES.aha2026.citation} doi:${GUIDELINES.aha2026.doi}`);
    lines.push(`- ${GUIDELINES.svin2026.citation} doi:${GUIDELINES.svin2026.doi}`);
    lines.push('');
    lines.push('For center quality improvement and health-system planning, not for decisions about individual patients.');

    return lines.join('\n');
  }

  root.MTAS_RECOMMENDATIONS = {
    GUIDELINES,
    ITEMS,
    COMPOUND_RULES,
    evaluate,
    formatPlanText
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
