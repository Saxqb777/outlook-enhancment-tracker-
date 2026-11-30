# Agthia Enhancements — Plan

> Living plan and cross-chat memory. Read this first in any new chat.
> Rule: nothing gets built or changed without the owner's final OK.
> App name: **Agthia Enhancements** (was "Docket" while designing). Name used as plain text only; no Agthia logo or brand colours unless the owner provides them.

---

## What it is

A tracker that turns emails into work you can follow.

- A **Member** adds an email (paste or upload).
- The system reads it and turns it into a **Case** with one or more **Points**.
- The Member posts **Updates** as the work moves.
- The **Lead** sees everything, adds **Remarks**, approves or reopens, and gets reports.

---

## Roles

| Role | Can see | Can do |
|---|---|---|
| **Lead** (one account) | Every Case, every Member | Add Members, set deadlines, remark, approve / reopen Points, view analytics |
| **Member** | Only their own Cases | Add emails, edit what the system extracted, post updates, set deadlines, mark Points done |

- Start: **1 Lead + 1 Member**. The Lead adds more Members from the Team page.
- Role names are final: **Lead** and **Member**.

---

## Core things in the system

| Thing | What it is | Key fields |
|---|---|---|
| **Case** | One email | Title, summary, sender / client, priority, deadline, original email, source (paste / file), Member, progress |
| **Point** | One action inside a Case | Title, details, status, deadline |
| **Update** | Member's progress note on a Point | Text, time, status change |
| **Remark** | Lead's note on a Point or Case | Text, time |
| **Alert** | Notification | Type, link, read / unread |

---

## Adding an email

- Three ways in: **paste text**, **drag and drop**, **upload** (`.eml`, `.msg`, `.txt`).
- No direct Outlook connection (ruled out by the owner).
- The system extracts: summary, sender / client, priority, deadline, Points, and anything else useful in the mail.
- The Member reviews and **edits everything** before saving.

---

## Point flow (default; to be finalized)

`To Do → In Progress → Waiting → Done → Lead approves (or reopens)`

- **Waiting** = blocked on someone else; the reason is shown.
- A Case shows progress (e.g. 3 / 5) and closes when every Point is approved.
- **Open:** owner will share the types of emails they get; flow gets adjusted after that.

---

## Deadlines and alerts

- Lead and Member can both set deadlines (on a Case or a Point).
- **In-app bell:** new remark, deadline near, overdue, Point reopened, Point marked done (to Lead).
- **Email:** reminder before a deadline, overdue notice.

---

## Dashboards

**Member**
- My open Points, due this week, overdue
- Latest remarks from the Lead
- My on-time rate

**Lead**
- Team overview: open / overdue / closed
- Workload per Member
- On-time rate, average time to close
- New Cases per week
- Upcoming deadlines
- A page per Member

---

## Look and feel rules

- No "AI look": no purple gradients, no emoji, no default fonts (Inter / Roboto / Arial / Space Grotesk).
- No "bubble" look: no outlined pills or chips everywhere; status is an icon + a word.
- Calm, not a rat race: soft wording, no red alarm boxes; red appears only as a small dot.
- Glass panels over an office background. Light mode only for now (dark mode later, if wanted).
- Neat, clean and smooth: every movement eases (tabs, panels, menus, tour).
- Fast to use: drag-drop upload, board / list toggle, keyboard shortcuts, Ctrl+K search, a floating tour for new users.

---

## Stack

- **App:** Next.js (TypeScript) on Vercel
- **Data:** Neon Postgres
- **Email reading:** Claude API (Claude Opus, structured JSON output; server-side model fallback switched on)
- **Email alerts:** Resend
- **Login:** email + password; people join through invite links from the Lead

---

## Where things live

