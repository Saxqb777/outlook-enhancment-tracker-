// The update tour and the "?" help on each page. Bump NEWS_VERSION and edit tourFor() to announce the next update.
export const NEWS_VERSION = 10;
type R = "lead" | "member" | "admin";
export type TourStep = { target?: string; title: string; text: string };

const RATES_TOUR = (manage: boolean): TourStep[] => [
  { target: '[data-tour="rates"]', title: "New: Rates", text: manage ? "Your freight rate book. Every quote you've ever received, searchable in seconds, so you never dig through old emails and sheets again." : "The freight rate book: every quotation on record. You can search, compare and export." },
  { target: '[data-tour="rt-from"]', title: "Type a route, get the answer", text: "Type From and To. You see the lowest rate, the latest rate and the last agreed rate straight away, then suppliers compared and a price history chart." },
  ...(manage
    ? [
        { title: "Drop the supplier's email", text: "When a quote arrives, drop the email, PDF or Excel on the box. The AI reads the supplier, the route, the rates and the conditions into a form. You check it and press Save. The file stays attached." },
        { title: "One enquiry, many suppliers", text: "Each shipment you ask about is an enquiry. Add each supplier's answer under it, also Declined or No reply. The comparison builds itself: lowest in green, totals in AED and USD, and the saving." },
        { title: "Award, approve, export", text: "Press Award for the winner; the PO value with buffer is worked out. Send for approval puts it in Approvals for a Lead to sign. Export comparison gives you the Excel sheet." },
        { title: "Nothing is ever lost", text: "A new rate never replaces an old one, and corrections keep the earlier version. Old rates in Excel? Use Import from Excel with the template." },
      ]
    : []),
];

const RATES_NEW = (manage: boolean): TourStep[] =>
  manage
    ? [
        { target: '[data-tour="rates"]', title: "Rates: the sums are fixed", text: "The main number is now the all-in rate for ONE container: its freight plus only the charges for that size. A 40HC charge is never added to a 20FT again. Charges made once per shipment are added once to the shipment total." },
        { title: "What was the rate in January?", text: "Search a route and look at \"Rate by month\". Pick a month under Then and a month under Now: it shows the difference in AED and percent. Enquiries with no quote yet now show in the search too." },
        { target: '[data-tour="rt-docs"]', title: "Documents: keep your files here", text: "Drop old rate sheets, contracts and emails under Documents. Up to 50 MB each. Add the route and supplier so you can find them later." },
        { target: '[data-tour="rt-feedback"]', title: "Something not right? Say it here", text: "Write what is wrong or missing in your own words. It is saved with a status, and you see the reply when it is fixed. \"How Rates works\" next to it is the full guide." },
      ]
    : [{ target: '[data-tour="rates"]', title: "Rates got clearer", text: "It now shows the all-in rate for one container, a month-by-month view of each route, and a Documents tab. \"How Rates works\" explains the sums." }];
const PUSH_STEP: TourStep = { title: "New: notifications on your phone", text: "Get a notification for messages, approvals and updates that are for you, even when the site is closed. Press Turn on when the card asks, or go to your name > My account > Notifications. On iPhone: add the site to your Home Screen first (Share > Add to Home Screen)." };

const DOCS_TOUR = (manage: boolean): TourStep[] =>
  manage
    ? [
        { target: '[data-tour="docs"]', title: "New: Export Docs", text: "One record for each export shipment, with all its documents in one place: Invoice, Packing List, COO, Health Certificate, Phytosanitary, BL, BOE. No more hunting through folders." },
        { title: "Add a shipment, then its documents", text: "Press New shipment: customer, country, invoice number, Incoterm. Then Add a document: choose which one, type its number, attach the file, and enter what it cost and which card paid." },
        { target: '[data-tour="xd-find"]', title: "Find any document by its number", text: "Type a document number, a customer, an invoice number or a country. The document opens straight from the result." },
        { title: "Card expenses: every payment, typed once", text: "Under Card expenses, one limit covers all the cards together: what is used and what is left. On each expense you only say which card paid. A cost typed on a document appears there by itself. Add food, visitors, duty exemption and anything else with Add an expense. Record a top-up when Finance pays the card." },
        { title: "Low limit warning", text: "When the total reaches the warning level, you and the Leads get a notification to ask Finance for a top-up. Type the bank's balance from its message now and then: the page shows if it matches." },
        { title: "Monthly report for Finance", text: "Reports shows where the money went by category and by card, and the list of costs to charge to customers. Download it as Excel or print it to sign." },
      ]
    : [{ target: '[data-tour="docs"]', title: "New: Export Docs", text: "Every export shipment with all its documents, searchable by document number. Card expenses and the monthly report for Finance are under the same section." }];

