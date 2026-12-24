# CHCS Staff Portal (WordPress plugin + phone app)

A staff and employee portal for **Complete Home Care Services**. It runs inside your WordPress site at
**`https://your-site/portal/`**, and staff can install it on their phones like an app.

## What's inside

| For | Features |
|---|---|
| **Everyone** | Sign up and sign in, **email verification**, forgot password, profile, dashboard, news and posts, a **notification bell** (with phone notifications when allowed), and the phone app |
| **Office staff** | **Time clock** (office staff only) and **Worked time** (weekly hours per office employee), **vacation and sick leave** requests with yearly balances, **Call dashboard**, **Tasks & deadlines** (task calendar with repeating tasks), **office calendar**, chat with **✓ sent / ✓✓ delivered / blue ✓✓ seen** ticks, intake and cases (list view), forms |
| **Field staff (PCA / HHA / LPN / RN)** | Chat with the office, **In-services tab** (due dates, the Training Center inside the tab with their profile name filled in, **"Ask the nurse" chat while taking a test**), **calendar showing only their in-service due dates**, **timesheet = a one-day duty sheet per visit, built for phones (if allowed)**, **orientation (if allowed)**, forms. Field staff clock in and out of visits in **HHAeXchange**, so the portal has no clock or visit notes for them |
| **Nurse (Nursing Supervisor)** | **Assign in-services** (Training Center courses or portal quizzes) to employees with due dates, track who's done or overdue, and answer employees' questions in chat |
| **Job applicants** | Must **verify their email** before they can apply. Then they fill in the application, and HR approves (hires) or rejects them |
| **Admin panel** | Approve accounts; set **designations** and per-person **access**; approve time and **leave**; **payroll Excel export** (regular, overtime and leave hours); training setup; publish **news and posts** to the portal and/or the website; **connect Resend** for automatic emails; audit log |

### Call dashboard (incoming call management)
- **Take a call** starts a call timer and a quick form: caller phone and name, caller type, reason, message, priority, and who it's for.
- As you type the phone number, the portal looks it up. It shows a **patient on file**, an **employee**, or **earlier calls** from that number, and fills in the name.
- **Assigning a call** sends the person an **email and a notification** right away. Urgent calls are flagged.
- Each call has a **call-back-by** time. Overdue call-backs are shown in red, and they appear on the assignee's calendar.
- Filters: Open, Assigned to me, Taken by me, Today, All. Follow-up notes, **Mark returned**, reassign, and close.
- This is a call log. It doesn't connect to your phone system. If you use RingCentral, 8x8 or similar, the calls can later be logged automatically through their API.

### Tasks & deadlines (office task calendar)
Use it for administrative work with a due date: license renewals, audits, payroll reconciliation, personnel-file reviews and so on.
- Each task has a title, details, category, due date and optional time, priority, and who it's for.
- **Repeat:** every week, month, 3 months or year. Marking a repeating task **done** creates the next one automatically. A task due on the 31st moves to the last day of shorter months.
- Everyone with *Tasks & deadlines* can create their own tasks. People with **Assign tasks** (Office Manager and HR by default) can assign tasks to anyone and see everyone's.
- When a task is assigned, the person gets an **email and a notification**. On WordPress, a **daily reminder email** also goes out for tasks due tomorrow or overdue.
- Views: **List** (open / overdue / done) and **Calendar**. Tasks also appear on the office calendar.

### Calendars
- **Office calendar:** shifts, time off, tasks, call-backs and in-service due dates. Managers can filter by employee and add office shifts. Field staff are left out.
- **Field staff calendar:** only their **in-service due dates** (and completions), with no patient visits.
- **On phones**, every calendar scrolls left and right.

### Worked time
Weekly hours from the office time clock, per employee and per day, with totals. Anyone over 40 hours is shown in red, and hours that still need approval are listed separately. Employees see their own hours; people with *Approve time* or *Payroll export* see the whole office.
- With **Edit worked time** (administrators have it), the *Time entries this week* list lets you **Edit** any punch (date, time in, time out, reason)
  and **Manual entry** adds time for someone who forgot to clock in. The total is calculated as you type. Edited and manual entries are
  approved, marked *Edited* or *Manual* with who did it, keep the original times, go to the payroll export, and are written to the audit log.

### Website & social media
In **Admin → Website & social**, enter the Facebook, Instagram, YouTube and LinkedIn links. They show as icons on the website (top bar and footer), in the portal sidebar and on the sign-in page. Leave a link blank to hide its icon.

### Form Builder; Nurse Visit complete (2.14)
- **Nurse Visit** now has everything the old note had: visit and patient information (age filled in from the DOB), reason for
  homecare, social / environmental history and home safety, vital signs, pain assessment, systems review 1 to 9, the skilled
  intervention note (with the writing guide) and the signature. Every question is shown, as on the paper form. About 6 pages, ~120 KB.
- **Admin → Form builder** (administrators):
  - **New form:** build a note step by step: short / long answer, date, time, number, checkboxes, single choice, yes / no, single
    checkbox, signature, information text, and sections; move, edit and remove questions. A new form starts with the patient, visit
    date, start / end time and signature (required for every note). Saved forms appear in Visit Note right away; hide or delete them.
  - **Edit questions** of the designed visit notes (Start of Care, Reassessment, Child Visit Note, Nurse Visit): rename, add, move,
    remove; *Back to original* undoes it. New notes use the changes; submitted notes keep their PDF. Optum, Infusion and uploaded PDF
    forms print on a fixed paper form, so only their access can be changed.
  - **Who can write & see notes:** per note type, tick the designations that may write it and the ones that may see its submitted
    notes (nothing ticked = everyone with Visit Note / Review access). Administrators always can; a nurse always sees her own notes.
    Enforced on the server.

