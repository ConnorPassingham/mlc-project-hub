# MLC Project Hub v0.2
Replace index.html, style.css and app.js in the existing repository. Upload assets/project-hero.jpg only if authorised for public publication. Without it, the hero uses a gradient. Existing localStorage key is unchanged. Open index.html locally or deploy via GitHub Pages. The case-study identity and sample specifications are also potentially private: anonymise before public deployment. No original documents included. Progress percentages are illustrative. Programme, RFIs, safety, compliance and team are placeholders. Approvals are a simulated view of selections. Reports remain rule-based text drafts. No authentication, shared database or AI integration. Reset clears local demo records.

## Version 0.3
Replace the existing app.js and style.css (or all repository files) with this release. Existing browser selections and entries are preserved; the two original sample document rows are replaced by nine historical metadata records. Other custom records are migrated. Attach PDFs individually in Documents & Plans > Details. Files are stored in IndexedDB, metadata in localStorage; neither is shared across devices. Reset clears local records and PDF storage. No original PDFs are included. Review statuses and activity are local demonstration features, not authenticated approvals or audit records. Architectural package dates are filename-derived and not verified issue dates. Do not use this prototype for live construction decisions.

## Version 0.4
Replace index.html, app.js, style.css and add data/selections.js. Existing assets remain. Existing local records are retained and new seed records added by ID. Reset clears local changes. The register includes historical plumbing specifications and six sample finishes, filters, linked document records, simulated approvals, comments, deadlines and printable filtered lists. Attach PDFs locally through Documents & Plans; no PDFs or new product photos are bundled. No authentication, server, real AI or scheduled sending. Do not publish client information or the existing hero image without permission. Browser storage is device-specific. JavaScript syntax checked; browser interaction testing remains required.

## Version 0.5
UI refresh. Replace index.html, app.js, style.css and data/selections.js; retain assets. Existing browser storage keys are unchanged. Planned modules remain placeholders.

## Version 6
Upload all files including new site.js. Existing localStorage and PDF storage remain unchanged. Site attachments use a separate IndexedDB database. Sample entries are opt-in and illustrative. Reports remain manually generated, rule-based text drafts; attachment names are included, not file contents. No shared storage, authentication, AI or automatic delivery. Use only authorised or anonymised data on public GitHub Pages. Browser storage can be lost; do not use as the sole project record.

## Version 7
Upload index.html, app.js, style.css, site.js, reports.js and data/selections.js (retain authorised assets). Same browser storage key as v6. Contractor reports capture dated site entries and copy image attachments into a separate IndexedDB store so deleting a site entry does not delete report photos. Drafts can be edited, reviewed, approved and marked issued locally. Issued reports are read-only in the UI, not tamper-proof. Print / save PDF uses the browser print dialog. Programme, safety, RFIs, claims and selection decisions are manual report fields until dated source registers are integrated. No AI, automatic scheduling, email sending, authentication or shared storage. Reset clears report records and photo storage. Test using the opt-in v6 sample entries dated 22–24 March 2023 and a report period 11–24 March 2023. JavaScript syntax checked; full browser testing still required. Do not publish private client data or photographs without permission.

## Version 8
Upload all files at repository root, preserving assets/ and data/. Programme & Milestones starts empty; load illustrative samples or enter verified dates. Snapshot date defaults to 24 March 2023 for the historical demo. Reports capture current programme status at generation, not historical status reconstruction. Draft and under-review reports can be deleted; approved reports must be reopened first. Issued reports remain locked. Existing local storage keys are unchanged. No backend or real scheduling automation.

## Version 9 — Communication & RFIs
Upload all files, including communication.js. Existing local storage key remains unchanged. Communication records are local; no emails are sent. Create drafts, link existing register records, issue locally, add responses, resolve and close. Announcements and decisions use a shorter publish/close workflow. Report generation includes communication activity within the selected period and currently outstanding RFIs (current status, not historical reconstruction). Existing reports are unchanged. Sample RFIs use March 2023 dates. Linked records are labels and register navigation, not direct file attachments. Direct attachments, authenticated messaging and secure audit logs are future work. Test draft deletion, response workflow, filters, report integration and persistence after refresh. Version 7.1 report deletion is retained.

## Version 10
Adds local Health & Safety, Compliance & Inspections, Project Team, settings, combined actions, register search and JSON backup/restore (including the three existing IndexedDB file stores). Report generation captures current register snapshots; compliance appears under General discussion. Existing reports are not rewritten. Settings affect overview/header and reporting interval, not all legacy project labels. Forecast remains 14 days. Records are illustrative, not regulatory evidence. Role fields are descriptive only; no secure permissions. Links and search open registers, not individual records. Backups contain private data; keep offline. Restore replaces local data; export a backup first. No cross-device sync or actual notifications. Browser testing required.

## Version 11 — selections and finishes (post-meeting phase 1)

Replace the repository files with this ZIP's contents at the existing repository root (not inside another folder). Keep the same GitHub Pages URL. Before updating, use Project Settings > Export backup in Version 10 and save the JSON privately. Do not use Reset demo to install the update. Refresh after GitHub Pages finishes deploying.