const DESK_TOUR: TourStep[] = [
  { target: '[data-tour="desk-brief"]', title: "New: your Home is now a desk", text: "It answers three questions in order: what needs you, who needs help, and what is on fire. The top tells you today in a few sentences, and what changed since you last looked." },
  { target: '[data-tour="desk-me"]', title: "1 · What needs you", text: "Finished points to approve, approvals to sign and vendor awards, longest waiting first. Approve or Reopen right on the row. If another Lead has the case open, it says so." },
  { target: '[data-tour="desk-people"]', title: "2 · Who needs help", text: "One row per person, worst first. Red means late work and no update for 5 days, or a lot of late work. Press a person to see what is stuck, then Ask for an update (they get a notification and your request shows on the point), change a date, or move their cases to someone less busy." },
  { target: '[data-tour="desk-fire"]', title: "3 · What is on fire", text: "The ten cases to look at first, each with the reason: days late, high priority, no movement, unread messages." },
];

export function tourFor(role: R, seen = 0, rates: "none" | "view" | "manage" = "none", docs: "none" | "view" | "manage" = "none"): TourStep[] {
  const d = [...(docs === "none" ? [] : DOCS_TOUR(docs === "manage")), ...(role === "member" ? [] : DESK_TOUR)];
  // Saw everything up to the last update: only what is new in this one.
  if (seen >= 9) return role === "member" ? [] : DESK_TOUR;
  if (seen >= 8) return d;
  if (seen >= 7) return [...(rates === "none" ? [] : RATES_NEW(rates === "manage")), PUSH_STEP, ...d];
  return [...tourBefore(role, seen, rates), PUSH_STEP, ...d];
}
function tourBefore(role: R, seen = 0, rates: "none" | "view" | "manage" = "none"): TourStep[] {
  // Saw everything up to the rate book: only that is new, and only for people who have it.
  if (seen >= 6) return rates === "none" ? [] : RATES_TOUR(rates === "manage");
  // Already saw the big tour: only show what is new since then.
  if (seen >= 5)
    return [
      { title: "Two small things to make you faster", text: "Keyboard shortcuts, and files in chat." },
      { target: '[data-tour="search"]', title: "Keyboard shortcuts", text: "Small grey key labels now sit on the buttons they work for. Press / to search, N for new, G then C for Cases, and the arrow keys to move through a list. Press ? for the full list. They only show on computers." },
      { title: "Files in chat", text: role === "admin" ? "People can now drop a file onto a chat box, paste a screenshot, or use the paperclip. It works in the case chat and in the chat with a vendor." : "Drop a file onto a chat box to attach it to your message. You can also paste a screenshot or press the paperclip. It works in the case chat and in the chat with a vendor." },
      { title: "Milestones go in order", text: "On a job, only the next milestone can be ticked, and only the last tick can be undone. Remove a milestone if it doesn't apply." },
      ...(rates === "none" ? [] : RATES_TOUR(rates === "manage")),
    ];
  const admin = role === "admin";
  const steps: TourStep[] = [
    { title: "Two big updates", text: "First the new Vendors section, then what changed in the look of the app. It takes about a minute, and you can replay it any time from the ? button." },
    // ---- Vendors
    {
      target: '[data-tour="vendors"]',
      title: "New: Vendors",
      text: admin
        ? "The team can now ask transporters for prices here. You can see every request, quote and chat, view only."
        : "Ask your transporters for a price, compare what they answer, and pick one. All in one place instead of calls and WhatsApp.",
    },
    {
      title: "1. Add your vendors",
      text: admin
        ? "Leads and Members add each vendor company and send it a join link. Each vendor gets a separate portal and never sees the team's cases."
        : "On the Vendors page press Vendors, then Add vendor. Open the vendor and press Get join link, and send it to your contact. They make their own login for the vendor portal. Several people from one company can join.",
    },
    {
      title: "2. Send a request",
      text: admin
        ? "A request is a form the team builds itself: from, to, cargo, dates, or any field they add. It goes to one or many vendors at once."
        : "Press New request. Build the form the way you need it: tap the suggested fields, add your own, and save it to reuse next time. Pick one or many vendors and send. On a case, the Ask vendors button starts a request linked to that case.",
    },
    {
      title: "3. Vendors reply in their portal",
      text: "Each vendor answers Can do with a price, date and notes, or Can't do with a reason. They only ever see their own request and price, never another vendor's. Tell new vendors to check the portal, since it does not send emails.",
    },
    {
      title: "4. Compare and chat",
      text: admin
        ? "Quotes sit side by side, with the cheapest and the soonest marked. Every vendor has a private chat on each request."
        : "Quotes sit side by side, with the cheapest and the soonest marked. Tap a vendor to chat with them about that request, for example to ask for a better price. Ask AI to compare, or to draft a counter-offer.",
    },
    {
      title: "5. Award the job",
      text:
        role === "lead"
          ? "Press Award on the quote you want. When a Member chooses a vendor, it comes to you first: Approve award or Send back. The winner confirms the job and the others are told politely."
          : role === "member"
            ? "Press Choose on the quote you want and say why. A Lead approves it, then the vendor is told and confirms the job. The others are told politely."
            : "A Lead awards directly. A Member's choice needs a Lead's approval first. The winner confirms the job and the others are told politely.",
    },
    {
      title: "6. Track the job with milestones",
      text: admin
        ? "Once the vendor confirms, the request becomes a Job with milestones (truck assigned, picked up, delivered, proof of delivery). The team and the vendor both tick them."
        : "When you choose a vendor you also set the milestones for the job: tap the suggested ones, add your own, and save the list to reuse. After the vendor confirms, it moves to the Jobs list. The vendor ticks each milestone, and you can too. Anyone can comment on a milestone or report a problem. The job can be closed once Proof of delivery is uploaded, with an optional rating.",
    },
    { title: "Everything about a vendor", text: "Open any vendor to see their people, every request and price they gave, how fast they reply and how often they win. Export to Excel gives you all requests and quotes in one file." },
    // ---- the look
    { title: "Now, the new look", text: "The app got a tidy-up to make it easier to read and tap, most of all on phones." },
    { target: '[data-tour="home"]', title: "Colours that mean something", text: "A number card turns green when work is waiting for a Lead and red when something is late. Otherwise it stays plain." },
    { target: '[data-tour="more"]', title: "Phones: the More button", text: "The bottom bar now has Home, Cases, Add, Vendors and More. Board, Approvals and the rest are under More. Buttons are bigger and case titles are shown in full." },
    { target: '[data-tour="approvals"]', title: "Approvals, polished", text: "Signed, waiting and rejected are colour-coded, and each approval shows a small bar of who has signed." },
  ];
  if (role === "lead") steps.push({ title: "Team moved", text: "Team is now in the menu under your name at the top right, to keep the bar short." });
  if (admin) steps.push({ title: "Change roles", text: "On the Admin page you can now make a Member a Lead, or a Lead a Member, at any time." }, { title: "See a vendor's portal, and a test area", text: "On the Admin page, See their portal shows what any vendor sees. The Test area is a sandbox with a request in every stage, where you can try every screen without touching real work." });
  if (rates !== "none") steps.push(...RATES_TOUR(rates === "manage"));
  steps.push({ title: "Shortcuts and files in chat", text: "Small grey key labels sit on the buttons they work for (/ to search, N for new, ? for the full list). In any chat you can drop a file on the box, paste a screenshot, or press the paperclip." });
  steps.push({ target: '[data-tour="help"]', title: "Help on every page", text: "Press ? on any page for a short guide to that page, and to replay this tour." });
  return steps;
}

