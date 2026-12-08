/* CHCS Portal — Child Visit Note (specialized pediatric nursing shift note and time record).
   A separate note: filled step by step like the other visit notes; the PDF is a designed report (VN.report). */
(function () {
  'use strict';
  var VN = window.CHCSVisitNote; if (!VN) return;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
  function t(f, l, o) { return Object.assign({ t: 'text', f: f, l: l }, o || {}); }
  function h(f, l, o) { return t(f, l, Object.assign({ w: 'half' }, o || {})); }
  function n(f, l, o) { return t(f, l, Object.assign({ kind: 'num', w: 'third' }, o || {})); }
  function lng(f, l, o) { return t(f, l, Object.assign({ kind: 'long', rows: 3 }, o || {})); }
  function ck(id, l, labels, other, o) { return Object.assign({ t: 'checks', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }), other: other ? [id + '_other', id + '_other_txt'] : null }, o || {}); }
  function yn(id, l, o) { return Object.assign({ t: 'yn', l: l, y: id + '_y', n: id + '_n' }, o || {}); }
  function rad(id, l, labels, o) { return Object.assign({ t: 'radio', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }) }, o || {}); }
  function grp(l, items, o) { return Object.assign({ t: 'group', l: l, items: items }, o || {}); }
  function block(i, time) {
    return grp('Shift time block ' + i, [h('pn' + i + '_time', 'Time block', time ? { def: time, ph: 'e.g. 8 pm - 12 am' } : { ph: 'e.g. 6 am - 8 am' }),
      lng('pn' + i + '_note', 'Assessment, interventions and patient\'s response', { rows: 5 })]);
  }

  var CERT_EMP = 'Employee service & pay certification: my signature certifies that I provided service to the client on the date and time listed above and that the report of client status and care provided is accurate. I understand that I will be paid for the verified time on this record and that my pay includes compensation for time spent for client care. I also agree to the terms of this form.';
  var CERT_CLIENT = 'Client / representative service acknowledgment: my signature certifies that I received service on the date listed and that the times and services performed are accurate. I understand that if payment for this service is from Federal or State funds, any false claims, statements or documents may be prosecuted under applicable Federal and State laws. I also agree to the terms of this form.';

  VN.schemas.child = {
    key: 'child', title: 'Child Visit Note', report: true,
    pdfTitle: 'Child Visit Note', pdfSub: 'Specialized nursing shift note & time record',
    meta: { patient: 'pt_name', date: 'visit_date' },
    steps: [
      { title: 'Shift & patient', icon: 'user', items: [
        grp('Patient', [t('pt_name', 'Patient (child) name', { req: 1, list: 'patients' }), h('pt_dob', 'Date of birth', { kind: 'date' }), h('office', 'Office / branch')]),
        grp('Shift time record', [
          h('visit_date', 'Date', { kind: 'date', req: 1, def: 'today' }), h('visit_dow', 'Day of week', { calc: 'dow', from: ['visit_date'], hint: 'Filled in for you from the date' }),
          t('shift_start', 'Time started', { kind: 'time', w: 'half', req: 1 }), t('shift_end', 'Time finished', { kind: 'time', w: 'half', req: 1 }),
          n('shift_hours', 'Time worked', { w: 'half', suffix: 'hrs', calc: 'hours', from: ['shift_start', 'shift_end'], hint: 'Filled in for you, past midnight too' })
        ])
      ] },
      { title: 'Status, safety & equipment', icon: 'shield', items: [
        grp('Shift readiness & escalation', [
          yn('status_change', 'Has a change in status occurred that requires reporting? (review orders for reporting parameters)'),
          ck('reported', 'Coordinated with / reported to', ['RN supervisor', 'Coordinator', 'Physician', 'Family'], true),
          t('allergies', 'Allergies', { ph: 'e.g. NKA, or list allergies' }), t('communication', 'Communication needs', { ph: 'e.g. non-verbal, gestures, cues' }),
          yn('env_safety', 'Environment / safety precautions in place?')
        ]),
        grp('Equipment verification', [ck('equip', 'Checked this shift', ['Equipment checked', 'Back-up equipment checked', 'Emergency equipment checked', 'Go bag checked'])]),
        grp('Infection control', [ck('infection', 'Infection control', ['Standard precautions', 'PPE kit'], true)])
      ] },
      { title: 'Vital signs & mental status', icon: 'heart', items: [
        grp('Vital signs', [t('vs_bp', 'B/P', { w: 'third', ph: '110/70 or N/A' }), n('vs_pulse', 'Pulse', { suffix: 'bpm' }), rad('vs_pulse_site', 'Pulse taken', ['Radial', 'Apical'], { w: 'third' }),
          n('vs_resp', 'Resp', { suffix: '/min' }), n('vs_temp', 'Temp', { suffix: '°F' })]),
        grp('Mental status', [ck('mental', 'Mental status', ['AOx3', 'Confused', 'Disoriented'], true), lng('mental_note', 'Mental status note', { rows: 2, ph: 'e.g. alert and responsive to stimuli' })])
      ] },
      { title: 'Respiratory & tracheostomy', icon: 'heart', items: [
        grp('Airway, lung sounds & secretions', [n('resp_rate', 'Rate', { suffix: '/min' }), t('resp_rhonchi', 'Rhonchi', { w: 'third', ph: 'None / clear / present' }), t('resp_wheeze', 'Wheeze', { w: 'third', ph: 'None / clear / present' }),
          yn('resp_labored', 'Labored breathing'), yn('resp_retractions', 'Retractions'), yn('resp_flaring', 'Nasal flaring'),
          lng('resp_note', 'Respiratory note', { rows: 2, ph: 'Lung auscultation notes' })]),
        grp('Tracheostomy tube & stoma', [yn('trach', 'Tracheostomy'), h('trach_size', 'Size', { ph: 'e.g. 4.0', show: 'trach_y' }), yn('trach_midline', 'Midline', { show: 'trach_y' }),
          rad('trach_cuff', 'Cuff status', ['Cuffed', 'Uncuffed'], { show: 'trach_y' }),
          yn('stoma_redness', 'Site: redness', { show: 'trach_y' }), yn('stoma_clean', 'Site: clean', { show: 'trach_y' }), yn('stoma_dry', 'Site: dry', { show: 'trach_y' }), yn('stoma_intact', 'Site: intact', { show: 'trach_y' }),
          t('stoma_note', 'Site notes', { show: 'trach_y' }), lng('trach_note', 'Trach note', { rows: 2, ph: 'e.g. Bivona 4.0 cuffed', show: 'trach_y' }),
          yn('trach_ties', 'Ties changed', { show: 'trach_y' }), h('trach_care', 'Trach care', { ph: 'Done / night / day', show: 'trach_y' }),
          yn('trach_ambu', 'Ambu at bedside', { show: 'trach_y' }), yn('trach_ekit', 'Trach emergency kit', { show: 'trach_y' }), yn('trach_suction', 'Suctioning', { show: 'trach_y' })]),
        grp('Tracheal secretions', [h('sec_color', 'Color', { ph: 'e.g. clear' }), h('sec_consistency', 'Consistency', { ph: 'thin / thick' }), h('sec_amount', 'Amount', { ph: 'minimal / small' }), h('sec_odor', 'Odor', { ph: 'none' })])
      ] },
      { title: 'Ventilation & treatments', icon: 'heart', items: [
        grp('Ventilator support & oxygen', [yn('vent', 'Ventilator'), h('o2_lpm', 'O2 / LPM', { ph: 'N/A or L/min' }),
          ck('o2_via', 'Via', ['CPAP', 'BiPAP', 'APAP', 'Continuous', 'PRN']),
          lng('vent_note', 'Ventilator note (settings & observations)', { rows: 3, ph: 'e.g. Astral 150: mode, PS, PEEP, back-up rate' })]),
        grp('Respiratory therapies', [h('chest_pt', 'Chest P.T.', { ph: 'Done / yes / N/A' }), yn('chest_vest', 'Chest vest'), yn('cough_assist', 'Cough assist'), yn('nebulizer', 'Nebulizer treatment (see TX form)')])
      ] },
      { title: 'Nutrition, GI & urinary', icon: 'drop', items: [
        grp('Feeding regimen', [t('diet', 'Nutrition / diet', { ph: 'Formula, water, supplements, rate, tolerance' }), rad('appetite', 'Appetite', ['Poor', 'Fair', 'Good']),
          ck('feeding', 'Type of feeding', ['PO', 'NPO', 'GT', 'GJ', 'NG', 'Mic-Key', 'TPN']), yn('gt_care', 'GT care'),
          t('feed_amount', 'Amount', { w: 'third', ph: 'e.g. 250 mL' }), t('feed_freq', 'Frequency', { w: 'third', ph: 'e.g. Q 4 hours' }), t('feed_flush', 'Flush', { w: 'third', ph: 'e.g. 10 mL' }),
          rad('feed_mode', 'Bolus / intermittent', ['Bolus', 'Intermittent']), h('feed_pump', 'Intermittent (Infinity feeding pump)'), h('feed_continuous', 'Continuous pump', { ph: 'Rate / pump details' })]),
        grp('Gastrointestinal', [yn('bowel_sounds', 'Bowel sounds present'), ck('gi', 'Problems', ['N/V', 'Anorexia', 'Epigastric distress', 'Difficulty swallowing', 'Bowel incontinence', 'Constipation', 'Diarrhea']),
          lng('gi_note', 'GI note', { rows: 2, ph: 'e.g. bowel sounds normal, abdomen soft / non-distended' })]),
        grp('Urinary', [yn('incontinent', 'Incontinent'), h('catheter', 'Catheter / suprapubic', { ph: 'None / type' }), h('cath_size', 'Size', { ph: 'Fr' }), h('foley', 'Foley'), h('irrigation', 'Irrigation'),
          t('ua_color', 'Urine: color', { w: 'third' }), t('ua_consistency', 'Urine: consistency', { w: 'third' }), t('ua_odor', 'Urine: odor', { w: 'third' })])
      ] },
      { title: 'Skin, heart, muscles & neuro', icon: 'heart', items: [
        grp('Wound & stoma sites', [yn('wound', 'Wound'), lng('stoma_sites', 'Site assessment (tracheostomy stoma & G-tube stoma)', { rows: 2, ph: 'Appearance, drainage, odor' })]),
        grp('Cardiac', [t('cardiac', 'Cardiac status', { ph: 'e.g. WNL, normal rhythm & sounds' }), yn('edema', 'Edema')]),
        grp('Musculoskeletal', [ck('msk', 'Musculoskeletal', ['No deficit', 'Unsteady gait', 'Endurance', 'Weakness', 'Ambulates with assist', 'Limited movement', 'ROM', 'Passive ROM done', 'Chair bound', 'Bed bound', 'Contracture', 'Paralysis']),
          lng('msk_note', 'Musculoskeletal note', { rows: 2, ph: 'Mobility, positioning, ROM' })]),
        grp('Neurological', [yn('seizure', 'Seizure'), yn('dysreflexia', 'Dysreflexia'), lng('neuro_note', 'Neurological note', { rows: 2 })]),
        lng('intervention', 'Interventions (see progress notes)', { rows: 3, ph: 'Summary of nursing interventions' })
      ] },
      { title: 'Progress notes', icon: 'list', intro: 'Guide: assessment, interventions, patient\'s response. Write one entry for each block of the shift.', items: [
        block(1, '8 pm - 12 am'), block(2, '12 am - 4 am'), block(3, '4 am - 6 am'), block(4, ''), block(5, '')
      ] },
      { title: 'Signatures', icon: 'pen', items: [
        { t: 'note', print: true, text: CERT_EMP },
        h('emp_title', 'Employee name / title', { ph: 'e.g. Jane Doe, RN' }),
        { t: 'sig', f: 'sig_nurse', l: 'RN / LPN signature', req: 1, nurse: true },
        { t: 'note', print: true, text: CERT_CLIENT },
        { t: 'sig', f: 'sig_patient', l: 'Client / authorized representative signature', patient: true },
        h('sig_patient_name', 'Name of the person signing (if not the client)'), h('sig_patient_rel', 'Relationship'),
        h('sig_date', 'Date', { kind: 'date', def: 'today' })
      ] }
    ]
  };
})();
