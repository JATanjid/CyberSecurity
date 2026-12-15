/* CHCS Portal — Child Visit Note (specialized nursing shift note & time record).
   Same questions and options as the agency's paper form, filled step by step; the PDF is a designed report (VN.report).
   Only the nurse signs: once, and the signature is printed in each place the form asks for it. */
(function () {
  'use strict';
  var VN = window.CHCSVisitNote; if (!VN) return;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
  function t(f, l, o) { return Object.assign({ t: 'text', f: f, l: l }, o || {}); }
  function h(f, l, o) { return t(f, l, Object.assign({ w: 'half' }, o || {})); }
  function th(f, l, o) { return t(f, l, Object.assign({ w: 'third' }, o || {})); }
  function lng(f, l, o) { return t(f, l, Object.assign({ kind: 'long', rows: 3 }, o || {})); }
  function ck(id, l, labels, other, o) { return Object.assign({ t: 'checks', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }), other: other ? [id + '_other', id + '_other_txt'] : null }, o || {}); }
  function yn(id, l, o) { return Object.assign({ t: 'yn', l: l, y: id + '_y', n: id + '_n' }, o || {}); }
  function rad(id, l, labels, o) { return Object.assign({ t: 'radio', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }) }, o || {}); }
  function grp(l, items, o) { return Object.assign({ t: 'group', l: l, items: items }, o || {}); }
  function block(i, time) {
    return grp('Shift time block', [h('pn' + i + '_time', 'Shift time block', { def: time }),
      lng('pn' + i + '_note', 'Assessment, interventions and patient\'s response for this block', { rows: 5 })]);
  }

  var CERT_EMP = 'Employee service & pay certification: my signature certifies that I provided service to the client on the date and time listed above and that the report of client status and care provided are accurate. I understand that I will be paid for the verified time on this record and that my pay includes compensation for time spent for client care. I also agree to the terms on the back of this form.';

  VN.schemas.child = {
    key: 'child', title: 'Child Visit Note', report: true,
    pdfTitle: 'Child Visit Note', pdfSub: 'Specialized nursing - nurses notes and time records',
    meta: { patient: 'pt_name', date: 'visit_date', start: 'shift_start', end: 'shift_end' },
    steps: [
      { title: 'Shift time record', icon: 'user', items: [
        grp('Patient', [t('pt_name', 'Patient name', { req: 1, list: 'patients' }), h('office', 'Office / branch'), h('form_rev', 'Form rev', { def: 'REV: 8.21' }), h('record_date', 'Record date', { kind: 'date', def: 'today' })]),
        grp('Shift time record', [
          h('visit_date', 'Date', { kind: 'date', req: 1, def: 'today' }),
          rad('dow', 'Day of week', ['M', 'T', 'W', 'Th', 'F', 'Sa', 'Su'], { calc: 'dow', from: ['visit_date'] }),
          t('shift_start', 'Time started', { kind: 'time', w: 'half', req: 1 }), t('shift_end', 'Time finished', { kind: 'time', w: 'half', req: 1 }),
          t('shift_hours', 'Time worked', { kind: 'num', w: 'half', suffix: 'hrs', calc: 'hours', from: ['shift_start', 'shift_end'], hint: 'Filled in for you, past midnight too' })
        ])
      ] },
      { title: 'Status, safety & equipment', icon: 'shield', items: [
        grp('Shift readiness & escalation', [
          yn('status_change', 'Has a change in status occurred that requires reporting? (Review orders for reporting parameter)'),
          ck('reported', 'Coordinated with / reported to', ['RN Supervisor', 'Coordinator', 'Physician', 'Family'], true),
          t('allergies', 'Allergies', { ph: 'e.g. NKA, or list allergies' }), t('communication', 'Communication needs', { ph: 'e.g. non-verbal, gestures, cues' }),
          yn('env_safety', 'Environment / safety precautions')
        ]),
        grp('Equipment verification', [ck('equip', 'Equipment verification', ['Equipment Checked', 'Back-up Equipment Checked', 'Emergency Equipment Checked', 'Go Bag Checked'])]),
        grp('Infection control', [ck('infection', 'Infection control', ['Standard Precautions', 'PPE kit'], true)])
      ] },
      { title: 'Vital signs & mental status', icon: 'heart', items: [
        grp('Baseline & shift observations', [th('vs_bp', 'B.P', { ph: 'e.g. 110/70 or N/A' }), th('vs_pulse', 'Pulse', { ph: 'bpm' }), th('vs_pulse_ra', 'Radial / apical pulse', { ph: 'Radial / apical' }),
          th('vs_resp', 'Resp', { ph: 'breaths/min' }), th('vs_temp', 'Temp', { ph: '°F' })]),
        grp('Mental status', [ck('mental', 'Mental status', ['AOx3', 'Confused', 'Disoriented'], true), lng('mental_note', 'Mental status note', { rows: 2, ph: 'e.g. alert and responsive to stimuli' })])
      ] },
      { title: 'Respiratory & tracheostomy', icon: 'heart', items: [
        grp('Airway, lung sounds & secretions', [th('resp_rate', 'Rate', { ph: 'Respiratory rate' }), th('resp_rhonchi', 'Rhonchi', { ph: 'None / clear / present' }), th('resp_wheeze', 'Wheeze', { ph: 'None / clear / present' }),
          lng('resp_note', 'Respiratory note', { rows: 2, ph: 'Lung auscultation notes' }),
          yn('resp_labored', 'Labored breathing'), yn('resp_retractions', 'Retractions'), yn('resp_flaring', 'Nasal flaring')]),
        grp('Tracheostomy tube & stoma assessment', [yn('trach', 'Trach'), h('trach_size', 'Size', { ph: 'e.g. 4.0' }), yn('trach_midline', 'Midline'),
          rad('trach_cuff', 'Cuff status', ['Cuffed', 'Uncuffed']), t('stoma_add_site', 'Add site', { ph: 'Additional site notes' }),
          yn('stoma_redness', 'Redness'), yn('stoma_clean', 'Clean'), yn('stoma_dry', 'Dry'), yn('stoma_intact', 'Intact'),
          lng('trach_note', 'Trach note', { rows: 2, ph: 'e.g. Bivona 4.0 cuffed' }),
          yn('trach_ties', 'Ties changed'), h('trach_care', 'Trach care', { ph: 'Done / night / day' }),
          yn('trach_ambu', 'Ambu at bedside'), yn('trach_ekit', 'Trach E kit'), yn('trach_suction', 'Suctioning')]),
        grp('Tracheal secretions', [h('sec_color', 'Color', { ph: 'e.g. clear' }), h('sec_consistency', 'Consistency', { ph: 'e.g. thin / thick' }), h('sec_amount', 'Amount', { ph: 'e.g. minimal / small' }), h('sec_odor', 'Odor', { ph: 'e.g. none' })])
      ] },
      { title: 'Ventilation & treatments', icon: 'heart', items: [
        grp('Ventilator support, oxygen & therapies', [yn('vent', 'Vent'), h('o2_lpm', 'O2 / LPM', { ph: 'N/A or L/min' }),
          ck('o2_via', 'VIA', ['CPAP', 'BiPAP', 'APAP', 'Continuous', 'PRN']),
          lng('vent_note', 'Ventilator note (Astral 150 settings & observations)', { rows: 3, ph: 'e.g. patient on tracheostomy to Astral 150 ventilator: PS, PEEP, back-up rate' }),
          h('chest_pt', 'Chest P.T.', { ph: 'Done / yes / N/A' }), yn('chest_vest', 'Chest vest'), yn('cough_assist', 'Cough assist'), yn('nebulizer', 'Nebulizer TX (see TX form)')])
      ] },
      { title: 'Digestive, nutrition & urinary', icon: 'drop', items: [
        grp('Feeding regimen', [t('diet', 'Nutrition / diet', { ph: 'Formula, water, supplements, rate, tolerance' }), rad('appetite', 'Appetite', ['Poor', 'Fair', 'Good']),
          ck('feeding', 'Type of feeding', ['PO', 'NPO', 'GT', 'GJ', 'NG', 'Micky', 'TPN']), yn('gt_care', 'GT care'),
          th('feed_amount', 'Amount', { ph: 'e.g. 250 mL' }), th('feed_freq', 'Frequency', { ph: 'e.g. Q 4 hours' }), th('feed_flush', 'Flush', { ph: 'e.g. 10 mL' }),
          rad('feed_mode', 'Bolus / intermittent', ['Bolus', 'Intermittent']), h('feed_pump', 'Intermittent (Infinity feeding pump)'), h('feed_continuous', 'Continuous pump', { ph: 'Rate / pump details' })]),
        grp('Gastrointestinal assessment', [yn('bowel_sounds', 'Bowel sounds'), ck('gi', 'Gastrointestinal', ['N/V', 'Anorexia', 'Epigastric Distress', 'Difficulty Swallowing', 'Bowel Incontinence', 'Constipation', 'Diarrhea']),
          lng('gi_note', 'GI note', { rows: 2, ph: 'e.g. bowel sounds normal, abdomen soft / non-distended' })]),
        grp('Urinary status', [yn('incontinent', 'Incontinent'), h('catheter', 'Catheter / suprapubic', { ph: 'None / type' }), h('cath_size', 'Size', { ph: 'Fr / size' }), h('foley', 'Foley'), h('irrigation', 'Irrigation', { ph: 'N/A or details' }),
          th('ua_color', 'UA: color', { ph: 'e.g. clear / yellow' }), th('ua_consistency', 'UA: consistency', { ph: 'e.g. clear / medium' }), th('ua_odor', 'UA: odor', { ph: 'e.g. no odor' })])
      ] },
      { title: 'Wound, cardiac, musculoskeletal & neuro', icon: 'heart', items: [
        grp('Systemic assessment & interventions', [yn('wound', 'Wound'), lng('stoma_sites', 'Site assessment (tracheostomy stoma & G-tube stoma)', { rows: 2, ph: 'Appearance, drainage, odor' }),
          t('cardiac', 'Cardiac status', { ph: 'e.g. WNL / normal rhythm & sounds' }), yn('edema', 'Edema')]),
        grp('Musculoskeletal', [ck('msk', 'Musculoskeletal', ['No Deficit', 'Unsteady gait', 'Endurance', 'Weakness', 'Ambulates w Assist', 'Limited Movement', 'ROM', 'Passive ROM done', 'Chair Bound', 'Bed Bound', 'Contracture', 'Paralysis']),
          lng('msk_note', 'Musculoskeletal note', { rows: 2, ph: 'Mobility, positioning or ROM notes' })]),
        grp('Neurological status', [yn('seizure', 'Seizure'), yn('dysreflexia', 'Dysreflexia'), lng('neuro_note', 'Neurological note', { rows: 2 })]),
        lng('intervention', 'Intervention (see progress note)', { rows: 3, ph: 'Summary of nursing interventions' }),
        { t: 'sigref', of: 'sig_nurse', l: 'RN / LPN signature', dateField: 'sig_date' }
      ] },
      { title: 'Progress notes', icon: 'list', items: [
        { t: 'note', print: true, text: 'Guide: ASSESSMENT, INTERVENTIONS, PATIENT\'S RESPONSE.' },
        block(1, '8 pm - 12 am'), block(2, '12 am - 4 am'), block(3, '4 am - 6 am'),
        grp('Time & date', [h('pn_time', 'Time', { calc: 'span', from: ['shift_start', 'shift_end'], ph: 'e.g. 8P - 6A', hint: 'Filled in for you from the shift times' }), h('pn_date', 'Date', { kind: 'date', def: 'today' })]),
        { t: 'sigref', of: 'sig_nurse', l: 'Nurse\'s signature', dateField: 'pn_date' }
      ] },
      { title: 'Signature', icon: 'pen', items: [
        { t: 'note', print: true, text: CERT_EMP },
        t('emp_title', 'Employee name / title (print)', { ph: 'e.g. Jane Doe, RN / LPN' }),
        { t: 'sig', f: 'sig_nurse', l: 'RN / LPN signature', req: 1, nurse: true },
        h('sig_date', 'Date', { kind: 'date', def: 'today' }),
        { t: 'note', text: 'You sign once. Your signature is also printed at the end of the assessment and on the progress notes.' }
      ] }
    ]
  };
})();