### Changes
- Four phases: Proposed (grey), Discussion (blue), Approval (amber), Release (teal). Approval has an awaiting-decision and confirmed state within the same phase; a recorded approval is required before Release. The named person and recipient are local demo metadata, not authenticated signatures or actual notifications.
- Schedule folders: Internal finishes, External finishes, Fixtures & fittings and Other / unclassified. Internal room and exterior element cards use actual record counts; empty suggested categories are for navigation and new entries, not invented specifications. Custom room/element names can be entered.
- Add or edit individual selection records. Edit material/specification fields after Proposed only after confirming a return to Proposed. Change requests also return to Proposed and clear active approval/release, retaining local activity history.
- Search and filter by schedule, location, item type, trade and phase; print the filtered register. Existing approval links, document links, report generation and outstanding-action summaries are retained.
- No brand changes yet. Dedicated Photos, revised CAN/RFI/discussion boards, and assisted external imports are deliberately deferred to later releases.

### Migration
Uses the same localStorage and IndexedDB keys as v10. Proposed stays Proposed; MLC review maps to Discussion; Client approval maps to Approval (awaiting decision); Approved maps to Approval (confirmed); Released to trade maps to Release. Historical decision details are not invented. Migration adds an activity line once when a legacy status changes, preserving IDs and earlier history. Known case-study internal finishes and plumbing fixtures are classified; ambiguous items go to Other / unclassified and can be reassigned. Existing reports are not rewritten. A V10-format backup can still be restored through Project Settings; an older selection status will migrate on reload. Do not downgrade to V10 against migrated local data without restoring the pre-upgrade backup.

### Acceptance checks
1. Open Schedules & Selections; confirm the four folders and four phase counters.
2. Choose External finishes > Roofing; add a test item. Refresh and verify the record remains.
3. Move Proposed to Discussion, then Approval. Confirm that release is only available after an approval is confirmed.
4. Confirm release to a named trade; verify in the selection history.
5. Request a change; check the item returns to Proposed and earlier release remains in history.
6. Open an existing finish and test editing, deadline, comment and the filtered print view.
7. Verify the dashboard counts, existing reports and other registers still behave as expected.

Validation: all JavaScript files passed Node syntax checking. The source was exercised using a mocked DOM test for seed data, status migration, record preservation, folder filtering, add/edit, release gating, history, report integration, outstanding actions and all 12 page render paths. Full browser interaction, visual layout and IndexedDB file-storage regression testing remain to be completed in your GitHub Pages preview.

As before, this is a static prototype only: approvals, releases, participant names and files are local browser data, not shared access or live instructions. Do not publish private project information or the included historical photograph unless authorised. Production use requires secure access, shared data/storage and a verified audit trail.

## Version 12 — central project photo gallery (post-meeting phase 2)

Install the ZIP contents at the existing GitHub Pages repository root, including the new photos.js script. Export a private Version 11 backup first (Project Settings > Export backup). Keep the same site URL; do not reset demo data when updating.

### What's new
- A dedicated **Photos** page in the Construction navigation and an Overview tile.
- Gallery albums: Site progress, Selections & finishes, Defects & issues, Reference & inspiration, Completion & handover, and General. Search by title, caption, filename, location, recorded-by name or linked record; filter by album, area, date range and relationship.
- Upload up to 20 JPG, PNG or WebP images in one batch, up to 10 MB per file. HEIC is not supported; convert it before upload. The upload form accepts a shared caption, date, area, room or location, category, recorded-by name, optional links and reporting preference. Edit individual photo details after upload. Original bytes are retained, not compressed.
- Photos can link to a site entry and/or a schedule selection. Site entry links use the same attachment ID; there is no second copy of the file. Follow links from the site timeline or selection detail to a filtered gallery, and open the linked record from a photo detail.
- Existing site-entry image attachments are indexed into the gallery automatically using their original IDs. No re-upload is needed. PDFs stay in the documents/site workflow. Existing contractor report snapshots are intentionally excluded from the gallery to avoid duplicate copies.
- Photo detail includes a larger preview, original file download, metadata editing and deletion. Removing a site entry detaches its photographs but preserves them in the gallery. Deleting a photo from the gallery removes its source file and associated site entry references; existing contractor report snapshot copies remain intact.
- Newly generated reports copy photos marked for reporting. Existing site-linked images default to included; category Site progress defaults to included on new uploads, and other new categories default to excluded unless selected manually. Linked photos are matched to the report period using the site entry date; unlinked photos use the photo date. Each source photo is copied at most once per report. Existing reports are not rewritten.

### Data and backup
No new database/store is needed. Gallery metadata is kept in the same local project records (projectPhotos); original files are in the existing site attachment IndexedDB store. Existing report photo snapshots remain in their established store. The current JSON backup contains all three original binary stores, including gallery files, plus gallery metadata. Older Version 10/11 backups can still be restored and site photo records will be indexed when the application reloads. Restoring a backup replaces all project records and local files. Keep backups private. Gallery metadata and files are browser-local, not shared between Mark and other participants. No user permissions or live cloud storage have been introduced.

