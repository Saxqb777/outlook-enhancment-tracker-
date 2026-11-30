// The Lead desk: one page that answers "what needs me, who needs help, what is on fire".
// Everything here is worked out from the same records the rest of the site uses; nothing is stored twice.
import type { User } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { closedStatus } from "@/lib/status";
import { diffDays } from "@/lib/time";
import type { BoardPoint } from "@/lib/work";

export type Light = "red" | "amber" | "green" | "idle";
export type DeskPoint = { id: string; case_id: string; text: string; subject: string; status: string; due: string | null; lateDays: number; staleDays: number | null; nudged: { by: string; days: number } | null };
export type PersonRow = {
  id: string; name: string; lead: boolean; light: Light; reason: string; open: number; late: number; waiting: number; review: number; silentDays: number | null; cases: { id: string; subject: string; open: number }[];
  stuck: DeskPoint[];
};
export type FireCase = { id: string; subject: string; owner: string; score: number; reasons: string[]; late: number; onIt: string | null };
export type QueueItem = { id: string; case_id: string; text: string; subject: string; owner_name: string; owner_lead: boolean; waitingDays: number; last_update: string | null; onIt: string | null };
export type Since = { from: Date; done: number; updates: number; newCases: number; wentLate: number; approvedByOthers: number; lines: { id: string; who: string | null; what: string; case_id: string; point_id: string; text: string }[] };

const days = (d: Date | null, now: number) => (d ? Math.max(0, Math.floor((now - new Date(d).getTime()) / 864e5)) : null);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** How long someone can be silent with late work before they turn red. */
export const SILENT_DAYS = 5;

