/* CHCS Portal — Nurse Visit Note (skilled nursing visit), rebuilt from the agency's Patient Assessment Form:
   visit and patient information, social / environmental history, vital signs, pain, systems review 1-9 and the
   skilled intervention note. Same questions and choices; filled step by step; the PDF is a designed report (VN.report). */
(function () {
  'use strict';
  var VN = window.CHCSVisitNote; if (!VN) return;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
  function t(f, l, o) { return Object.assign({ t: 'text', f: f, l: l }, o || {}); }
  function h(f, l, o) { return t(f, l, Object.assign({ w: 'half' }, o || {})); }
  function th(f, l, o) { return t(f, l, Object.assign({ w: 'third' }, o || {})); }
  function lng(f, l, o) { return t(f, l, Object.assign({ kind: 'long', rows: 3 }, o || {})); }
  function ck(id, l, labels, other, o) { return Object.assign({ t: 'checks', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }), other: other ? [id + '_other', id + '_other_txt'] : null }, o || {}); }
  function rad(id, l, labels, o) { return Object.assign({ t: 'radio', l: l, o: labels.map(function (x) { return [id + '_' + slug(x), x]; }) }, o || {}); }
  function grp(l, items, o) { return Object.assign({ t: 'group', l: l, items: items }, o || {}); }
  function pulse(id, l) { return [rad(id, l, ['Present', 'Absent']), t(id + '_loc', l + ' location', { w: 'half' })]; }
  var GUIDE = 'Provide overview of homecare services minimum in 20 words. Obtain consent for care. Reconcile MD Order. Assess IV access for patency, no S/S infection noted. Instruct patient/caregiver on care of IV catheter signs and symptoms of complications; Instruct patient/caregiver on signs and symptoms of adverse reaction to antibiotic therapy. Patient verbalizes understanding of therapy. Patient is independent in medication administration. Provide 24 hour on call #. Instruct and maintain appropriate waste disposal, Standard & COVID-19 Precautions.';

  VN.schemas.nurse_visit = {
    key: 'nurse_visit', title: 'Nurse Visit', report: true,
    pdfTitle: 'Nurse Visit Note', pdfSub: 'Patient assessment: skilled nursing visit',
    meta: { patient: 'pt_name', dob: 'pt_dob', mrn: 'pt_mrn', date: 'visit_date', start: 'visit_start', end: 'visit_end' },
    steps: [
      { title: 'Visit & patient', icon: 'user', items: [
        grp('Visit information', [ck('visit_kind', 'Visit', ['Start of Care', 'Recertification', 'Homebound', 'Follow up: Nurse Visit']),
          h('visit_type', 'Visit type', { ph: 'e.g. Home PRN' }), { t: 'check', f: 'id_verified', l: 'Patient ID verified', w: 'half' },
          h('visit_date', 'Date', { kind: 'date', req: 1, def: 'today' }),
          t('visit_start', 'Patient visit time: start', { kind: 'time', w: 'half' }), t('visit_end', 'Patient visit time: end', { kind: 'time', w: 'half' }),
          t('lab_start', 'Lab time: start', { kind: 'time', w: 'half' }), t('lab_end', 'Lab time: end', { kind: 'time', w: 'half' }),
          t('visit_hours', 'Total time', { kind: 'num', w: 'half', suffix: 'hrs', calc: 'hours', from: ['visit_start', 'visit_end'], hint: 'Filled in for you' })]),
        grp('Patient information', [t('pt_name', 'Patient name', { req: 1, list: 'patients' }), th('pt_dob', 'DOB', { kind: 'date', req: 1 }),
          th('pt_age', 'Age', { calc: 'age', from: ['pt_dob', 'visit_date'], hint: 'Filled in from the DOB' }), th('pt_mrn', 'MRN'),
          rad('pt_gender', 'Gender', ['M', 'F'], { w: 'half' }), ck('source', 'Source of info', ['Patient'], true), h('language', 'Primary language', { def: 'English' })])
      ] },
      { title: 'Reason for homecare', icon: 'note', items: [
        grp('Reason for homecare', [ck('reason', 'Reason for homecare', ['Assessment', 'Teaching', 'Medication', 'Administration review']),
          lng('reason_txt', 'Reason for homecare (details)', { rows: 2, ph: 'Specify additional reasons and current home infusion medication' }),
          lng('dx_primary', 'Primary diagnosis', { rows: 2, ph: 'Enter primary diagnosis here' }),
          lng('history', 'Other pertinent history and surgeries', { rows: 2, ph: 'Detail other pertinent medical history, procedures or surgeries' }),
          h('allergies', 'Allergies'), h('cultural', 'Family religious / cultural practices'), ck('immun', 'Immunizations', ['Up-to-date'], true)])
      ] },
      { title: 'Social & home', icon: 'home', items: [
        grp('Social / environmental history', [ck('living', 'Living situation', ['House', 'Mobile home', 'Apartment', 'Nursing home', 'Hotel suite / Eff.'], true),
          ck('lives', 'Lives with', ['Single', 'Married', 'Widow', 'Caregiver', 'Domestic partner'], true), th('siblings', '# siblings')]),
        grp('Home environment safety', [rad('suitable', 'Suitable for care', ['Yes', 'No (see skilled note)']),
          ck('hazards', 'Safety', ['Safety locks', 'Child proof Rx containers', 'Infestation', 'Cluttered space / stairs', 'No smoke detectors', 'No fire extinguisher', 'Scattered rugs', 'Unsafe bathroom', 'Oxygen used', 'Unsafe entry / exits', 'No telephone', 'Improper storage']),
          ck('inadequate', 'Inadequate', ['Air', 'Heat', 'Plumbing', 'Elect.', 'Refrig.']), lng('social_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Vital signs & pain', icon: 'heart', items: [
        grp('Vital signs', [th('wt_actual', 'Weight: actual', { suffix: 'lbs' }), th('wt_stated', 'Weight: stated', { suffix: 'lbs' }), th('temp', 'Temperature', { suffix: '°F' }),
          rad('temp_site', 'Temperature taken', ['Per oral', 'Axillary', 'Temporal']), th('resp_rate', 'Respiration rate', { suffix: '/min' }), th('hr', 'Heart rate', { suffix: 'bpm' }),
          th('bp', 'Blood pressure', { suffix: 'mmHg', ph: '120/80' }), rad('bp_arm', 'Arm site', ['Right arm', 'Left arm']), rad('bp_pos', 'Position', ['Sitting', 'Lying', 'Standing'])]),
        grp('Pain assessment', [{ t: 'check', f: 'pain_npa', l: 'NPA (no problem assessed)' }, rad('pain_ctrl', 'Pain controlled?', ['Yes', 'No']),
          th('pain_now', 'Current level (0-10)'), th('pain_ok', 'Acceptable level (0-10)'),
          rad('pain_face', 'Visual scale', ['No hurt', 'Hurts a little', 'Hurts more', 'Hurts a lot', 'Worst pain']),
          h('pain_loc', 'Location'), h('pain_relief', 'Relief measures'), lng('pain_desc', 'Pain description / characteristics', { rows: 2 })])
      ] },
      { title: 'Endocrine & genitourinary', icon: 'drop', items: [
        grp('1. Endocrine', [ck('endo', 'Findings', ['NPA', 'Diabetes', 'Thyroid disorder', 'Adrenal disorder', 'Other']),
          h('endo_dm_type', 'Diabetes type'), h('endo_fbs', 'Current FBS'), h('endo_thyroid', 'Thyroid details'), h('endo_adrenal', 'Adrenal details'),
          t('endo_other', 'Other details'), lng('endo_comments', 'Comments', { rows: 2 })]),
        grp('2. Genitourinary', [ck('gu', 'Findings', ['NPA', 'Urgency', 'Frequency', 'Retention', 'Incont.', 'Hematuria', 'Dysuria', 'Other']),
          t('gu_other', 'Other details'), rad('gu_toilet', 'Toilet trained', ['Yes', 'No']), ck('gu_cath', 'Catheter', ['Indwelling', 'Intermittent', 'External']),
          h('gu_ext_date', 'External date placed', { kind: 'date' }), h('gu_diapers', '# of wet diapers / day'), lng('gu_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Cardiovascular', icon: 'heart', items: [
        grp('3. Cardiovascular', [ck('cv', 'Findings', ['NPA', 'Cap refill >3s', 'Palpitations', 'Abn heart rhythm', 'Abn sounds', 'Tachycardia', 'Bradycardia', 'Cyanosis', 'Edema', 'Neck vein dist.', 'Hypertension', 'Hypotension', 'Pacemaker']),
          h('cv_pacemaker_loc', 'Pacemaker location'), h('cv_other', 'Other details'),
          rad('cv_pitting', 'Pitting', ['+1', '+2', '+3', '+4'])]),
        grp('Peripheral pulses', [].concat(pulse('pp_rue', 'RUE'), pulse('pp_lue', 'LUE'), pulse('pp_rle', 'RLE'), pulse('pp_lle', 'LLE'))),
        lng('cv_comments', 'Comments', { rows: 2 })
      ] },
      { title: 'Psychosocial', icon: 'users', items: [
        grp('4. Psychosocial', [ck('psy_mental', 'Mental / behavioral', ['NPA', 'Alert', 'Lethargic', 'Unresponsive', 'Flat affect', 'Agitated', 'Anxious', 'Confused']),
          ck('psy_comm', 'Communication issues', ['NPA', 'Vision', 'Hearing', 'Language / literacy']), t('psy_aids', 'Aids used / needed'),
          ck('psy_speech', 'Speech', ['NPA', 'Slurred', 'Garbled', 'Aphasic']), rad('psy_memory', 'Memory', ['Good', 'Fair', 'Poor', 'NPA']),
          ck('psy_oriented', 'Oriented to', ['NPA', 'Person', 'Place', 'Time']), lng('psy_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Neuromuscular', icon: 'heart', items: [
        grp('5. Neuromuscular', [ck('neu', 'Findings', ['NPA', 'Alert', 'Lethargic', 'Flat affect', 'Confused', 'Agitated', 'Anxious', 'Spasticity', 'Flaccidity', 'ROM loss', 'Vertigo', 'Tremors', 'Ataxia', 'Headache', 'Paresis', 'Numbness', 'Alt. level of consciousness']),
          t('neu_desc', 'Description'), h('neu_paralysis', 'Paralysis level'), h('neu_seizures', 'Seizures description'),
          h('neu_head', 'Head circumference'), rad('neu_fontanel', 'Fontanel(s)', ['Bulging', 'Sunken'], { w: 'half' }),
          ck('neu_more', 'Also', ['CVA', 'Shunt', 'Other']), t('neu_other', 'Other details'),
          ck('neu_sensory', 'Sensory alteration', ['Smell', 'Touch', 'Taste']), lng('neu_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Respiratory', icon: 'heart', items: [
        grp('6. Respiratory', [ck('resp', 'Findings', ['NPA', 'Orthopnea', 'Diminished', 'Wheezes', 'Tachypnea', 'Stridor', 'Rhonchi', 'Retractions', 'Sputum', 'Apnea mon.', 'Oxygen']),
          th('resp_pillows', '# pillows'), rad('resp_crackles', 'Crackles', ['Coarse', 'Fine'], { w: 'half' }),
          ck('resp_dyspnea', 'Dyspnea', ['On exertion', 'At rest']), h('resp_retr_loc', 'Retractions location'),
          rad('resp_cough', 'Cough', ['Productive', 'Non-productive'], { w: 'half' }), h('resp_sputum', 'Sputum description'),
          th('resp_o2_lpm', 'Oxygen at (LPM)'), ck('resp_o2', 'Oxygen', ['Continuous', 'Intermittent', 'Nasal cannula', 'Mask']), h('resp_dme', 'DME company'),
          lng('resp_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'GI / nutrition', icon: 'drop', items: [
        grp('7. GI / nutrition', [ck('gi', 'Findings', ['NPA', 'Nausea', 'Vomiting', 'Dysphagia', 'Constipation', 'Diarrhea', 'Taut', 'Distended', 'Masses', 'Tenderness', 'Bleeding', 'Ostomy']),
          th('gi_girth', 'ABD girth'), rad('gi_bowel', 'Bowel sounds', ['Present', 'Absent'], { w: 'half' }), th('gi_last_bm', 'Last BM'), th('gi_stools', 'Stools / day'),
          t('gi_diet', 'Diet'), ck('gi_feeding', 'Feeding', ['Breast fed', 'Bottle fed']), rad('gi_appetite', 'Appetite', ['Good', 'Fair', 'Poor']),
          h('gi_tube', 'Enteral tube type'), h('gi_formula', 'Formula'), ck('gi_feed_mode', 'Feeding mode', ['Intermittent', 'Continuous']),
          th('gi_weight', 'Weight'), rad('gi_weight_change', 'Weight change', ['Gain', 'Loss'], { w: 'half' }), lng('gi_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Skin & nursing care', icon: 'heart', items: [
        grp('8. Integumentary', [ck('skin', 'Findings', ['NPA', 'Dry', 'Diaphoretic', 'Pale', 'Rash', 'Pruritus', 'Petechiae', 'Jaundice', 'Birthmark']),
          rad('skin_turgor', 'Turgor', ['Good', 'Fair', 'Poor']),
          ck('wound_find', 'Wound findings', ['Bruises', 'Abrasion', 'Incision', 'Staples', 'Sutures', 'Laceration', 'Press. ulcer', 'Burns']),
          ck('wound_care', 'Wound care', ['Patient / caregiver independent with wound care', 'Wound clinic', 'MD office']), t('wound_hha', 'Other HHA details')]),
        grp('9. Nursing care', [ck('care', 'Nursing care', ['NPA', 'Skilled nurse performing wound care / assessment (see wound addendum)', 'Skilled nurse administering IG (see IG addendum)']),
          lng('care_comments', 'Comments', { rows: 2 })])
      ] },
      { title: 'Skilled intervention', icon: 'note', items: [
        lng('sk_note', 'Skilled intervention note', { rows: 7, req: 1, min: 110, ph: GUIDE }),
        grp('Response to therapy', [{ t: 'check', f: 'sk_response_tolerates', l: 'Tolerates therapy without incident' }, t('sk_response_other', 'Other response')]),
        ck('sk_comm', 'Communication with', ['MD', 'Supervisor'], true),
        lng('sk_plan', 'Plan', { rows: 2 }), h('sk_revisit', 'Revisit date', { kind: 'date' }),
        rad('sk_med', 'Medication', ['Updated med profile', 'Unchanged'])
      ] },
      { title: 'Signature', icon: 'pen', items: [
        { t: 'sig', f: 'sig_nurse', l: 'Nurse\'s signature', req: 1, nurse: true },
        h('sig_date', 'Date signed', { kind: 'date', def: 'today' })
      ] }
    ]
  };
})();