### Nurse Visit note, rebuilt (2.13)
- **Visit Note → Nurse Visit** (`app/forms/nurse-visit-note.js`) is now a native step-by-step note like the Child Visit Note, with the
  same questions and choices as the assessment form's systems review (3. Cardiovascular to 9. Nursing care) and skilled intervention
  note (at least 110 characters, response to therapy, communication, plan, revisit date, medication, visit and lab times, signature).
- The PDF is a clean CHCS report (about 4 pages, ~110 KB) instead of page pictures of the old form. Opening the note is faster too.
- Nurse Visit notes submitted earlier still open and edit in the old form. Templates made for the old Nurse Visit form don't fill the new one.
- All designed reports keep a section heading together with the start of its content.

### Clear action messages, notes and templates saved as you go (2.12)
- The popup names the action: *Loading…*, *Signing…*, *Reviewing…*, *Saving…*, *Submitting…*, *Deleting…*, *Assigning…*, *Importing…*,
  *Uploading…*, *Regenerating…*, *Sending…*, *Processing…*; the finish message matches (*Saved*, *Deleted*, *Signed*…).
- **Templates are named first:** *＋ New template* (and *Save as template* from a note) asks for the name, saves the template at once,
  and then saves what is filled in as you go (the header shows "Template saved 4:35 PM").
- **Notes in progress:** a note is saved to the office as soon as something is entered, and then every few seconds while typing
  ("Saved 4:35 PM"; if offline, it is kept on the device). *Visit Note* lists them under **In progress** with *Continue* (any device) and
  *Discard*. Submitting removes the in-progress copy. Autosave never shows a popup or blocks the screen.

### Visit start and end time on every note (2.11)
- **No note can be submitted without a start and end time.** Notes that have their own time fields use them, now required (Optum and
  Infusion: Time in / Time out; Start of Care and Reassessment: start / end time; Child Visit Note: time started / finished; Nurse Visit,
  Wound Care, Respiratory, Recert, Homebound: the page's visit Start / End). Uploaded PDF forms get *Visit start / end time* on the
  Review & submit step. The server refuses a note without them. **Templates don't need times.**
- **Submitted Notes** shows each note's start - end time and hours under the visit date; the pencil changes them (reviewers; the nurse
  until the note is reviewed). Only the times change, not the signed PDF; the nurse is notified when someone else changes them.
- 2.11.1: **Submitted Notes → tick notes → Mark reviewed / Delete** for the selected notes at once (with a confirmation). Mark reviewed
  needs *Review submitted notes* (sent-back notes only for administrators); Delete needs *Delete records*.

### Templates from notes, sharing with chosen nurses, bulk download (2.10)
- **Save as template** (Submitted Notes row and the note window): opens the template editor with that note's answers (no signatures, no
  visit date); name it, remove anything that shouldn't be kept, and save. For the nurse who wrote it, reviewers and note assigners.
- **Sharing** is a chip on each template in Visit Note → Template: **Only me**, **Everyone**, or **specific nurses** (searchable list).
  Click it to change, right in the list. Nurses see their own templates, ones shared with everyone, and ones shared with them.
- **Download many at once:** Submitted Notes, In-service review (certificates and training records) and Timesheet review have tick boxes
  and *Download as one ZIP file: Selected / All on this page*.
- 2.10.1: a note **sent back** for correction can still be handled by an **administrator**: *Mark reviewed (no correction needed)* or
  *Undo send-back* (back to To review). The nurse is told no correction is needed and doesn't have to edit it. Other reviewers see
  "waiting for the nurse's correction" and can't confirm a sent-back note.

### Timesheet Center, caregiver codes, emailed timesheets (2.9)
- **Menu:** *Timesheet* (fill in), *Timesheet Center* (assign / import / track) and *Timesheet review* (formerly *Duty sheets*: every
  submitted timesheet) are together under **Timesheet**.
- **Caregiver code:** shown in *My profile* (read-only); the office adds or edits it in *Users & access*. Codes are unique.
- **Timesheet Center → Import from Excel** (.xlsx, .xls or .csv; *Download template*): Patient name, Caregiver name (optional), Caregiver
  code, Visit date, Schedule (e.g. `0900-1500`, `9am-3pm`; empty = the caregiver enters the times) and Email. A preview shows where each
  row goes before importing. A code that belongs to a portal user with Timesheet access puts the timesheet in their account; anyone else
  is **emailed a link** to fill in the timesheet without an account (their name comes pre-filled from the file, or they type it). The same
  visit is never assigned twice.
- **Assignments list:** week by week, All / Waiting / Signed; **Edit** (patient, date, times or "No schedule yet", duties, note, a guest's
  email), **Resend link** (the old link stops working) and **Cancel**. *Assign a timesheet* assigns one by hand, with or without a schedule.
- **No schedule:** the caregiver enters the start and end time when filling the timesheet (in the portal or through the link).
- Everything signed, by portal users or through links, goes to **Timesheet review** and can be downloaded as a PDF.
- 2.9.1: **Assign a timesheet** can also **Send by email** (caregiver name and code optional, email required) to someone outside the portal.
  Signed timesheets can be **deleted from the Timesheet Center** (needs *Delete records*); deleting in either place removes both the
  signed timesheet and its assignment.

### In-service Center, supervisor & instructor names, RN admins (2.8)
- **Menu:** *In-services*, *In-service review* and *In-service Center* (formerly *Training setup*) are together under **In-services**.
- **In-service Center → Supervisor & instructor:** the default **nursing supervisor** (printed on every training record and certificate)
  and **instructor** (signs the certificate). When an in-service is assigned with a nurse for questions, that nurse is the instructor.
- **In-service review:** the nursing supervisor and instructor names can be edited on each submission before signing; they are stamped
  on the signed record with the signature. The assigned nurse signs; **administrators can sign as any nurse** ("Sign as"), and the
  record shows that nurse as the signer (and who signed in).