| Thing | Where | Notes |
|---|---|---|
| Code | GitHub `Saxqb777/outlook-enhancment-tracker-`, branch `claude/nice-babbage-j31aej` (also the repo's default branch) | Every push to this branch deploys to production |
| Hosting | Vercel project `agthia-enhancements` (team "saxqb777's projects") | Functions in `fra1` (Frankfurt), Node 22. Vercel login wall only on preview links |
| Database | Neon project `agthia-enhancements` (`delicate-flower-67324386`), region AWS Frankfurt, Postgres 17, database `agthia` | Free plan. Schema in `db/migrations/` |
| Attachments | Vercel Blob store `agthia-attachments` (`store_KHKAbOECu9DjS5bD`), **private**, region Dubai (dxb1). Env `BLOB_READ_WRITE_TOKEN` added by Vercel | Browser uploads straight to storage with a 10-minute permission from `/api/attachments` (checks the person can edit that point). Files are only served through `/attachments/<id>` to people who can see the case. Without the token (local testing) files go to the `attachment_local` table instead. `POST /api/attachments/selftest` with header `x-setup-code` checks storage end to end |
| Original email files | Neon table `email_files` (up to 2.5 MB each), served only to people who can see the case at `/files/<email id>` | Neon free plan has about 0.5 GB, roughly a few hundred PDFs. Move to Vercel Blob or a paid Neon plan if it fills up |
| Secrets | Vercel environment variables `DATABASE_URL`, `SETUP_CODE`, `ANTHROPIC_API_KEY` (all sensitive) | Never commit these. `.env.example` lists the names. The Claude key was given by the owner on 2026-11-06 |
| Demo | Always at `/demo` (the `SANDBOX_MODE` variable is no longer used) | Was: home page shows the no-login demo (`public/sandbox.html`, sample data, Lead / Member switch) to anyone not signed in. `/login` and `/setup` still work. To turn off: delete the variable in Vercel and redeploy. Rebuild the demo from `design/preview.html` with `npm run sandbox:build` |

**Running it locally**
- `npm install`
- Create `.env.local` with `DATABASE_URL`, `SETUP_CODE` and `ANTHROPIC_API_KEY` (see `.env.example`)
- `npm run db:migrate` (applies new files in `db/migrations/`)
- `npm run dev`

**How sign-in works:** passwords hashed with scrypt; a random session token sits in an httpOnly cookie and only its hash is stored in the `sessions` table (30 days). After 8 wrong passwords in 15 minutes for an email, sign-in for it pauses. Invite links are random tokens; only their hash is stored, so a link is shown once. Two kinds of link: a **personal link** for someone already named (keeps their name and role; used for Irfan and Hashim), and an **open link** from the Team page (anyone who opens it types their name and email, picks a password and joins as a Member). Each link works once.

---

## Build order

Each step stops for the owner's review.

- [x] **Step 0** — `PLAN.md` (this file)
- [x] **Step 1** — Clickable design preview of the main screens (`design/preview.html`). **Approved (v2 look).**
  - Live preview: https://claude.ai/artifact/8wg1CBDtAbgQBDXva8YZnp (private to the owner)
  - Screens: Lead overview, Member overview, Cases list, Board (drag and drop), Case page, Add email (paste / upload / sample → reading → check and edit), Team, Member page, Alerts, search (Ctrl+K)
  - **v2 look (current):** frosted-glass panels over a soft, out-of-focus office background drawn in code; light mode only for now; Onest font; floating glass top bar with sliding tabs; status shown as icon + word (no outlined pills); calm wording ("past due", not "overdue")
  - **Floating tour:** spotlight walkthrough that moves around the screen (offered on first visit; replay from the help button, the `?` key, or search)
  - v1 look (rejected by owner): flat grey background, pill "bubbles", number-tile dashboard; felt "AI-made" and pressuring
  - Owner's reference for the vibe: a "glassy dashboard" reel (frosted glass over a calm scene). We build our own design in that style, not a copy
  - Signature: every Point links back to the sentence in the email it came from (hover lights it up like a highlighter)
  - Email reading in the preview is a simple stand-in; the real app uses the Claude API
- [x] **Step 2** — Login, roles, Team page. Live.
  - Live app: https://agthia-enhancements.vercel.app
  - Sign in with email + password; first visit uses `/setup` (needs the one-time setup code) to create the single Lead
  - Lead: Team page → "Create invite link" (optional note like "Sara from imports") → send it → the person opens it, types name + email, picks a password, joins as a Member (works once, 7 days). Unused links are listed and can be cancelled
  - Lead can make a new link, cancel an invite, turn a member's access off / on (turning off signs them out at once)
  - Members never see the Team page
  - Tested end to end in a browser (32 checks: setup, sign-in, wrong password, invites, one-use links, roles, access off/on, sign out, phone layout)
- [~] **Step 3** — Add email + extraction + edit. **Live, waiting for the owner's review.**
  - "Add email" (top bar; "Add" on phones) → paste text, upload .eml / .msg / .pdf / .txt (read in the browser; full threads are fine), or use a sample → Claude reads it (about 10–30 s) → check-and-edit screen (title, summary, sender, company, priority, case deadline, owner for the Lead, points with dates, "also found" details like B/L, vessel, ETA) → Create case
  - Each point keeps the exact sentence it came from; the email shows those sentences highlighted and numbered
  - If reading fails, the person can try again or fill it in by hand
  - Email text is treated as data only (the prompt tells Claude to ignore instructions inside emails)
- [~] **Step 4** — Case page, Cases list, Board, Home. **Live, waiting for the owner's review.**
  - Case page: email on the left with highlights, points on the right; status menu (To do, In progress, Waiting + reason, Done, Approved), deadline menu (today, tomorrow, Friday, next Monday, pick a date, remove), timeline, updates (Member) and remarks (Lead), add a point by hand, case deadline; phones switch between Email and Points
  - Only the Lead approves; Members mark Done and the Lead approves or reopens. Approved points are locked for Members
  - Cases list: Open / Past due / Needs review / Closed / All, owner filter for the Lead, search
  - Board: drag cards between statuses (Waiting asks for a reason); phones show one status at a time
  - Home (Lead): ready for review with Approve / Reopen, coming up (late + next 2 days), recent activity, key numbers
  - Home (Member): next steps, remarks from the Lead, open cases
  - Not yet: editing a case's title / summary after it's created, deleting a case, moving a case to another owner after it's created
- [~] **Replies, original files, Admin** (2026-11-07). **Live, waiting for the owner's review.**
  - **Add a reply** on a case (paste / upload / drop, full thread is fine). The AI compares it with the case and suggests: new points, moved deadlines, points that look done, a note per point, an updated summary. Each one can be unticked or edited. Nothing changes until "Save reply"
  - Every email on a case is kept: Original, Reply 1, Reply 2 ... each labelled with who added it and when, plus "What this reply changed". Points show "From Reply N"; timeline entries show "from Reply N"
  - **Expand** opens any email full size; **Original file** opens the uploaded PDF (or downloads .eml / .msg). Files up to 2.5 MB are kept, in the database table `email_files`; bigger files keep their text only
  - The Add email page checks open cases first: same subject or same booking / B/L / container number → "Add as a reply to AE-…" or "make a new case"
  - **Admin (view only)**: sees every case, board and team; "See their view" shows the app exactly as the Lead or a Member sees it, with a bar to go back. Admin page: database and AI health, people (last sign-in, open and late points), AI reading log (time, result, errors), sign-in log (wrong passwords, paused emails). The server refuses every change from the Admin account. Hidden from the Lead's Team page
- [~] **Excel export** (2026-11-07). **Live, waiting for the owner's review.**
  - Cases page → "Export to Excel" (`/cases/export`): filter by state (Open, Past due, Needs review, Closed, All), person (Lead / Admin), date added (this week, this month, pick dates) and search; tick cases or "Select all shown"; options: updates and remarks history (on), email text (off)
  - File `Agthia-cases-<day>-<Mon>-<year>.xlsx` with tabs: **Summary** (who exported and when, totals, table per person), **Cases** (one row per case), **Points** (one row per point, status colours, days late, which email it came from), **Change log** (every change in order; Excel doesn't allow a tab called "History"), **Emails** (if ticked)
  - Header rows frozen with filters, real Excel dates in UAE time, Case IDs link back to the app, no merged cells
  - Members can only export their own cases (checked on the server too); Lead and Admin can export any
- [~] **Several Leads, Admin invite links, shared cases, What's new** (2026-11-09). **Live, waiting for the owner's review.**
  - The team can have several Leads. Every Lead sees every case and can approve. Wording for Members says "a Lead approves" when there's more than one Lead
  - Admin can make invite links on the Team page, choosing **Member** or **Lead**, and cancel unused links. Only the Admin can invite a Lead; the Lead invites Members. Everything else stays view only for the Admin
  - **Shared cases**: a case has an owner plus people working on it (`case_members`). Any Lead, or the case owner, can add or remove people from the case page ("Add people" / "Edit"). When adding an email, anyone can pick teammates under "Working with". Everyone on a case sees it and can update its points, attach files and add replies. Lists show a "Shared" tag; Member home shows "With …"; Excel has a "Shared with" column
  - **What's new** pop-up (bottom right, above the bottom bar on phones) explaining attachments and shared cases, with role-specific lines. Shown once per account (`users.seen_news`, version in `lib/news.ts`); bump `NEWS_VERSION` for the next announcement
- [~] **Big update: dashboard, chat with AI, hand-over, phone, tour** (2026-11-11). **Live, waiting for the owner's review.**
  - **Lead dashboard** (`/dashboard`, Leads and Admin): 6 key numbers, waiting-for-approval and past-due lists (approve from there), workload by person, weekly added vs done, blocked points, per-person table, quietest cases, companies. A point counts for its assignee, else the case owner
  - **Case chat** (Chat tab on each case): messages between the people on the case (+ Leads, Admin read-only), mixed with a live feed of status changes, updates, replies and hand-overs. Polls every 4 s. "Change a status" from the chat. Unread badge on Cases and a blue dot per case (`case_reads`)
  - **Ask AI** in the chat: answers from that case only (emails, points, history, chat), visible to everyone on the case, marked AI. It can offer buttons (mark a point done, move a deadline, add a point); a person must press them. Never approves. Logged in `ai_reads` kind `chat`; 40 AI calls per person per hour
  - **Hand over / assign**: People button on a case changes the owner (note, keep old owner), adds teammates; each point on a shared case can be given to a person; Cases → Select → hand several cases to one person (Leads)
  - **Edit details** of a case (title, summary, company, priority): Lead or owner
  - **Forgot password**: Lead (for Members) or Admin (for anyone) makes a 24-hour reset link on the Team page
  - **Drop an email anywhere**: on a case → reply; elsewhere → new case. Outlook .msg read with `@kenjiuno/msgreader` (sender, recipients, date, subject, body), old rough reader as fallback
  - **Phones**: solid panels, bigger text and buttons, menus slide up from the bottom, summary collapses, 5-item bottom bar (Team and Admin moved to the user menu)
  - **Update tour + ? help**: spotlight tour per role, once per account per `NEWS_VERSION` (`lib/news.ts`, now 2), replay from the ? button; ? on every page shows a short guide for that page (`helpFor`)
  - Also: search box in the top bar (IDs, senders, BL / container numbers), approval badge on Home for Leads, loading skeleton, board drag to Done / Waiting opens the note + files step, demo moved to `/demo` (signed-out visitors get sign-in)
  - **Not done yet (said to the owner):** @mentions, keeping the files attached *inside* an email, dropping several emails at once, moving old email originals from the database to file storage, a saved automated test suite, email reminders
- [~] **Attachments on points** (2026-11-09). **Live, waiting for the owner's review.**
  - Choosing **Done** or **Waiting** opens a small step: note (optional), reason (Waiting), **Attach files**. Other statuses still change in one click; dragging on the Board still works without files
  - The update / remark box has **Attach** too (a file on its own is fine)
  - Up to 5 files at a time, 10 MB each: PDF, photos, Excel, Word, Outlook .msg / .eml, text. Programs and other risky files are refused
  - Files show in the point's history (photo previews, file chips), a 📎 count on the point, and in the Lead's review bar ("marked this done with 2 files") right above Approve
  - Excel export: Points tab has a Files count, Change log lists file names
- [ ] **Step 5** — Dashboards and analytics
- [ ] **Step 6** — Alerts (in-app + email)
- [ ] **Step 7** — Launch polish (custom domain if wanted, final checks). The app is already live on Vercel from Step 2.

---

## Open questions

- [ ] Final Point flow (waiting on the owner's email types)
- [x] Final role names (Lead / Member)
- [x] Final app name (Agthia Enhancements)
- [ ] Custom domain (optional, later)
- [x] Claude API key (given 2026-11-06, stored in Vercel only)

---

## Decisions log

| Date | Decision |
|---|---|
| 2026-11-03 | Product = email-to-tracker with Lead + Member roles |
| 2026-11-03 | One Lead for now; starts with 1 Lead + 1 Member; Lead adds Members |
| 2026-11-03 | Members see only their own Cases |
| 2026-11-03 | Email in by paste, drag-drop or file upload; no Outlook connection |
| 2026-11-03 | Member can edit everything the system extracts |
| 2026-11-03 | One email can hold several Points; each tracked on its own |
| 2026-11-03 | Both roles can set deadlines; alerts in-app and by email |
| 2026-11-03 | Generic role names (not manager / employee) |
| 2026-11-03 | Stack: Next.js + Vercel + Neon + Claude API + Resend |
| 2026-11-03 | Step 1 design preview built and published for review |
| 2026-11-03 | Owner rejected v1 look (bubbles, grey background, pressuring dashboard) |
| 2026-11-03 | v2: glass style over an office background, light mode only for now, floating tour, smooth motion |
| 2026-11-03 | v2 look approved; app named **Agthia Enhancements**; keep Lead / Member |
| 2026-11-03 | Hosting on the owner's paid Vercel; database on Neon (Frankfurt, nearest region to UAE) |
| 2026-11-03 | Step 2 built and live: login, one Lead via setup code, invite links, Team page |
| 2026-11-03 | Owner asked for a no-login sandbox for now: live link shows the demo with sample data and a Lead / Member switch. Real login stays at `/login`. Owner sets up the Lead + Claude key tomorrow |
| 2026-11-04 | Sandbox is now a demo for future users: freight sample data (bookings, customs holds, demurrage, rate quotes, rollovers, reefer alarms, delivery orders), a welcome card, a "What's being built" roadmap page (`#roadmap`), and a freight-worded tour. "Foresight" read as "show what's coming" |
| 2026-11-04 | Phone clean-up: Sandbox controls moved into one top-bar menu (no floating chip or help button), 2 summary cards on phones, lists show 3 + "Show all", notes hidden on phones, Board shows one status at a time, compact case header, shorter intro lines |
| 2026-11-04 | Sample dates follow today's date; sample case IDs use `AE-` |
| 2026-11-06 | Owner gave the Claude key and asked to make it live. Steps 3 and 4 built, tested end to end locally with the real key (77 checks), and deployed |
| 2026-11-06 | Starting accounts: **Irfan Anwar** (Lead) and **Hashim** (Member), created as named invites with personal join links (14 days). Each opens the link, adds their email, picks a password. Everyone else joins through open links the Lead makes on the Team page |
| 2026-11-06 | `/setup` no longer needed: Irfan's Lead account exists, so setup is closed |
| 2026-11-06 | Sandbox stays on for people who aren't signed in (roadmap updated to show what's live). Signed-in people get the real app |
| 2026-11-07 | Hashim uploaded a PDF of a full thread and it failed (PDF opened as text, too big to send). Fixed: PDFs are read in the browser (pdf.js), scanned PDFs and non-email files get a clear message, threads up to ~60,000 words are accepted, and the AI now reads whole threads and lists only what's still open (skips asks already done, uses moved deadlines) |
| 2026-11-07 | Owner approved a view-only **Admin** account (sees everything, "See their view" per person, sign-in and AI problem logs). Next after the PDF fix |
| 2026-11-07 | Owner asked for follow-up replies: add a new reply to an existing case so all follow-ups stay together. Plan sent for confirmation |
| 2026-11-07 | Owner approved replies + Admin, and added: keep the real email (file) viewable, make it bigger (Expand), and label every reply so the log is clear. Built, tested (49 + 11 checks), deployed |
| 2026-11-07 | Admin is view only by owner's choice: no acting as people, just seeing their view. Admin account hidden from the Lead's Team page |
| 2026-11-07 | Owner asked for a case-wise Excel export (pick cases or select all). Built with exceljs, tested (25 checks, including opening the file), deployed |
| 2026-11-09 | Owner asked for attachments when moving a status. Built with private Vercel Blob storage (Dubai), tested (24 checks), deployed. Invites stay with Irfan (owner didn't pick another option) |
| 2026-11-09 | Owner approved several Leads (all Leads see all cases), Admin invite links for Member or Lead, shared (group) cases, and a What's new pop-up. Owner said build without asking for another go. Built, tested (27 checks), deployed |
| 2026-11-11 | Session moved to a newer model. Review found: approvals not happening (16 Done, 0 approved), remarks/replies barely used, no forgot-password, rough .msg reading, hard-to-read phone screens. Owner approved the full plan plus a strong Lead dashboard and a ? help on every page, and said to build without waiting. Shipped in two releases, tested (27 + 26 checks) |
| 2026-11-11 | AI answers in chat are shared with everyone on the case (owner didn't ask for private). Chat AI uses the same model as email reading |
| 2026-11-11 | Team feedback: no dates on Home, and no pop-up when someone writes in a chat. Added: real dates on every deadline ("Sat 7 Nov · 4 days late") plus "Added 6 Nov" on Home, Cases, Board and Dashboard; a pop-up on any page for new chat messages (people on the case + Leads, not the sender, not when that chat is open), unread count in the tab title, optional desktop notification (`/api/notify`, `components/Notifier.tsx`, polls every 6 s); Chat button at the top of each case and chat shortcuts on Home and Cases rows (`?tab=chat`); the People button is now "Assign people". Email alerts for people with the app closed are still not built |
| 2026-11-13 | Team asked for an **Approvals** section, separate from cases and roles. Owner approved. Built: anyone asks (title + text and/or documents, one or more signers, optional needed-by date); signers draw a signature (finger or mouse), name + date + time stamped, optional saved signature; **Send back** (stays open, thread between requester and approvers, requester can reply or send a corrected version) or **Final reject** (closes it, new request needed); a corrected version = new version and everyone signs again (old signatures kept in the record); Signed only when all have signed; requester can remind or cancel; reference `AP-0001`; print / save as PDF record; pop-ups + red badge on the Approvals tab; requester + signers see it, Leads and Admin see all (Admin view only). Files: `db/migrations/007_approvals.sql`, `lib/approvals.ts`, `lib/approval-labels.ts`, `app/actions/approvals.ts`, `components/Approvals.tsx`, `app/(app)/approvals/*`, `app/approvals/file/[id]`. Tested (37 checks), migration 007 applied on Neon, deployed. It is an internal sign-off, not a legally certified e-signature. Not built yet (offered): signing order, linking an approval to a case, Excel export of approvals |
| 2026-11-13 | Owner asked for a general UI upgrade ("all go"). Done by a second agent as a look-and-layout-only pass, reviewed, merged, tested (approvals 37 checks, home/chat 16 checks) and deployed: number cards tint green (waiting for a Lead) or red (late); friendlier empty lists; pressed/focus feedback; phone tap sizes at least 44px; clearer current page in the phone bottom bar; phone Cases list shows full titles; Export no longer scrolls sideways on phones; Home rows adapt to narrow panels; Board card fix for High priority; Approvals list, signature progress bar ("1 of 3 signed") and record timeline polished. Uses CSS container queries and `:has()` (Safari 16+ / Chrome 105+). Only checked in Chromium phone emulation, not on real phones |
| 2026-11-13 | Team asked for a **Vendors** section with a vendor portal and quote requests (RFQ). Owner's choices: Members and Leads both invite vendors and send requests; several vendors per request; custom, editable request form with suggestions; a Member's award needs a Lead's approval, a Lead awards directly; no email alerts; each vendor sees only their own; negotiation in chat, then the vendor updates the price; a Vendors screen for the whole team; Admin can switch anyone between Lead and Member. **Built and live**: vendors with their own accounts and sessions (`vendor_users`, `vendor_sessions`, cookie `ae_vendor`, fully apart from team accounts; same `/login` page); join link per vendor company (`/portal/join/<token>`, 14 days, several people); request builder with suggested + own fields and saved forms; send to many vendors; portal `/portal` (Can do with price, date, validity, notes, files / Can't do with reason / change price, history kept / confirm job); one private chat per request per vendor plus Message all, team-only yellow notes; compare cards with Cheapest and Soonest; Choose (Member, then Lead approves or sends back) / Award (Lead); Remind; cancel; mark done; vendor page with scorecard, people and price history; Ask AI to compare or draft a counter-offer; Excel export (`/vendors/export`); "Ask vendors" button on a case; pop-ups + blue badge on the Vendors tab; Admin view only. Reference `RQ-0001`. Nav: Team moved to the menu under the name; phone bar is Home, Cases, Add, Vendors, More. Files: `db/migrations/008_vendors.sql`, `lib/vendor-auth.ts`, `lib/vendors.ts`, `lib/vendor-labels.ts`, `app/actions/vendors.ts`, `app/actions/portal.ts`, `components/Vendors.tsx`, `components/Portal.tsx`, `components/RfqChat.tsx`, `app/(app)/vendors/*`, `app/(portal)/*`, `app/api/rfq`, `app/api/portal`. Tested (44 checks), migration 008 applied on Neon. Tour is now version 4: vendors first, then the UI upgrade. Vendors only learn of new requests when they open the portal (no email by owner's choice) |
| 2026-11-13 | Owner (as Admin) asked to see the vendor portal and each request's next step, "UAT vibes", Admin only. Built and live: **See their portal** on the Admin page and each vendor page (cookie `ae_view_vendor`; real vendors view only, nothing is marked read); a **Test area (sandbox)** on the Admin page: Set up / Reset builds 2 test vendors and 9 test requests, one per stage (`vendors.test`, `rfqs.test`, migration 009). Only the Admin sees sandbox items (hidden from team lists, links, chat, badges, pop-ups, Excel). Inside the sandbox the Admin is NOT view only: can quote, chat and confirm as a test vendor, and compare, award, approve and create requests on the team side (`actor()` in `app/actions/vendors.ts`). No file uploads in the sandbox. A **Next step** line on every request (list, request page, Admin page) says who it is waiting on (`nextStep()` in `lib/vendor-labels.ts`). Tested (27 checks) |
| 2026-11-13 | Owner reminded: Admin should be able to see all screens. Admin can now add and edit real vendors and make their join links (turning access off stays Lead only). Add vendor button now shows on both the Requests and Vendors views. Still view only for Admin outside the sandbox: Add email, new approval request, real vendor requests |
| 2026-11-13 | Owner asked for an execution stage after the award, then approved the plan: **Jobs with milestones**. Owner's choices: both vendor and team can tick (mostly the vendor); milestones are custom with suggestions; proof of delivery is required; rating and final cost optional; chat continues; feedback on each milestone; vendors can export their own Excel. Built and live: milestones are chosen in the Award / Choose dialog (suggested + own, reorder, saved lists in `milestone_templates`, optional "finished by" date); Proof of delivery is always the last milestone, needs a file, and the job cannot be closed without it; job starts when the vendor confirms; tick with note and files, undo, comment per milestone, report a problem with a new date, Solved; team can add or remove milestones mid-job; every job update also goes into the request's chat (so pop-ups and badges work); Close job with optional rating (team only sees rating, final cost, note); **Jobs** view on the Vendors page (Running / Finished, progress bar, late, Problem); Requests view now only holds open requests; vendor scorecard gains jobs finished, on-time % and rating; team Excel gets a Jobs sheet; vendor Excel at `/portal/export` (own requests and jobs only); sandbox seeds jobs at each stage and the Admin can upload there. Files: `db/migrations/010_jobs.sql`, `lib/jobs.ts`, `components/Jobs.tsx`. Tested (33 checks), migration 010 applied on Neon. Tour version 5. Not built: job shown on the linked case page |
| 2026-11-13 | Owner asked for a fresh independent review (a new agent with no knowledge of this chat). Verdict: no critical problems, the walls held when attacked; one High (a signer could sign text they never saw) and a list of Medium/Low items. Report kept at scratchpad `review/REVIEW.md` (not in the repo). Owner said: fix everything in one go, except "Members see and can act on all vendor requests" (leave as is). **Fixed**: signing refuses if the approval changed since it was opened; award refuses if the vendor changed the price; sign-in limits count per email + network address (a stranger can no longer lock someone out), setup-code guessing limited; polling pauses or slows in background tabs; close-job warns about open milestones; approved points locked for Members; top bar fits 1366 laptops; friendly error page; reset links for vendor people; Admin reset with the setup code (`/reset-admin`); change my password (`/account`, `/portal/account`); Lead tools: edit a point's wording, remove a point, remove a file, archive / bring back a case (`components/CaseFix.tsx`); withdraw an award; change signers on an open approval; pop-up when a new person joins a vendor's portal; activity log + AI use + backup download on the Admin page (`lib/activity.ts`, `/admin/backup`); team-wide AI cap 400 a day; daily clean-up of expired records; a reply no longer resets a hand-set case deadline; extra security headers; team join refuses an email a vendor already uses; unread counts use one rule. **Safety net**: saved access-rule tests `tests/access.mjs` (77 checks, `npm run test:access`, local only), GitHub check `.github/workflows/check.yml`, releases now run database changes first (`vercel-build`), `/api/health`, `docs/OPERATIONS.md` (run, release, backup, restore). Migration 011. **Not done from the review**: moving original email files out of the database, email / WhatsApp alerts, two-step sign-in, full Content-Security-Policy, splitting the biggest files, paging long lists, checking a file's real type |
| 2026-11-13 | Owner spotted a flaw on live: milestone 1 was still open while 2 to 5 were done. Fixed and live: milestones are ticked in order (server refuses a later one while an earlier one is open; only the next one shows Mark done; only the last tick can be undone). The team removes a milestone if it doesn't apply; that is the only way to skip. Old out-of-order jobs are left as they are: the skipped step becomes the one to tick. Saved tests now 79 |
| 2026-11-14 | Owner renamed the app from "Agthia Enhancements" to **Shipping Tickets** and asked for "Agthia" to be removed everywhere. Done in the top bar, sign-in, tab title, vendor portal, exports, backup, printed record, demo page and the AI instructions. Vendor-facing wording now says "the team" instead of the company name. Kept on purpose: the web address `agthia-enhancements.vercel.app`, the reference numbers (AE-, AP-, RQ-), and internal names (package name, database name, cookie names). Older rows in this file still use the old name |
| 2026-11-14 | Owner asked for keyboard shortcuts shown where they are used, and drag and drop into the chat box. Built and live. **Shortcuts** (`components/Shortcuts.tsx`): `/` search, `N` new (page-aware), `G` then H C B A V D to go to a page, arrow keys + Enter in lists, `C` and `R` on a case, `E` on a vendor request, Enter to send in chats, Ctrl + Enter for the main button of any pop-up box, Esc to close, `?` help with the full list. Small key labels sit on the buttons (computers only). Never fire while typing or while a pop-up is open; nothing risky (approve, award, sign, remove) has a single-key shortcut. A button opts in with `data-key`. **Chat files** (migration 012, `chat_files`, `/chat-file/[id]`): drop a file on the chat box, paste a screenshot, or use the paperclip, in the case chat and the vendor chat (both sides); files can be sent without text; a Lead can remove one; a vendor's chat files are closed to other vendors. Dropping on the chat box attaches there; dropping elsewhere on a case still starts Add a reply. Fixed on the way: the page-wide drop cover could stay on screen after a drop on a picker. The pop-up tour now only shows what is new to each person (tour version 6); Replay shows everything. Saved tests now 86 |
| 2026-11-16 | Owner asked to remove the test vendor "Mansur" and the test request "Test 3" from live: done (Mansur's real Member account and his 3 cases untouched). |
| 2026-11-16 | Mansur's requirement: a **Freight Rate Intelligence System**, simple, for his use; Leads can see it. Owner shared his real files (a rate request, Barsan's quote, ASCL's decline, his comparison sheet, Irfan's approval) and said: make it very easy, with all functions. **Built and live as "Rates"** (`/rates`). Access: `users.can_rates` (Admin switch "Give Rates" on the Admin page, on for Mansur) = full use; Leads and Admin view only; other Members and vendors see nothing. Model: an **enquiry** (route, countries, ports, commodity, mode, service DTD/PTP/DTP/PTD, incoterm, container types with quantities) holds **quotes**, one per supplier, with a rate per container type, optional charge lines (per container / per shipment, own currency), carrier, routing, transit, free time, validity, remarks, exclusions, attached file; "declined" and "no reply" are kept too. **Search**: type From and To and get lowest, latest and last agreed rate, the spread between suppliers, a supplier bar comparison, a price history chart and every matching quote; falls back to the same countries when the exact route is new; filters for service, mode, supplier, commodity, date, valid today. **Drop a supplier's email / PDF / Excel** and the AI fills the form (`extractRate` in `lib/extract.ts`; read correctly on his real Barsan email). **Comparison** page built like his sheet (lowest per row, totals AED and USD, saving), **Award** with reason, PR and PO value with buffer, **Send for approval** (creates an Approvals request), **Correct** keeps the old version (never overwritten), Excel export of any search and of the comparison in his layout, Excel import with a template, exchange rates table (1 USD = 3.685 AED to start), his charge lines preloaded as suggestions, suppliers list separate from portal Vendors, dashboard (totals, active, expiring, best rates, recent, supplier history). Files: `db/migrations/013_rates.sql`, `lib/rates.ts`, `lib/rate-calc.ts`, `lib/rate-excel.ts`, `app/actions/rates.ts`, `components/Rates.tsx`, `components/RateForms.tsx`, `app/(app)/rates/*`, `app/rates/*`. Tested (16 browser checks; saved tests now 94). His Yangzhou to Al Ain example was loaded on live. Tour version 7 (Rates steps only for people who have Rates) |
| 2026-11-18 | Mansur: "I added Auckland in Rates and can't find it". Cause: it was saved as an enquiry with no quote, and the search only looked through quotes. Nothing was lost (RT-0002). |
| 2026-11-22 | Mansur: the Rates sums are wrong and it doesn't work the way he thinks (screenshot: Noatum, Auckland, total 35,550). Cause: a charge could not belong to one container size, so "Origin charges (40HC)" was added to a 20FT shipment; and the 40HC freight was dropped silently because the enquiry held only 1 x 20FT. Owner said go on the whole plan plus a guide, a feedback box, and phone notifications for everyone. **Built and live:** (1) **Sums**: each charge has `applies` (a container size, or "" for all); old records get it from the label (`inferApplies` in `lib/rate-calc.ts`). Main number everywhere = **all in for ONE container** (freight + that size's charges); per-shipment charges are added once to the shipment total. A size quoted but not in the shipment shows a yellow line with "Add 1 x 40HC to the shipment". Checked on his quote: 20FT 24,950, 40HC 29,850, shipment of both 55,050. (2) **Rate by month** panel in the search: lowest all-in per month, average, change against the month before, and Then/Now compare with the difference in AED and %; "Only the month" filter. (3) Search finds enquiries with no quote yet, and a place typed in the wrong box. Overview has "Waiting for a quote". (4) **Documents** tab (`rate_docs`): any files, 50 MB each, 20 at a time, with route/supplier/date and a find box. Rates uploads use the new upload key `"rt"` (50 MB) everywhere. (5) **Feedback** box on both Rates pages (`rate_feedback`, status new/working/done + reply); also listed on the Admin page; the Admin gets a notification. **How it gets to Claude: the owner says "check the Rates feedback" in chat; Claude reads `rate_feedback` in Neon, fixes, then sets status/reply there.** (6) **Guide**: `/rates/guide` in the site and `docs/RATES_GUIDE.md` (both written from `lib/rates-guide.ts`). (7) **Notifications (web push)** for team and vendors: `lib/push.ts` (`pushSweep` finds new chat messages, case news, point changes, approvals, vendor messages, vendor joins, Rates feedback since the last sweep and sends each only to the people it is for), `app/api/push` (register / switch off / test), `public/sw.js`, `app/manifest.ts`, icons, `components/Push.tsx` (one-time offer card + switch under My account with "Send me a test"). The sweep runs whenever anyone has the site open (the `/api/notify` polls). A device is tied to its sign-in and is forgotten on sign-out. Keys: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` on Vercel (never commit; changing them switches every device off). iPhone needs the site added to the Home Screen first. (8) Next.js moved 16.4.2 to 16.4.6 because the build refused to run on a version with a known security problem. Migration `014_rates_docs_feedback_push.sql`. Tour version 8. Saved tests now 105. |
| 2026-11-24 | Dev Thapa signed up with the wrong email: owner asked to change it. Done in the database (dev.thapa848@gmail.com), account switched back on, logged in Activity. The site has no "change email" button yet (offered). |
| 2026-11-24 | New requirement from a meeting (Sathish = main speaker, Irfan = "Papa", for **Ayoob**, who prepares export documents: Health Certificate, COO, Phytosanitary, and pays with company credit cards). Owner's answers: Ayoob types everything; Leads can view and do the same; no Finance login (they get the signed report); alerts go to Ayoob and the Leads; Leads and Ayoob can add document names and expense categories. **Built and live as "Docs" in the menu (`/docs`)**, three tabs. (1) **Shipments**: one record per export shipment (customer, country, invoice number, Incoterm), documents from a fixed list (`xd_types`: Invoice, Packing List, COO, Health Certificate, Phytosanitary, BL, BOE, Duty Exemption; "Add a new one" in the picker), each with number, file (50 MB, upload key `"xd"`), actual cost, card, and a "charge to customer" tick (starts ticked for EXW). Search by document number, customer, invoice or country; a matching document opens straight from the result. (2) **Card expenses** (`/docs/cards`): cards (`xd_cards`: Sathish's, Irfan's, Ayoob's; limit 25,000, warn at 20,000, statement day 18, all editable under Settings), every payment as a row in `xd_txns` (a document's cost is one of these rows, typed once), top-ups from Finance, and the bank's SMS balance (`xd_balances`) compared with the entries. Used = opening + spent - top-ups. Crossing the warning level writes one row to `xd_alerts` (re-armed after a top-up) and notifies the Leads and people with `can_docs`, in the site and as a phone notification. (3) **Reports** (`/docs/reports`): month, earlier months, statement period (19th to 18th) or own dates; spend by category and card; the list for Finance of costs to charge per customer; Excel for both (`/docs/export`) and a print view with signature lines. Access: `users.can_docs` (Admin switch "Give Export Docs", on for AYOOB POOMADATH) and Leads add and change; Admin looks; nobody else sees it. Files: `db/migrations/015_export_docs_cards.sql`, `lib/xdocs.ts`, `lib/xdocs-view.ts`, `app/actions/xdocs.ts`, `components/XDocs.tsx`, `app/(app)/docs/*`, `app/docs/*`. Tour version 9. Saved tests now 117. Next, from the meeting: bring Ayoob in to review; later Sultan and others add BL/BOE to the same shipments. |
| 2026-11-24 | Owner, after looking at Docs "as Ayoob" and seeing no buttons: (a) the three separate card limits were wrong, and (b) the Admin must be able to do everything in anyone's view, to test. **Both done and live.** (a) **One card limit**: table `xd_budget` (single row: limit 25,000, warn at 20,000, statement day 18, opening amount). Used = opening + all spending on every card - top-ups. Cards (`xd_cards`) are now only names to pick on an expense ("which card paid"); the page shows how much was paid with each. One alert for the total, one bank-balance check. Migration `016_one_card_limit.sql`. (b) **Admin acts as a person**: "Use as them" on the Admin page (was "See their view", view only). `getCurrentUser()` in `lib/auth.ts` now returns the person the Admin is acting as, so every page, action, upload and download treats the Admin as that person: same buttons, same limits. `getRealUser()` / `requireRealUser()` / `requireAdmin()` always mean the person really signed in, and are used for the Admin page, backup, password change, the tour, and phone notification devices. Every change made while acting is written to Activity as "Admin, acting as X, made a change on <page>". The work itself is saved under the person's name, is real, and notifies others. The Admin on their own view is still view only. Vendor portal: "Use their portal" now acts as that vendor's first login for real vendors too (a vendor with nobody joined can only be looked at). Saved tests now 124. |
| 2026-11-25 | Sathish (Lead) could not see Rates, Docs and Dashboard in the top menu. Cause: the fix of the day before made the menu scroll sideways with the scrollbar hidden, so items past the edge were invisible. Fixed: `components/TopBar.tsx` now measures what fits; the rest goes under a visible **More** button (the search box shrinks first). Nothing in the menu can be cut off any more. |
| 2026-11-26 | Irfan kept seeing a number on Cases and could not tell what it was for. Cause: it counts unread chat messages on cases he owns or shares, but as a Lead he sees every case and only a tiny dot marked which. Owner said fix. **Live:** a "New messages" filter on Cases (with its count, shown only when there is something), unread cases sort to the top with a clear "2 new messages" label, the blue number in the menu (desktop and phone) links to `/cases?show=new`, and with exactly one unread case it opens straight on that case's chat. Counting rule unchanged (shared cases count). |
| 2026-11-30 | Leads said their view was all over the place: not organised, no priorities, unclear who to help. Live numbers that day: 48 points waiting for a Lead to approve, 33 past due, three people silent for over two weeks. Owner said go on everything, "even all the crazy ones". **Built and live: the Lead desk** (Home for Leads; the Admin sees it view only; Members keep their Home). Top: **"Today in short"**, a few sentences worked out from the data, and **"Since you last looked"** (`users.desk_seen_at` / `desk_prev_at`, a new visit starts after 30 minutes away). Then three numbered sections. **1 · What needs you**: points to approve (longest waiting first, Approve/Reopen on the row), approvals to sign, vendor awards. **2 · Who needs help**: one row per person, worst first, with a light and the reason in words. Red = late work and no update for 5 days (`SILENT_DAYS` in `lib/desk.ts`), or 5+ late points, or something 14+ days late. Amber = some late work, or far more open points than most. Press a person: their stuck points with change-date, **Ask for an update** (adds a Lead remark on the point + phone notification, once a day per point, table `lead_nudges`), "Ask on all", and **Move work to someone else** (their cases, target list sorted least busy first with each person's load, shows the before/after). **3 · What is on fire**: top 10 cases by a score (days late x2, late points, days without movement, high priority, unread chat) each with its reasons. **"Irfan is on it"**: when a Lead opens a case it is noted in `case_views`; other Leads see it on their desk for 30 minutes. Files: `lib/desk.ts`, `components/Desk.tsx`, `app/actions/desk.ts`, LeadHome in `app/(app)/page.tsx`, migration `017_lead_desk.sql`. Tour version 10. |

---

## Working rules (owner's preferences)

- Keep answers simple, in bullets. Go deep only when asked or truly needed.
- Never implement or change anything without a full final confirmation.
- Keep this file updated so any chat can pick up where the last one left off.