export type HelpPage = { title: string; items: [string, string][] };

export function helpFor(path: string, role: R): HelpPage {
  const lead = role !== "member";
  if (path === "/dashboard")
    return {
      title: "Dashboard",
      items: [
        ["Key numbers", "Open cases, what's waiting for approval, what's past due, and how often work is finished on time."],
        ["Waiting for your approval", "Points people marked Done. Approve, or Reopen if it isn't finished."],
        ["Workload by person", "Each bar is one person's open points, coloured by status."],
        ["Blocked", "Points set to Waiting, with what they're waiting on and for how long."],
      ],
    };
  if (/^\/rates\/\d+/.test(path))
    return {
      title: "A rate enquiry",
      items: [
        ["Drop the next reply", "Drop a supplier's email, PDF or Excel on the box. The AI fills the quote; you check it and save. The file stays attached."],
        ["Comparison", "Suppliers across, freight and charges down. The lowest in each row is green. Totals are for the whole shipment, in AED and USD."],
        ["Add a quote", "Type one in. Pick They declined or No reply to keep that on record too."],
        ["Correct", "Changes a quote without losing the old one. Earlier versions are listed at the bottom."],
        ["Award", "Marks the winner, with the reason, PR number and PO value with buffer. Send for approval creates a request in Approvals for a Lead to sign."],
        ["Export comparison", "An Excel sheet laid out like a comparison: charges down, suppliers across, totals and the award."],
      ],
    };
  if (path === "/docs" || /^\/docs\/\d+$/.test(path))
    return {
      title: "Export Docs",
      items: [
        ["One shipment, all its documents", "Each shipment holds its Invoice, Packing List, COO, Health Certificate, Phytosanitary, BL, BOE and anything else, each with its number and its file."],
        ["Find", "Type a document number, customer, invoice number or country. Documents with that number show first and open straight away."],
        ["Costs", "On each document, enter what it cost and which card paid. It appears under Card expenses by itself."],
        ["Charge to customer", "Tick it when the customer pays the cost back (it starts ticked for Ex-Works). Those costs go on Finance's monthly list."],
        ["Document names", "Pick from the list so everyone uses the same name. Choose \"Add a new one\" if it is missing."],
      ],
    };
  if (path === "/docs/cards")
    return {
      title: "Card expenses",
      items: [
        ["One limit", "All the cards share one limit. The top shows what is left, what is used, the warning level and the days to the statement date. Below it: how much was paid with each card."],
        ["Add an expense", "Every time a card is used: amount, date, card, what for. Link it to a shipment if it belongs to one."],
        ["Top-up", "When Finance pays the card, record it. It lowers what is used."],
        ["Bank balance", "Type the available balance from the bank's message. The page shows whether it matches the entries, or how much is not entered yet."],
        ["Running low", "At the warning level, the person who keeps the documents and the Leads get a notification."],
      ],
    };
  if (path === "/docs/reports")
    return {
      title: "Reports",
      items: [
        ["Pick the period", "This month, an earlier month, the statement period (19th to 18th), or your own dates."],
        ["Where the money went", "Totals by what the card was used for and by card."],
        ["For Finance", "Costs marked \"charge to customer\", grouped by customer, with a total each."],
        ["Download or print", "Excel for either list, or Print to sign and hand over."],
      ],
    };
  if (path === "/rates")
    return {
      title: "Rates",
      items: [
        ["Find a rate", "Type From and To. The lowest, the latest and the last agreed rate show at the top, then suppliers compared and every matching quote. If there is nothing on that exact route, you get the closest ones."],
        ["Narrow it", "Service type, mode, supplier, commodity, date, and Valid today only. If there are several container types, pick one to compare like with like."],
        ["Drop a quotation", "Drop a supplier's email, PDF or Excel on the box. The AI reads the route, the supplier and the rates into a form for you to check."],
        ["New enquiry", "One enquiry is one shipment you asked several suppliers about. Each supplier's answer is a quote under it."],
        ["History is kept", "A new rate never replaces an old one. Corrections keep the earlier version."],
        ["Import and export", "Import old rates from Excel with the template. Export any search, or everything."],
        ["Exchange rates", "Set how many AED one USD (or other currency) is worth. Used only to compare; quoted amounts stay as they are."],
      ],
    };
  if (path === "/account") return { title: "My account", items: [["Change my password", "Type your current password, then the new one twice. Your other devices are signed out."], ["Forgot it?", "Ask a Lead for a reset link. The Admin can reset with the setup code from the sign-in page."]] };
  if (path === "/vendors/new")
    return { title: "Ask vendors for a price", items: [["Build the form", "Fill in the suggested fields, remove the ones you don't need, or add your own. Fields with Date in the name get a date picker."], ["Save this form", "Saves the field names so anyone can reuse the form next time. Saving with the same name updates it."], ["Send to", "Pick one or many vendors, or filter by type and press Select all shown. Each vendor only sees their own quote."], ["Reply by", "Vendors see this date and get a reminder mark when it's close."]] };
  if (/^\/vendors\/rfq\/\d+/.test(path))
    return {
      title: "A vendor request",
      items: [
        ["Quotes", "One card per vendor with price, date and notes. Cheapest and Soonest are marked when there are several."],
        ["Chat", "Tap a vendor to open your private chat with them about this request. Yellow notes are for the team only; vendors never see them."],
        [lead ? "Award" : "Choose", lead ? "Awards the job. The vendor is asked to confirm and the others are told another quote was chosen. A Member's choice shows at the top for you to approve or send back." : "Pick the quote you want and say why. A Lead approves it before the vendor is told."],
        ["Edit request", "You can change the details while it's open. Vendors are told, so they can check their price."],
        ["Message all, Remind", "Send one message to every vendor at once, or nudge the ones who haven't replied."],
        ["Ask AI", "Compare the quotes in plain words, or draft a counter-offer to paste into the chat."],
        ["Job progress", "After the award, the milestones show here. They are ticked in order: Mark done shows on the next one only (the vendor can tick too), and only the last tick can be undone. Remove a milestone if it doesn't apply. The speech bubble opens comments, Report a problem, Undo and Remove. Add a milestone at the bottom."],
        ["Close job", "Needs Proof of delivery first. Rating and final cost are optional."],
      ],
    };
  if (/^\/vendors\/v\/\d+/.test(path))
    return { title: "A vendor", items: [["Get join link", "Send this link to your contact. Anyone at the vendor can use it to make their own login. It works for 14 days."], ["Scorecard", "How many requests they got, how many they quoted and won, and how fast they reply."], ["Requests and prices", "Every request sent to them and the price they gave, so you can see what a job cost last time."], ["People", "Everyone from this vendor with a login." + (role === "lead" ? " You can turn a person's access off." : "")]] };
  if (path === "/vendors")
    return {
      title: "Vendors",
      items: [
        ["Requests", "Price requests that are still open: how many vendors replied and the best price so far."],
        ["Jobs", "Requests that were awarded. Shows which milestone each job is at, what's late and any problem the vendor reported."],
        ["Vendors", "Your transporters. Add one, then open it to get their join link and see their history."],
        ["New request", "Ask one or many vendors for a price with a form you build yourself."],
        ["Blue dot", "A blue dot means a vendor replied or wrote in the chat."],
        ["Export", "One Excel file with all requests, quotes and vendors."],
      ],
    };
  if (path === "/approvals/new")
    return { title: "Ask for an approval", items: [["Say what it is", "Give it a title, then write the details or attach the document. You can do both."], ["Pick who signs", "One person or several. It is Signed only when all of them have signed."], ["Needed by", "Add a date if it's urgent. The signers see it."]] };
  if (/^\/approvals\/\d+/.test(path))
    return {
      title: "An approval",
      items: [
        ["Sign", "Draw your signature with a finger or the mouse. Your name, the date and the time are added for you."],
        ["Send back", "Not right yet? Say what needs to change. The request stays open and the person asking can reply or send a corrected version."],
        ["Final reject", "Closes the request for everyone. To try again, a new request has to be filed."],
        ["Corrected version", "The person asking can send a fixed text or document. Everyone signs the new version; earlier signatures stay in the record."],
        ["Record", "Every signature, reply and version, in order. It can't be edited. Print or save it as a PDF from the top."],
      ],
    };
  if (path === "/approvals")
    return {
      title: "Approvals",
      items: [
        ["For me to sign", "Requests waiting for your signature. The red number on the tab counts these."],
        ["I asked for", "Your open requests, and how many people have signed so far."],
        ["New request", "Ask one or more people to sign a document or a request."],
        [lead ? "History" : "My history", lead ? "Every finished request: signed, rejected or cancelled." : "Finished requests you asked for or were asked to sign."],
      ],
    };
  if (path === "/cases/export") return { title: "Export to Excel", items: [["Pick cases", "Tick the cases you want, or Select all shown. Use the filters to narrow the list."], ["Options", "Include the history of updates, and the email text if you need it."], ["Download", "You get one Excel file with a Summary, Cases, Points and Change log tab."]] };
  if (/^\/cases\/\d+\/reply/.test(path)) return { title: "Add a reply", items: [["Paste or upload", "Paste the reply, or drop the file. The whole thread is fine; only what's new is used."], ["Check the changes", "The AI suggests new points, moved deadlines and points that look done. Untick anything you don't want."], ["Save", "Nothing changes on the case until you press Save reply."]] };
  if (/^\/cases\/\d+/.test(path))
    return {
      title: "A case",
      items: [
        ["Email and points", "The email is on the left. Each numbered point is one thing to get done; click a number to see the sentence it came from."],
        ["Status", "Click a point's status to change it. Done and Waiting let you add a note and attach files."],
        ["Updates", "Open a point to post an update or attach a file. " + (lead ? "Leads add remarks and approve finished points." : "A Lead approves points you mark Done.")],
        ["Chat", "Press Chat at the top to talk with the people on this case. They get a pop-up when you write. Press Ask AI to ask about the case or draft a reply email."],
        ["Assign people", "Add teammates to the case" + (lead ? ", hand it to a new owner," : "") + " and give each point to a person."],
        ["Add a reply", "When a new email arrives on this subject, add it here so everything stays together."],
        ...(role === "lead" ? ([["Fix mistakes", "Open a point to Edit wording or Remove point. The small x on a file removes it. Archive hides the whole case from the lists without deleting it; find it again under Cases, Archived."]] as [string, string][]) : []),
      ],
    };
  if (path === "/cases") return { title: "Cases", items: [["One case per email", "Each row is an email being worked on, with its progress and next deadline."], ["Filters and search", "Switch between Open, Past due, Needs review and Closed, or search by ID, sender or reference number."], ["Blue dot", "A blue dot means there are new chat messages on that case."], ...(role === "lead" ? ([["Select", "Press Select to hand several cases to one person."]] as [string, string][]) : []), ["Export", "Export to Excel makes a clean spreadsheet of the cases you choose."]] };
  if (path === "/board") return { title: "Board", items: [["Cards", "Every point is a card, sorted by status."], ["Move a card", "Drag it to another column, or use the ⋯ menu. Moving to Done or Waiting lets you add a note and files."], ["Open", "Click a card to open its case."]] };
  if (path === "/add") return { title: "Add an email", items: [["Three ways", "Paste the email text, upload the file, or drag the email onto the page. Outlook .msg, .eml and PDF all work."], ["The AI reads it", "It finds the sender, deadlines and each thing being asked. This takes about 10 seconds."], ["You check it", "Change anything before saving. Under Working with, pick teammates to share the case."]] };
  if (path === "/team") return { title: "Team", items: [["Invite", "Create an invite link and send it. The person sets their own name, email and password."], ["Reset password", "If someone forgets their password, make a reset link for them."], ["Access", "Turn a member's access off or back on."]] };
  if (path === "/admin") return { title: "Admin", items: [["Health", "Whether the database and AI are working."], ["Use as them", "Opens the app as that person. You can do everything they can, and it is real: others see it and get notified. Each change is noted in Activity."], ["Make Lead / Make Member", "Switch a person between Lead and Member at any time. The team always keeps at least one Lead."], ["See their portal", "Under Vendors: opens the vendor portal exactly as that vendor sees it, view only."], ["Activity", "Sensitive actions with who did them: role changes, reset links, access changes, awards, removals and view-as. Download a backup saves one file with all records."], ["Test area", "A sandbox with test vendors and a test request in every stage. Only you see it, and there you can quote, chat, award and confirm to try every screen. Reset puts it back."], ["Logs", "Every AI read and every sign-in attempt."]] };
  return {
    title: "Home",
    items: lead
      ? [["Ready for your review", "Points marked Done. Approve them, or Reopen with a remark."], ["Coming up", "What's late or due in the next two days."], ["Add email", "Paste, upload or drop an email to create a case."]]
      : [["Your next steps", "Your open points, most urgent first. Change the status or deadline right here."], ["Remarks", "Notes from the Lead on your points."], ["Add email", "Paste, upload or drop an email to create a case."]],
  };
}