export async function deskData(me: User, points: BoardPoint[], today: string) {
  const now = Date.now();
  const [people, activity, nudges, views, signs, awards, seen] = await Promise.all([
    q<{ id: string; name: string; lead: boolean }>("select id::text as id, name, role = 'lead' as lead from users where status = 'active' and role <> 'admin' order by lower(name)"),
    q<{ id: string; at: Date | null }>(
      `select u.id::text as id, greatest((select max(e.created_at) from point_events e where e.user_id = u.id), (select max(m.created_at) from case_messages m where m.user_id = u.id and m.kind = 'text')) as at
         from users u where u.status = 'active' and u.role <> 'admin'`,
    ),
    q<{ point_id: string; by: string | null; at: Date }>(
      `select distinct on (n.point_id) n.point_id::text as point_id, u.name as by, n.created_at as at from lead_nudges n left join users u on u.id = n.user_id
        where n.created_at > now() - interval '14 days' order by n.point_id, n.created_at desc`,
    ),
    q<{ case_id: string; name: string }>(
      `select distinct on (v.case_id) v.case_id::text as case_id, u.name from case_views v join users u on u.id = v.user_id
        where v.seen_at > now() - interval '30 minutes' and v.user_id <> $1 and u.role = 'lead' order by v.case_id, v.seen_at desc`,
      [me.id],
    ),
    q<{ id: string; title: string; who: string | null; at: Date }>(
      `select a.id::text as id, a.title, u.name as who, a.created_at as at from approval_signers s join approvals a on a.id = s.approval_id left join users u on u.id = a.requester_id
        where s.user_id = $1 and s.state = 'pending' and a.status = 'open' order by a.created_at limit 20`,
      [me.id],
    ),
    me.role === "lead" ? q<{ id: string; title: string }>("select id::text as id, title from rfqs where status = 'pending_award' and not test order by updated_at limit 20") : Promise.resolve([]),
    one<{ desk_seen_at: Date | null; desk_prev_at: Date | null }>("select desk_seen_at, desk_prev_at from users where id = $1", [me.id]),
  ]);
  const lastAt = new Map(activity.map((a) => [a.id, a.at]));
  const nudged = new Map(nudges.map((n) => [n.point_id, { by: n.by ?? "A Lead", days: days(n.at, now) ?? 0 }]));
  const onIt = new Map(views.map((v) => [v.case_id, v.name]));
  const late = (p: BoardPoint) => !closedStatus(p.status) && !!p.due && diffDays(p.due, today) < 0;
  const open = (p: BoardPoint) => !closedStatus(p.status);
  // Whoever is doing the point: the person it is assigned to, otherwise the case owner.
  const doer = (p: BoardPoint) => p.assignee_id ?? p.owner_id;
  const toDesk = (p: BoardPoint): DeskPoint => ({ id: p.id, case_id: p.case_id, text: p.text, subject: p.subject, status: p.status, due: p.due, lateDays: late(p) ? -diffDays(p.due!, today) : 0, staleDays: days(p.last_at, now), nudged: nudged.get(p.id) ?? null });

  // ---- 1. What needs me: finished work waiting for a Lead, oldest first.
  const queue: QueueItem[] = points
    .filter((p) => p.status === "done")
    .map((p) => ({ id: p.id, case_id: p.case_id, text: p.text, subject: p.subject, owner_name: p.assignee_name ?? p.owner_name, owner_lead: p.owner_lead, waitingDays: days(p.last_at, now) ?? 0, last_update: p.last_update, onIt: onIt.get(p.case_id) ?? null }))
    .sort((a, b) => b.waitingDays - a.waitingDays);

  // ---- 2. Who needs help: one row per person, worst first.
  const openCounts = people.map((u) => points.filter((p) => open(p) && doer(p) === u.id).length).filter((n) => n > 0).sort((a, b) => a - b);
  const median = openCounts.length ? openCounts[Math.floor(openCounts.length / 2)] : 0;
  const rows: PersonRow[] = people.map((u) => {
    const mine = points.filter((p) => doer(p) === u.id);
    const o = mine.filter(open);
    const l = o.filter(late);
    const silent = days(lastAt.get(u.id) ?? null, now);
    const waiting = o.filter((p) => p.status === "wait").length;
    const review = mine.filter((p) => p.status === "done").length;
    const oldest = l.length ? Math.max(...l.map((p) => -diffDays(p.due!, today))) : 0;
    const heavy = o.length >= 8 && o.length >= median * 1.6;
    let light: Light = "green";
    const why: string[] = [];
    if (!o.length && !review) light = "idle";
    else if (l.length && (silent === null || silent >= SILENT_DAYS)) light = "red";
    else if (l.length >= 5 || oldest >= 14) light = "red";
    else if (l.length || heavy) light = "amber";
    if (l.length) why.push(`${l.length} past due${oldest > 1 ? `, oldest ${oldest} days late` : ""}`);
    if (o.length && (silent === null || silent >= SILENT_DAYS)) why.push(silent === null ? "has never posted an update" : `no update for ${silent} days`);
    if (heavy) why.push(`${o.length} open points, a lot more than most`);
    if (waiting) why.push(`${waiting} waiting on someone else`);
    if (!why.length) why.push(light === "idle" ? "nothing assigned right now" : `${plural(o.length, "open point")}, on time`);
    const caseMap = new Map<string, { id: string; subject: string; open: number }>();
    for (const p of points.filter((x) => x.owner_id === u.id && open(x))) caseMap.set(p.case_id, { id: p.case_id, subject: p.subject, open: (caseMap.get(p.case_id)?.open ?? 0) + 1 });
    // What to look at for this person: late first (most late on top), then anything that hasn't moved in a week.
    const stuck = o
      .filter((p) => late(p) || (days(p.last_at, now) ?? 99) >= 7)
      .sort((a, b) => (late(b) ? -diffDays(b.due!, today) : 0) - (late(a) ? -diffDays(a.due!, today) : 0) || (days(b.last_at, now) ?? 0) - (days(a.last_at, now) ?? 0))
      .slice(0, 12)
      .map(toDesk);
    return { id: u.id, name: u.name, lead: u.lead, light, reason: why.join(" · "), open: o.length, late: l.length, waiting, review, silentDays: silent, cases: [...caseMap.values()], stuck };
  });
  const rank: Record<Light, number> = { red: 0, amber: 1, green: 2, idle: 3 };
  rows.sort((a, b) => rank[a.light] - rank[b.light] || b.late - a.late || b.open - a.open || a.name.localeCompare(b.name));

  // ---- 3. What is on fire: cases ranked by how late, how important and how quiet they are.
  const byCase = new Map<string, BoardPoint[]>();
  for (const p of points) byCase.set(p.case_id, [...(byCase.get(p.case_id) ?? []), p]);
  const fire: FireCase[] = [];
  for (const [id, ps] of byCase) {
    const o = ps.filter(open);
    if (!o.length) continue;
    const l = o.filter(late);
    const worst = l.length ? Math.max(...l.map((p) => -diffDays(p.due!, today))) : 0;
    const quiet = Math.min(...o.map((p) => days(p.last_at, now) ?? days(p.case_added, now) ?? 0));
    const pr = ps[0].priority;
    let score = Math.min(worst, 30) * 2 + l.length * 4 + Math.min(quiet, 30) + (pr === "high" ? 15 : pr === "low" ? -8 : 0) + (ps[0].unread ? 5 : 0);
    if (!l.length && quiet < 7 && pr !== "high") score = 0;
    const reasons: string[] = [];
    if (worst) reasons.push(`${plural(worst, "day")} late${l.length > 1 ? ` (${l.length} points)` : ""}`);
    if (pr === "high") reasons.push("high priority");
    if (quiet >= 5) reasons.push(`no movement for ${quiet} days`);
    if (ps[0].unread) reasons.push(`${plural(ps[0].unread, "unread message")}`);
    if (score > 0 && reasons.length) fire.push({ id, subject: ps[0].subject, owner: ps[0].owner_name, score, reasons, late: l.length, onIt: onIt.get(id) ?? null });
  }
  fire.sort((a, b) => b.score - a.score);

  // ---- Since you last looked.
  const from = seen?.desk_prev_at ?? seen?.desk_seen_at ?? null;
  let since: Since | null = null;
  if (from) {
    const [c, lines] = await Promise.all([
      one<{ done: number; updates: number; new_cases: number; approved: number }>(
        `select (select count(*)::int from point_events e join points p on p.id = e.point_id join cases c on c.id = p.case_id where e.created_at > $1 and e.kind = 'status' and e.status = 'done' and c.archived_at is null) as done,
                (select count(*)::int from point_events e join points p on p.id = e.point_id join cases c on c.id = p.case_id where e.created_at > $1 and e.kind in ('update', 'reply') and e.user_id is distinct from $2 and c.archived_at is null) as updates,
                (select count(*)::int from cases c where c.created_at > $1 and c.archived_at is null) as new_cases,
                (select count(*)::int from point_events e where e.created_at > $1 and e.kind = 'status' and e.status = 'approved' and e.user_id is distinct from $2) as approved`,
        [from, me.id],
      ),
      q<{ id: string; who: string | null; kind: string; status: string | null; case_id: string; point_id: string; text: string }>(
        `select e.id::text as id, u.name as who, e.kind, e.status, c.id::text as case_id, p.id::text as point_id, p.text
           from point_events e join points p on p.id = e.point_id join cases c on c.id = p.case_id left join users u on u.id = e.user_id
          where e.created_at > $1 and e.user_id is distinct from $2 and e.kind in ('status', 'update', 'reply', 'reopen') and c.archived_at is null order by e.created_at desc limit 8`,
        [from, me.id],
      ),
    ]);
    const fromDay = new Date(from).toISOString().slice(0, 10);
    since = {
      from: new Date(from), done: c?.done ?? 0, updates: c?.updates ?? 0, newCases: c?.new_cases ?? 0, approvedByOthers: c?.approved ?? 0,
      wentLate: points.filter((p) => late(p) && p.due! >= fromDay).length,
      lines: lines.map((e) => ({ id: e.id, who: e.who, case_id: e.case_id, point_id: e.point_id, text: e.text, what: e.kind === "status" ? (e.status === "done" ? "marked done" : e.status === "approved" ? "approved" : `moved to ${e.status === "progress" ? "in progress" : e.status === "wait" ? "waiting" : "to do"}`) : e.kind === "reopen" ? "reopened" : e.kind === "reply" ? "got a reply on" : "posted an update on" })),
    };
  }

  // ---- The morning brief: the same facts, as sentences, most pressing first.
  const brief: string[] = [];
  const old = queue.filter((x) => x.waitingDays >= 3).length;
  if (queue.length) brief.push(`${plural(queue.length, "point")} ${queue.length === 1 ? "is" : "are"} waiting for approval${old ? `, ${old} for 3 days or more` : ""}.`);
  const allLate = points.filter(late);
  const worstP = [...rows].filter((r) => r.late).sort((a, b) => b.late - a.late)[0];
  if (allLate.length) brief.push(`${plural(allLate.length, "point")} ${allLate.length === 1 ? "is" : "are"} past due${worstP ? `; ${worstP.name.split(" ")[0]} has the most (${worstP.late})` : ""}.`);
  const quietOnes = rows.filter((r) => r.late && (r.silentDays === null || r.silentDays >= SILENT_DAYS)).map((r) => r.name.split(" ")[0]);
  if (quietOnes.length) brief.push(`${quietOnes.length === 1 ? quietOnes[0] : `${quietOnes.slice(0, -1).join(", ")} and ${quietOnes[quietOnes.length - 1]}`} ${quietOnes.length === 1 ? "has" : "have"} late work and no update for ${SILENT_DAYS} days or more.`);
  if (signs.length) brief.push(`${plural(signs.length, "approval")} ${signs.length === 1 ? "needs" : "need"} your signature.`);
  if (awards.length) brief.push(`${plural(awards.length, "vendor award")} ${awards.length === 1 ? "is" : "are"} waiting for a Lead.`);
  if (since?.wentLate) brief.push(`${plural(since.wentLate, "point")} went past due since you last looked.`);
  if (!brief.length) brief.push("Nothing is waiting for you and nothing is late. The team is on time.");

  return { queue, rows, fire: fire.slice(0, 10), signs, awards, since, brief, median };
}

/** Remembers this visit, so the next one can show what changed. A new visit starts after half an hour away. */
export async function markDeskSeen(userId: string): Promise<void> {
  await q("update users set desk_prev_at = desk_seen_at, desk_seen_at = now() where id = $1 and (desk_seen_at is null or desk_seen_at < now() - interval '30 minutes')", [userId]).catch(() => {});
}