- **Users & access → Registered nurse (RN):** any account can be marked RN, administrators included. RNs appear in the nurse lists
  (nurse for questions, Sign as) and get ", RN" after their name on certificates.
- 2.8.1: **Assign** also chooses the **Instructor** and **Nursing supervisor** (besides the nurse for questions); the training uses them.
  **Regenerate PDF** in In-service review rewrites certificates and records made earlier with the names now in the boxes (works for
  older PDFs too; signed records keep their signature). The reviewing nurse no longer draws: the **signature is made automatically**
  from the name of the nurse who signs (or the nurse chosen in "Sign as"). Completions now save the names they were issued with.

### In-services: assigned nurse as instructor, no employee downloads (2.7.4)
- When an in-service is assigned with a nurse, that nurse's name and credentials are on the certificate as the **Instructor Signature**
  (and shown as Instructor / RN supervisor in the training). Without an assigned nurse, the agency's Nursing Supervisor is used as before.
- Employees can no longer download their certificate or training record: the Download PDF / Download certificate / Certificate PDF buttons
  are gone from the Training Center, the In-services page shows "Saved to your record", and the server only gives the files to staff with
  *Manage training* (In-service review, completions report).
- 2.7.5: the **nurse for questions** chosen when an in-service is assigned is its instructor and **signs its review**. That nurse sees
  *In-service review* in their menu (field nurses too) with the submissions assigned to them, and signs as themselves. Office staff with
  *Manage training* still see every submission but can't sign one that has an assigned nurse ("Waiting for ... to sign"); they sign only
  in-services assigned without a nurse. Deleting submissions stays with *Manage training*.