### Test in your GitHub Pages preview
1. Open Photos and confirm previously uploaded site photos appear without duplication.
2. Upload several new JPG/PNG/WebP images. Verify category, location, caption, date and filters.
3. Link a photo to a site entry and a selection; check that both records can open the filtered gallery and that the gallery can open both records.
4. Edit one photo and download the original. Refresh to verify persistence.
5. Create a contractor report for a date range including an opted-in gallery photo. Confirm it appears once. Mark another photo excluded and test a new report.
6. Delete a test site entry and confirm the photos remain in Photos. Delete a test photo from the gallery and confirm that copies already saved in reports are unchanged.
7. Export a new backup and verify existing selections, documents and reports remain intact.

Validation: all JavaScript files pass Node syntax checks. A simulated browser DOM and in-memory binary-store test exercised all 13 page render paths, idempotent migration, legacy-record preservation, batch uploads and invalid-file rejection, edit/filter/link navigation, report photo copying and exclusions, deletion behavior, backup format/decoding and persistence. Full visual/browser interaction and actual IndexedDB tests remain to be performed on your GitHub Pages deployment.

No changes to branding, CAN/RFI/discussion boards, or assisted document imports are made in this release. Do not publish private client information or the included historical photograph without permission.

## Version 13 — CANs and RFIs (post-meeting phase 3)

Replace the existing repository files with this complete ZIP's contents at the repository root. Keep the existing GitHub Pages URL. Export a private Version 12 backup through Project Settings before updating. Do not reset the demo to install a new version.

### Communication registers
The former Communication & RFIs page is now **Communication**, with three independent tab views:
- **CANs**: Draft → Issued → Acknowledged → Closed. Record preparer, recipient, notice details, type, external reference, due date, programme impact, other recipients and whether follow-up action is required. Record who acknowledged the notice, their response and a close-out note. Acknowledgement is required before closing. CAN terminology and this proposed workflow should be confirmed with Mark; these are local demonstration records, not formal contractual notices or transmitted instructions.
- **RFIs**: Draft → Awaiting response → Under review → Resolved → Closed. Assign a responding party before issue, record their response, confirm a resolution, and close with a note. Request further clarification from Under review or Resolved; earlier responses and decisions remain in the activity history. Ordinary comments do not change the workflow.
- **Discussions**: existing discussion, announcement and decision records remain accessible and can be created using the simple legacy register workflow. Full topic-based discussion boards, participant management and mood boards are deferred to Version 14.

Each register has its own status counts, search, status/priority/area filters, clear workflow steps, and relevant action controls. Drafts can be edited or deleted; issued records are retained with activity history. CAN and RFI references have separate sequences. Existing references, IDs, history and reports are not renumbered or rewritten.

### Linked information
Select existing document, selection, programme, site entry, gallery photo or communication records from a searchable checkbox list. Open linked records directly from the communication detail. This is linking, not automatic extraction or independent file upload. Existing local attachments and photo references remain unchanged.

### Contractor reports and dashboard
The overview displays separate outstanding CAN and RFI lists and links directly to individual records. Both registers appear in combined outstanding actions and global search. New contractor reports retain the existing report section structure: RFI activity includes RFIs, and General discussion includes labelled CAN activity and discussion activity when relevant. Activity is based on the report period, plus still-open records issued within or before the period. Current status is a snapshot at generation, not an automatically reconstructed historic status. Drafts and new records issued after the report end date are excluded from those activity sections. Prior saved reports and their photo copies are unchanged.

### Data and backups
Uses the same browser storage key and the same backup format and binary stores as Version 12. Existing communication records are retained in place; no destructive migration is required. New counters are saved with project metadata. Restore replaces all local records and files. Keep backups private and export one before updating.

### Suggested tests in GitHub Pages
1. Open Communication and verify CANs, RFIs and Discussions tabs.
2. Create a CAN (with a responsible recipient and optional linked photo or selection). Issue locally, acknowledge it, then close with a recorded outcome. Confirm earlier draft records remain accessible.
3. Create an RFI, issue it, record a response, request clarification, confirm resolution and close it. Test an ordinary comment; it must not change the status.
4. Search/filter by reference, subject, priority and status. Confirm a draft can be deleted and its reference is not reused.
5. Open a linked record from the communication detail. Verify CAN and RFI outstanding records also appear on Overview and in global search.
6. Generate a new report with a date range covering your new communication events. Check the RFI section and CAN activity under General discussion. Verify an existing issued report is unchanged.
7. Refresh and check data persistence; confirm Version 12 Photos and the Version 11 selections workflow remain functional.

Validation: all JavaScript files passed syntax checking. Simulated DOM and in-memory binary-store tests passed for all 13 modules, legacy-record preservation, separate reference sequences, draft validation, both workflows, clarification/reopening, links, reporting, search, samples, backup metadata and reload. The Version 12 photo regression suite also passed. Full browser visuals, actual IndexedDB and GitHub Pages deployment testing remain to be performed.

Branding, full discussion boards, mood boards and external schedule/document imports are unchanged. This remains a local static prototype: there is no actual sending, login, authenticated recipient approval, legally formal issuance or cross-user sync. Do not publish confidential project information or the historical project image without authorisation.