### Typed signatures on the Optum Visit Note (2.7.3)
- On the **Optum Visit Note**, the patient and the clinician sign by **typing their name**; it is drawn in handwriting (Dancing Script,
  with the device's cursive font as a fallback offline) and printed on the signature lines of the PDF. **Draw instead** switches a box back
  to finger drawing. Editing keeps the signatures. Other notes still use drawn signatures.

### Child Visit Note (2.7)
- **Visit Note → Child Visit Note** (`app/forms/child-note.js`) is the agency's specialized nursing shift note & time record, rebuilt as a
  step-by-step note: shift & patient (day of week and hours worked are filled in for you, overnight shifts included), status / safety /
  equipment checks, vital signs & mental status, respiratory & tracheostomy care, ventilation & treatments, nutrition / GI / urinary,
  skin / cardiac / musculoskeletal / neurological, progress notes by shift time block, and the employee and client certifications with
  RN / LPN signature. The PDF is a designed CHCS report.
- 2.7.1: the questions and choices match the agency's form (day-of-week boxes M-Su ticked from the date, form rev, radial / apical pulse,
  the form's three progress-note time blocks with Time and Date). Only the nurse signs, once; the signature is printed at the end of the
  assessment, on the progress notes and under the pay certification. No client signature.
- 2.7.2: on phones the day-of-week boxes (M-Su) fit the screen, and any row of choice buttons that is too wide wraps instead of going off the right edge.
- Works like the other notes: templates (Visit Note → Template), assignments with a template, drafts, editing submitted notes with the
  signatures kept, review in Submitted Notes. Start of Care and Reassessment are unchanged.

### One submission at a time (2.6.2)
- In every module, tapping Submit / Save / Send (or any form's submit) blocks the screen at once and shows a **Submitting…** popup
  (*Saving…*, *Deleting…*) until the server answers, so a second tap can't send it again. The same request is also never sent twice while the
  first is still on its way. The Visit Note's own "Building the PDF…" popup now sits above the full-screen note (before, it was behind it on
  phones, and repeated taps could submit the same note several times). Chat messages and similar quick actions are protected without a popup.

### Phone fix (2.6.1)
- Leaving a note on a phone any way (back swipe, bottom tab bar, menu) no longer leaves the Visit Note menu unable to scroll, and backing out
  of a note while it is still opening no longer leaves its form loading in the background (the cause of the slowdowns).

### Reassessment and "Not assessed" (2.6)
- **Visit Note → Reassessment** is the Start of Care assessment for later visits (recertification, resumption of care, change in condition,
  post-hospital discharge, routine 60-day). It has every clinical step of Start of Care, adds *Reason for reassessment* and *Original start of
  care date*, and leaves out the consents and the perception-of-care survey. Templates, assignments and editing work the same way.
- **Not assessed:** in Start of Care and Reassessment every clinical question has a **Not assessed** button (**N/A** on narrow fields), and each
  section has **Section not assessed**. A marked question or section is greyed out and prints *Not assessed* (*Not assessed at this visit* for a
  section) on the PDF. Questions that already have their own N/A choice, the consents, and the visit / patient demographics don't get the button.
- **Signatures stay when a note is edited.** Notes saved before 2.5 did not store their signatures; editing one now reads the signatures back
  out of the signed PDF for Optum, Infusion, Start of Care, Reassessment and uploaded forms. Nurse Visit, Wound Care, Respiratory, Recert and
  Homebound notes from before 2.5 are saved as page images, so those need to be signed once more; after that, edits keep them.

### Editing submitted notes (2.5)
- **Edit** in Submitted Notes (and *Edit the note* in the review window) opens a submitted note in the same step-by-step screens with every
  answer and signature already in place. **Save changes** rebuilds the PDF.
- **Who can edit:** reviewers (*Review submitted notes*: Nursing Supervisor, Office Manager) can edit any note; the nurse can edit their own note
  while it is waiting for review or after it was sent back. A sent-back note that the nurse corrects goes back to *To review*.
- **Nothing is lost:** every earlier PDF is kept as a version (download it from the review window), the note shows *Edited* with who and when,
  the nurse is notified when someone else edits their note, reviewers are notified when a nurse corrects one, and every edit is in the Audit log.
- Signatures are stored with each note from now on, so editing never asks to sign again. Notes made with the classic paper-style form can't be edited.

### Start of Care, redesigned (2.4)
- **Visit Note → Start of Care** is the agency's initial assessment packet rebuilt as a clean, step-by-step note (`app/forms/soc-note.js`):
  visit & patient, vital signs & allergies, medical history, functional & psychosocial, ADL / substance use / coordination, IV access & infusion,
  three systems-review steps, nutrition screen, fall risk screen, skin / wounds / pressure ulcer risk, home safety, medication profile,
  teaching checklist, Emergency Kardex, plan of care (485), comprehensive care plan, nursing documentation, consents & agreements,
  perception of care survey and signatures. Every page is filled the same way as the other notes (no filling on the paper form).
- **Entered once:** patient name, date of birth, ID, address, phone, physician, diagnoses, caregiver and contacts are asked once and used everywhere.
- **Automatic scores:** nutrition screen, fall risk (with age points) and pressure ulcer (Braden) add up as you tick, with the risk level shown.
- **Care plan:** tick a problem and the agency's standard plan and goals fill in, ready to edit. Plan of care orders start with the standard text.
- **A newly designed PDF:** CHCS logo and address, a patient banner (name, DOB, ID, visit date) and page numbers on every page,
  navy section bars, neat field grids, tick boxes and Yes / No answers, medication and wound tables, scores, the full consent texts,
  and the patient's and nurse's signatures (with the nurse's name). A full note is about 13 pages and under 200 KB.
- The office-only Chart Audit and the Discharge Summary are not part of the visit note.
- **Patient signature on every agreement (2.4.1):** the patient signs once in the Signatures step; the PDF prints that signature, with the name and date,
  under the teaching checklist and every disclosure and agreement (1A welcome letter & financial disclosure, 1B patient agreement, 1C advance
  directives, 1D back-up agreement, photo release), with the nurse's signature on the witness / agency representative lines.

### Infusion Note on the agency's own form (2.2)
- **Infusion** is now the Infusion Administration Monitoring Flow Sheet made for Complete Home Care Services: the same pages and questions as
  the Optum visit note, with the **CHCS logo, name and phone** in the header of every page instead of the Optum logo, and
  "Agency: Complete Home Care Services, Inc." printed on page 1 (the "Optum RN" box is gone). Optum text and images were removed from the file,
  not just covered (`app/forms/chcs-infusion-note.pdf`).
- It uses the same step-by-step phone screens, templates, assignments, preview and continuation page as the Optum note.
- Templates and "start from the last note" made with the old Infusion page of the assessment form can't fill this form; make new Infusion
  templates from the note (Template tab → ＋ New template → Infusion). Notes already submitted are not affected.

### The assessment notes in the same clean screens (2.1)
- **Nurse Visit, Wound Care, Respiratory, Start of Care, Recertification and Homebound** now open in the same step-by-step
  phone screens as the Optum note: one section per step, big tap-friendly check boxes, Yes/No buttons, typed times, units beside the
  boxes (lbs, °F, ml), tables (such as the 14-row infusion record) as "add a row" cards, the wound body map (tap front or back to
  drop numbered markers, quick regions, undo), and the nurse signature with name and email.
- **The PDF is unchanged.** The agency's assessment form (`app/forms/patient-assessment.html`) is opened hidden in the background; every
  answer is written into it, and it still builds the PDF (same pages, layout, continuation pages and file name). The last step shows that PDF.
- **Templates work the same way for every note:** Template tab → *＋ New template* (or ⋯ → *Save these answers as a template* in a note)
  opens the **whole note** in template mode, patient information included (2.1.1); only signatures and the visit date (the day it is used) are not kept. Existing templates and "start from the last note" keep working,
  because the data is still saved in the form's own format.
- The full paper-style form is still available from ⋯ → *Open the full paper-style form*.

### Email to your own domain (2.4)
If emails reach Gmail but not addresses on the website's own domain (for example @chcsny.com), the web server is delivering them to itself
instead of to the real mailboxes. Two fixes:
- **cPanel → Email → Email Routing:** choose the domain and select **Remote Mail Exchanger** (when the mailboxes are hosted by Google Workspace,
  Microsoft 365 or another provider).
- **Admin → Email & API → Your mail server (SMTP):** the portal sends through your real mailbox. Google Workspace: smtp.gmail.com, 587, TLS,
  with an app password. Microsoft 365: smtp.office365.com, 587, TLS. GoDaddy email: smtpout.secureserver.net, 465, SSL. Set *From email* to the
  same mailbox and press *Send test email*. The password can also be put in wp-config.php as `CHCS_SMTP_PASSWORD`.

### Adding users, editing their details and passwords (2.0.1)
- **Admin → Users & access → Add user**: name, email, phone, type and designation. Choose how they sign in:
  **email them a link** to set their own password (valid 7 days), or, administrators only, **set a password now** (with *Show* and
  *Generate*) and give it to them in person. The password is never emailed; you can email them that their account is ready.
- **Manage** a user to change their **name, email** (the address they sign in with) and **phone**, as well as status, type, designation,
  access and work schedule.
- **Password** (in Manage): administrators can type or generate a new password. Saving signs the person out everywhere and emails them that it
  changed (without the password). Anyone with *Users & access* can instead **Email a reset link**. Only administrators can change another
  administrator. Every password change, reset link and email change is written to the Audit log.

### Visit Note and Submitted Notes (2.0)
- The menus are now **Patients → Visit Note** (was *Patient assessment*) and **Patients → Submitted Notes** (was *Progress notes*).
- **Visit Note** has two tabs: **Visit Note** (start a note) and **Template** (saved templates, uploaded PDF forms and assigned notes).
- **Optum Visit Note** (Infusion Administration Monitoring Flow Sheet) is a new note made for phones: 8 short steps (Visit & patient,
  Vital signs, two Systems review steps, IV access & labs, Medications, Vitals monitoring, Teaching & sign) with big tap targets,
  Yes/No buttons, typed times, "Now" for each vitals reading, kg worked out from lbs, and a body diagram you tap to mark.
  The answers are printed on the **original Optum PDF** (`app/forms/optum-visit-note.pdf`), so the output looks exactly like the paper form.
  The last step shows the finished PDF before you submit. Text that does not fit a box continues on an extra page. Patient name and date of birth
  are printed on every page. The unsent note is kept on the device until it is submitted.
- **Templates** for every note (the Optum note, the four assessment notes, the other visit types and uploaded forms):
  *＋ New template* in the Template tab, or ⋯ → *Save these answers as a template* inside a note. Templates can be renamed, shared
  with every nurse, edited (Optum and uploaded forms) or deleted. Templates keep everything in the note, patient information included; only signatures and the visit / signing date are left out (2.1.1).
- **Assign a note** (new permission *Assign note templates*; Office Manager, Nursing Supervisor and Intake Coordinator by default):
  choose the note, an optional template, one or more nurses, the patient, visit date, due date and instructions. Each nurse gets a notification
  and an email (*Visit note assigned*), and the note appears under **Assigned to you** at the top of their Visit Note page, opening with the
  template and patient filled in. When they submit, the assignment shows as **Done** with a link to the PDF.
- **Upload a PDF form** (same permission): upload any **fillable** PDF (up to 8 MB), for example another payer's visit note. The portal reads its
  boxes and the printed labels next to them and turns it into a step-by-step phone form, one page per step; patient name / date of birth boxes
  that repeat on every page are asked once. **Questions** lets the office rename questions, change how they are asked (text, date, time, number,
  signature) or hide boxes. The answers print on the uploaded PDF. A PDF without fillable boxes can't be used: open it in Adobe Acrobat →
  *Prepare Form* (it finds the boxes), save, and upload that.

### The assessment notes (Infusion, Nurse Visit, Wound Care, Respiratory)
- **Patients → Patient assessment** is a hub with the **four notes as separate cards: Infusion, Nurse Visit, Wound Care and Respiratory**
  (plus Start of Care, Recertification and Homebound). Each card shows the pages it includes, **Start note**, and its **saved templates**
  (pick one to open the note already filled in). *Your recent notes* lists your submissions with the review status and a **Follow-up**
  button that opens the next visit pre-filled from that note.
- Inside a note: tabs switch between the four notes **without reloading** (what you typed stays), *Use a template…* fills the note,
  *Save or manage templates…* opens the template window, and patient names are suggested from your cases.
- **On phones and tablets a note always opens full screen.** The **✕** in the note's top-right corner (under the ⋯ options button)
  closes it and returns to Patient assessment; the draft stays saved. On computers, **Full screen** is a button, and
  **✕ Exit full screen** appears in the note's toolbar.
  The form's toolbar uses the portal's colors; the paper form pages (and so the PDF) are unchanged.
  Inside the portal, **Submit** saves the signed PDF to **Patients → Progress notes** in the portal database. There is no Google Drive link anymore.
  Each note records the patient, MRN, visit date, note type and page count, and is linked to the patient's case when the names match.
- **Long notes continue on extra pages.** If a Skilled Intervention Note or skilled nursing note is longer than its page, the page
  stretches on screen. In the PDF the text that fits stays on the form page, marked "… (continued)", and the rest continues on
  "continued" pages with the patient's name, MRN, date and visit type. Small boxes whose text is cut off get their full text there too.
- **Templates for each of the four notes** (Infusion, Wound Care, Respiratory, Nurse Visit; Start of Care, Recertification and Homebound too):
  **📋 Templates** in the form toolbar (or ⋯ on phones). *Save what's filled in now as a template* keeps that note's pages (never page 1,
  the patient's own details), for you only or **shared with all nurses**. Picking a Follow Up type offers its templates automatically.
- **Start from the patient's last note:** for a follow-up visit, the Templates sheet offers to copy the patient's last note of the same type,
  so the nurse only updates what changed.
- **Review and co-sign** (permission *Review progress notes*; Nursing Supervisor and Office Manager by default): *To review / Sent back /
  Reviewed / All*, filter by note type, search by patient, MRN or nurse, open the PDF, **Mark reviewed**, or **Send back for correction**
  with a comment. The nurse is notified and sees sent-back notes on the dashboard. Notes submitted more than 24 hours after the visit are
  flagged **Late**. Notes also show on the patient's case page.

### Assigned timesheets (office prepares, employee signs)
People with **Assign timesheets** (Office Manager, Intake Coordinator, Scheduler and Nursing Supervisor by default; administrators always)
open **Patients → Duty sheets → Assigned → Assign timesheet** and fill in:
the employee, patient name and number, visit date, start and end time (typed, with AM/PM), optional duties to pre-tick and a note.
**Repeat** makes the same visit every day for a week, Mon–Fri, or weekly for 3 or 7 weeks.
- The employee gets a notification and an email, and a badge on **Timesheet**. Under **Timesheet → Assigned to me** they tap
  **Fill & sign**: the patient, date and times are locked (filled by the office), they tick the duties, sign, and collect the patient's signature.
- The server always uses the office's patient, date and times, even if someone tampers with the request, and each assignment can be signed once.
- The office sees **Waiting to sign / Not signed yet / Signed**, can edit or cancel until it is signed, gets a notification when it's signed,
  and downloads the signed PDF. Signed sheets also appear under *Submitted* and in the employee's *My duty sheets*.

### Staff credentials (licenses and expirations)
**Admin → Staff credentials** (permission *Staff credentials*; Office Manager and HR Coordinator have it) tracks each person's
nursing license, HHA/PCA certificate, CPR/BLS, annual health assessment, PPD/TB, flu vaccine, driver's license, auto insurance,
I-9, background check (CHRC), annual evaluation or anything else, with number, issue and expiry dates.
- *Needs attention* shows what is expired or due within 60 days; the dashboard shows how many are expired or due in 30 days.
- Every morning (WordPress), the employee and the credential managers are reminded **30, 14, 7 and 1 day before** and on the day it expires.
- Employees see their own credentials on **My profile**.

### Staff directory
**Home → Staff directory**: everyone's name, role, phone and email, with Call, Email and Message buttons. Field staff see the office only.

### Typing times
Time boxes (duty sheet, manual time entries) are typed instead of the phone's time wheel: `9`, `930`, `9:30`, `9:30p` or `21:30`,
with an **AM / PM** switch beside each box. The total updates as you type.

### Deleting records and people
Give the **Delete records** permission (Admin group; administrators have it) only to people who should be able to remove data.
- **Chat:** anyone can delete their own messages (they show as "This message was deleted"). With Delete records you can delete any message or a whole conversation.
- **Cases** (case page → Delete), **calls** (call window → Delete), **leave requests** (Vacation & sick leave → Requests),
  **clock punches** (Worked time → *Clock punches this week*), **tasks** and **duty sheets**.
- **People:** Admin → Users & access → Manage → **Clear data…** removes what that person entered, in three groups you tick: personal
  (punches, leave, shifts, tasks, notifications, chats), training (in-services and PDFs, orientation, job application) and patient-care records
  (duty sheets, case notes, calls they logged). **Delete user…** removes the account plus personal and training data.
  Both ask you to type DELETE first. Only administrators can clear or delete another administrator.
- Deleting can't be undone. **The audit log is never deleted**, and every delete is written to it.
- New York requires home care agencies to keep patient and care records for at least **6 years**. Delete care records only when
  they were entered by mistake. To stop someone signing in but keep their history, set them to **suspended** instead.

### Vacation and sick leave (office staff)
Employees request vacation, sick, personal, bereavement, jury duty, unpaid or other leave, for full or partial days; weekends aren't counted. Managers with **Manage leave** approve or reject, and the employee gets an email and a notification. Yearly allowances are editable per person (defaults: 80h vacation, 40h sick, 16h personal). New York requires paid sick leave: 40h for employers with 5–99 employees, 56h for 100 or more. Approved leave shows on the calendar and in the payroll export (*Leave / PTO hours* column and a *Leave* sheet).

The access control is by module. Each designation (Office Manager, Intake Coordinator, Scheduler, Payroll Specialist,
HR Coordinator, Nursing Supervisor, PCA, HHA, LPN, RN — all editable) has default modules, and an admin can
customize any single person. The modules are: Time clock, Timesheet, Approve time, Payroll export,
Vacation & sick leave, Manage leave, Call dashboard, Chat, Manage news & posts, Intake & cases, Forms,
My schedule, Manage schedules, In-services, Orientation, Manage training, Review applications,
Users & access, Email & API settings, and Audit log.
WordPress administrators are always portal admins.

## Install

1. In WordPress, go to **Plugins → Add New → Upload Plugin**, choose **`chcs-portal.zip`**, then **Install**, then **Activate**.
2. Go to **Settings → Permalinks** and click **Save** once. This makes `/portal/` work.
3. Open **`https://your-site/portal/`** and sign in with your WordPress admin account.
4. Go to **Admin → Email & API** in the portal and connect email (see below). Verification emails need working email.
5. Add a "Staff Portal" link to your website menu. The included **CHCS Care** theme already adds one.

Requirements: WordPress 6.0+, PHP 7.4+ (tested on WordPress 6.7.1 + PHP 8.3), and **HTTPS** (required for the phone app).

## Connect Resend (automatic emails)

1. Create an account at resend.com, add your domain (e.g. `chcsny.com`) and add the DNS records it shows you.
2. Create an **API key** (Sending access).
3. In the portal, go to **Admin → Email & API**, choose **Resend API**, paste the key, set **From email** to an
   address on your verified domain (e.g. `no-reply@chcsny.com`), then **Save** and **Send test email**.
4. Choose which automatic emails are sent: verification, password reset, new-account alert to admin, account
   approved/rejected, application received/decision, time approved/rejected, shift scheduled, in-service assigned,
   and new staff post.

It's more secure to keep the key out of the database by adding this line to `wp-config.php`:
```php
define( 'CHCS_RESEND_API_KEY', 're_xxxxxxxxx' );
```
If you don't use Resend, the portal uses normal WordPress mail. In that case install **WP Mail SMTP** so mail is delivered.

## Notifications
The bell in the top bar lists everything addressed to you: calls assigned to you, leave decisions, in-service assignments, time approvals, new shifts and new accounts to approve. Tap **Turn on notifications** (bell, Chat or Profile) to also get **phone and desktop notifications** for these and for new chat messages.
- These notifications arrive while the portal is open or running in the background. On iPhone, install the app to the Home Screen first, because Safari only allows notifications from installed apps.
- Alerts when the app is fully closed would need *Web Push* (VAPID keys plus a push service). That isn't set up yet, but it can be added later. Emails still go out for calls, leave and assignments.

## Install the phone app

The portal is a Progressive Web App (PWA), so nobody needs an app store:
- **iPhone:** open `your-site/portal/` in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in Chrome, then tap **Install app** (or menu ⋮, then **Add to Home screen**).

The app opens full-screen with the CHCS icon and has a bottom tab bar (Dashboard, Clock or Timesheet, Chat,
Schedule, More). It opens instantly on later visits, and the website itself isn't part of the app.
*(If you later want listings in the App Store or Google Play, the same app can be wrapped with Capacitor. That needs
Apple and Google developer accounts.)*

## How the main flows work

- **Office sign-up:** create account, verify email, admin approves (Admin → Users & access → Approve), user signs in.
- **Job applicant:** create account ("Apply for a job"), verify email, fill in the application, HR approves and picks the designation,
  and ticks **Allow orientation** and/or **Allow timesheet**. The person becomes field staff.
- **Time:** office staff clock in and out (field staff use HHAeXchange). Time **inside the work schedule is approved automatically**. Only time **outside** it goes to **Approvals**: clocking in early, clocking out late (beyond the grace minutes) or working on a day off. Each entry shows the reason, e.g. "Clocked out 1 h 45 min late (ends 5:00 PM)".
  - **Office schedule:** set in **Approvals → Office work schedule → Change** (default Mon–Fri 9:00 AM – 5:00 PM, 15 minutes grace).
  - **Personal schedule:** in **Admin → Users & access → Manage**, tick *Different from the office schedule*.
  - A **shift on the office calendar** for that day takes priority over both.
- **Timesheet (field staff): one duty sheet per visit**, built for phones. The aide enters the patient, **visit date, start time and end time**; the
  **total is calculated automatically** (visits past midnight count correctly). They tick the duties done, and the client and the aide sign with a finger.
  It is saved in the database. The aide sees their sheets under *My duty sheets*; the office sees everyone's under **Patients → Duty sheets**
  (people with Intake, Payroll, Approve time or Delete records). Any sheet downloads as a one-page PDF.
  The original 7-day paper-style duty sheet is still under Forms.
  **Payroll export** then downloads an Excel file with a *Summary* sheet (regular / overtime over 40 hours per Mon–Sun week / total) and a *Detail* sheet.
- **Intake:** one list of every referral and case, with status tabs (New, Verifying insurance, Assessment, Active, On hold,
  Discharged, Declined), search, case notes and the care team.
- **News and posts:** *Website + all staff* posts are normal WordPress posts, so they also appear on the website's News section.
  *All staff / Office / Field* posts stay inside the portal (a private "Staff announcements" post type).
- **Employment application:** on screen it has a header showing which page you're on, a *filled-in* progress bar and Previous / Next page buttons, plus tinted fields and a highlighted current page. **Its PDF is still exactly the same.**
- **Patient assessment** has its own menu item (Patients → Patient assessment) and its own permission. It is no longer under Forms.
  On update, everyone who could open it from Forms keeps access. Its libraries now ship with the plugin (`app/forms/vendor/`).
- **Forms:** your existing duty sheet, employment application packet and Workspace app open inside
  the portal, with the employee's name filled in. They submit to your Google Apps Script backends, and each one shows
  *Building… → Submitting… → Submitted successfully*. The forms use the website's design, and on phones the paper forms
  shrink to fit the screen, with a **Fit to screen / Actual size** switch.
  **The PDFs are exactly the same as before.** The new styling switches itself off while a PDF is being made
  (`app/forms/chcs-form-theme.css` and `.js`). This was verified by comparing the PDF page images against the original forms on desktop and phone.
- **In-services:** the In-Service Training Center is part of the **In-services** tab, not a form. It shows the employee's profile name,
  due dates come from the nurse's assignments, and finishing a course is recorded automatically and tells the nurse.
  - **The certificate / training record PDF and the completion data are saved in the WordPress database, not Google Drive.**
    For outside (NYC) trainings, the uploaded certificate (PDF, JPG or PNG, up to 10 MB) is saved too.
  - The Training Center is shown **as part of the page** (no inner scroll box); it grows with each step. **Full screen** opens it over the whole window.
  - **One In-services menu.** Inside the portal the Training Center never shows its own home screen: *Exit*, *All trainings* and
    *Back to all trainings* return to the portal's In-services page, which lists every course in the **Training library**.
  - **Add your own in-services** in **Admin → Training setup → In-services → New in-service**: title, short description, goal,
    learning objectives, **lessons** (each lesson is a step; blank line = paragraph, `- ` = bullet, `## ` = heading, `**bold**`),
    the **final quiz** and optional certificate wording. Saved in-services appear in the Training library and play **exactly like the
    built-in courses** (outline, steps, Listen, language, final quiz, signature, certificate PDF) and go to In-service review.
  - **No outside submission link.** The Training Center submits only inside the portal; opened on its own it says to sign in to the portal.
  - **Admin → In-service review** (people with *Manage training*, e.g. the nursing supervisor) lists every submission, with a badge
    for how many are waiting. Open one to see the employee, score, time and files, then:
    **Sign**: the RN signs with a finger or mouse; the signature and date are stamped on the sign-off line of the training record PDF,
    and the employee is notified. **Download PDF** (the signed record; portal quizzes get a one-page record made on the spot).
    **Delete**: removes the submission and its PDFs, and the in-service counts as not done again.
  - The employee downloads their PDFs from **In-services → Completed**. Nobody else can open them, and every download is written to the Audit log.

### Chat
Messages, ticks and deletions update by themselves every few seconds. Every portal API answer is sent with "do not cache" headers,
and the app adds a unique marker to each request, so a firewall or CDN in front of the site (chcsny.com uses **Sucuri**) can't serve
an old answer. If chat still only updates after a refresh, open the Sucuri firewall dashboard → **Performance**, set the caching mode to
**Site caching** (it follows the site's own "do not cache" headers), or add `/wp-json/` to the paths it must not cache.

### Uploads and the firewall
The site's firewall (Sucuri) refuses any request over about 1 MB. The portal therefore sends PDFs and certificates in ~300 KB pieces
(`includes/rest-uploads.php`) and puts them back together on the server, so files up to 10 MB work.
If the firewall or host ever blocks a request, the message now says who blocked it and why (instead of "Request failed (403)").
Files and signature images are sent in **web-safe base64** (`-` and `_` instead of `+` and `/`): Sucuri treats runs like `////////`,
which plain base64 produces for white areas of an image, as a file-path attack ("RFI/LFI") and blocks them.
If Sucuri blocks uploads, open the Sucuri dashboard → **Access Control** → **Allowlist URL paths** and add `/wp-json/chcs/v1/`.

### Audit log
Administrators (portal type *Administrator*) can delete selected entries, everything before a date, or the whole log.
Each deletion adds a new entry saying who deleted what. Many agencies must keep access logs for years (HIPAA: 6 years is common),
so print or export what you need first.

## Updating from version 1.9
Upload the new zip. On update, Office Manager, Nursing Supervisor, Intake Coordinator (and anyone who can review notes) get
**Assign note templates**. Menus are renamed to Visit Note and Submitted Notes; existing notes and templates are kept.

## Updating from version 1.8
Upload the new zip. On update, Nursing Supervisor and Office Manager get **Review progress notes**. Patient assessments submitted inside the
portal now go to Progress notes; drafts kept on the nurse's device are not affected.

## Updating from version 1.7
Upload the new zip. On update, Office Manager, Intake Coordinator, Scheduler and Nursing Supervisor get **Assign timesheets**.
Employees need **Timesheet** turned on to receive assigned timesheets.

## Updating from version 1.6
Upload the new zip. On update, Office Manager and HR Coordinator get **Staff credentials**. Nothing else to migrate.

## Updating from version 1.5
Upload the new zip. On update, Patient assessment moves to its own menu and keeps the same people.
New permission: **Edit worked time** (administrators only at first). In-service completions already saved show up in In-service review as *To review*.

## Updating from version 1.4
Upload the new zip. Nothing to migrate. The new **Delete records** permission starts with administrators only.
The Timesheet tab becomes the one-day duty sheet; duty sheets already sent through the old weekly form stay where they were sent.

## Updating from version 1.3
Upload the new zip. Nothing to migrate. From now on, in-service PDFs completed inside the portal are stored in the database.
Certificates already in Google Drive stay there.

## Updating from version 1.2
Upload the new zip. Nothing to migrate: the office schedule starts at Mon–Fri 9–5 with 15 minutes grace; change it in Approvals. Entries already waiting stay in Approvals.

## Updating from version 1.1
Upload the new zip the same way. The update runs once by itself: office designations gain **Tasks & deadlines**, and Office Manager and HR Coordinator gain **Assign tasks**.

## Updating from version 1.0
Upload the new `chcs-portal.zip` (Plugins → Add New → Upload, then choose **Replace current with uploaded**). The update runs once by itself:
- **Visit notes are removed**, because field staff document visits in HHAeXchange. Existing visit-note records stay in the database but no longer show.
- **Office designations gain** *Vacation & sick leave* and *Call dashboard*.
- **Office Manager and HR Coordinator gain** *Manage leave*.
- **Nursing Supervisor gains** *In-services*.
Review the result in **Designations**.

## Security and HIPAA notes

- Intake/cases, call notes and chat can contain **protected health information (PHI)**. Host WordPress with a provider
  that will sign a **BAA** (Business Associate Agreement), always use HTTPS, keep WordPress and plugins updated, and back up the database.
  In-service PDFs live in the database, so a database backup also backs them up. For large uploads, set `upload_max_filesize` and
  `post_max_size` to at least 32M in cPanel → MultiPHP INI Editor.
- Use **2-factor authentication** for admin accounts (e.g. the Wordfence or WP 2FA plugin).
- Emails never include case details. **Don't put patient names in shift titles**, because shift emails include the title.
- Sign-in, sign-up and reset are rate-limited. Tokens are random and stored hashed. Every API call checks the person's
  access on the server. Portal-only users can't open wp-admin. Key actions are recorded in the **Audit log**.
- Uninstalling the plugin keeps all data. To erase it, add `define( 'CHCS_PORTAL_DELETE_DATA', true );` to wp-config.php before deleting.

## Files

```
chcs-portal/
├── chcs-portal.php          plugin bootstrap + activation (table, role, default designations)
├── includes/
│   ├── store.php            one indexed table (wp_chcs_records) for all portal records
│   ├── helpers.php          users, permissions, route wrapper, rate limit, audit
│   ├── mailer.php           Resend API / WordPress mail + branded HTML emails
│   ├── rest-auth.php        sign-up, verify, login, reset, profile, dashboard
│   ├── rest-admin.php       users & access, designations, email settings, audit
│   ├── rest-time.php        clock, timesheets, approvals, payroll
│   ├── rest-care.php        intake / cases
│   ├── rest-team.php        chat, schedules
│   ├── rest-training.php    in-services, quizzes, orientation
│   ├── rest-content.php     applications, news & posts
│   ├── rest-ops.php         notifications, vacation & sick leave, call dashboard
│   ├── rest-tasks.php       tasks & deadlines (repeating), daily reminders, social links
│   ├── rest-records.php     deleting records, clearing a person's data, deleting users
│   ├── rest-duty.php        one-day duty sheets (field timesheet)
│   ├── rest-uploads.php     uploads in ~300 KB pieces (firewall-safe)
│   ├── rest-office.php      staff credentials with expiry reminders, staff directory
│   ├── rest-notes.php       progress notes, review, note templates, last note
│   └── portal-page.php      serves /portal/, manifest, service worker; wp-admin menu
└── app/                     the portal app (HTML/CSS/JS, no build step)
    ├── js/core.js, js/app.js
    ├── js/demo-server.js    in-browser demo backend (GitHub Pages only, not used on WordPress)
    ├── forms/               your existing agency forms
    └── vendor/xlsx.full.min.js  SheetJS (Apache-2.0) for the Excel export
```

REST API: `/wp-json/chcs/v1/…`. The demo backend in `app/js/demo-server.js` implements the same endpoints.

## Try the demo (no WordPress)

`app/index.html` runs in **demo mode**, and all data stays in that browser. Demo accounts (password `demo1234`):
`admin@chcs.demo`, `manager@chcs.demo`, `intake@chcs.demo`, `nurse@chcs.demo` (Nursing Supervisor), `hha@chcs.demo`, `rn@chcs.demo`,
`applicant@chcs.demo`, `pending@chcs.demo`. Emails appear in the **Demo inbox** button.
