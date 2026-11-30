"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Children, useState, useTransition } from "react";
import { askForUpdate } from "@/app/actions/desk";
import { bulkSetOwner } from "@/app/actions/manage";
import { Dialog } from "@/components/Approvals";
import { Avatar, Icon } from "@/components/Icon";
import { DueControl, toast, useViewOnly } from "@/components/work";
import type { DeskPoint, PersonRow } from "@/lib/desk";
import { caseRef, type Status } from "@/lib/status";

const LIGHT: Record<PersonRow["light"], string> = { red: "Needs help", amber: "Keep an eye", green: "On track", idle: "Nothing assigned" };

/** Shows the first few rows and a button for the rest, so a long queue doesn't push everything else off the screen. */
export function Fold({ first = 6, what, children }: { first?: number; what: string; children: React.ReactNode }) {
  const [all, setAll] = useState(false);
  const items = Children.toArray(children);
  return (
    <>
      {all ? items : items.slice(0, first)}
      {items.length > first && (
        <button type="button" className="row nolead more-row desk-more" onClick={() => setAll((v) => !v)}>
          <span className="row-t">{all ? "Show fewer" : `Show all ${items.length} ${what}`}</span>
        </button>
      )}
    </>
  );
}

function AskButton({ ids, label, done }: { ids: string[]; label: string; done?: string }) {
  const router = useRouter();
  const [busy, go] = useTransition();
  if (useViewOnly()) return null;
  return (
    <button
      type="button"
      className="btn btn-sm"
      disabled={busy || !ids.length}
      title="Adds a remark from you on the point and sends them a notification"
      onClick={() =>
        go(async () => {
          const r = await askForUpdate(ids);
          if (!r.ok) return void toast(r.error);
          toast(done ?? (r.asked === 1 ? "Asked. They get a notification, and your request shows on the point." : `Asked on ${r.asked} points. They get a notification.`));
          router.refresh();
        })
      }
    >
      <Icon name="bell" size={13} />
      {busy ? "Asking…" : label}
    </button>
  );
}

function StuckRow({ p, today }: { p: DeskPoint; today: string }) {
  return (
    <div className="desk-stuck">
      <div className="desk-stuck-m">
        <Link href={`/cases/${p.case_id}#pt-${p.id}`}>{p.text}</Link>
        <span className="sub">
          <span className="cid">{caseRef(p.case_id)}</span>
          <span className="trunc">{p.subject}</span>
          {p.lateDays > 0 && <span className="desk-late">{p.lateDays} day{p.lateDays === 1 ? "" : "s"} late</span>}
          {p.staleDays !== null && p.staleDays >= 5 && <span className="desk-quiet">no movement for {p.staleDays} days</span>}
          {p.status === "wait" && <span className="desk-quiet">waiting on someone else</span>}
          {p.nudged && <span className="desk-asked">{p.nudged.by.split(" ")[0]} asked for an update {p.nudged.days === 0 ? "today" : p.nudged.days === 1 ? "yesterday" : `${p.nudged.days} days ago`}</span>}
        </span>
      </div>
      <div className="row-act">
        <DueControl due={p.due} status={p.status as Status} today={today} pointId={p.id} />
        {!(p.nudged && p.nudged.days === 0) && <AskButton ids={[p.id]} label="Ask for an update" />}
      </div>
    </div>
  );
}

function ReassignDialog({ person, others, onClose }: { person: PersonRow; others: PersonRow[]; onClose: () => void }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const targets = [...others].sort((a, b) => a.open - b.open);
  const [to, setTo] = useState("");
  const [busy, go] = useTransition();
  const tick = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const target = targets.find((t) => t.id === to);
  const moving = person.cases.filter((c) => picked.has(c.id)).reduce((n, c) => n + c.open, 0);
  return (
    <Dialog title={`Move work from ${person.name}`} onClose={onClose}>
      <p className="hint">Pick the cases to hand over and who takes them. The new owner is told, and the case notes who moved it.</p>
      <div className="desk-pick">
        {person.cases.map((c) => (
          <label key={c.id} className="ap-check">
            <input type="checkbox" checked={picked.has(c.id)} onChange={() => tick(c.id)} />
            <span>
              <b>{caseRef(c.id)}</b> {c.subject} <span className="muted">· {c.open} open point{c.open === 1 ? "" : "s"}</span>
            </span>
          </label>
        ))}
        {!person.cases.length && <p className="empty">They own no open cases. Their points are on other people&apos;s cases: reassign those on the case itself.</p>}
      </div>
      <div className="field">
        <label htmlFor="desk-to">Hand over to (least busy first)</label>
        <select id="desk-to" className="inp" value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">Choose a person…</option>
          {targets.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} · {t.open} open point{t.open === 1 ? "" : "s"}
              {t.late ? `, ${t.late} late` : ""}
            </option>
          ))}
        </select>
      </div>
      {target && picked.size > 0 && (
        <p className="hint">
          After this: {person.name.split(" ")[0]} has {Math.max(0, person.open - moving)} open point{person.open - moving === 1 ? "" : "s"}, {target.name.split(" ")[0]} has {target.open + moving}.
        </p>
      )}
      <div className="form-f">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy || !to || !picked.size}
          onClick={() =>
            go(async () => {
              const r = await bulkSetOwner([...picked], to);
              if (!r.ok) return void toast(r.error);
              toast(`${r.moved} case${r.moved === 1 ? "" : "s"} handed to ${target?.name ?? "them"}.`);
              onClose();
              router.refresh();
            })
          }
        >
          {busy ? "Moving…" : `Hand over ${picked.size || ""} case${picked.size === 1 ? "" : "s"}`}
        </button>
      </div>
    </Dialog>
  );
}

/** One row per person, worst first. Press a row to see what is stuck and act on it. */
export function DeskPeople({ rows, today, median }: { rows: PersonRow[]; today: string; median: number }) {
  const viewOnly = useViewOnly();
  const active = rows.filter((r) => r.light !== "idle");
  const idle = rows.filter((r) => r.light === "idle");
  const [open, setOpen] = useState<string | null>(active.find((r) => r.light === "red")?.id ?? null);
  const [move, setMove] = useState<PersonRow | null>(null);
  const [showIdle, setShowIdle] = useState(false);
  const row = (r: PersonRow) => {
    const isOpen = open === r.id;
    const askable = r.stuck.filter((p) => !(p.nudged && p.nudged.days === 0)).map((p) => p.id);
    return (
      <div key={r.id} className={`desk-person ${r.light}${isOpen ? " open" : ""}`}>
        <button type="button" className="desk-person-h" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)}>
          <span className={`desk-light ${r.light}`} title={LIGHT[r.light]} />
          <Avatar name={r.name} lead={r.lead} />
          <span className="desk-person-m">
            <b>{r.name}</b>
            <span>{r.reason}</span>
          </span>
          <span className="desk-nums">
            <span title="Open points">
              <b>{r.open}</b> open
            </span>
            <span className={r.late ? "bad" : ""} title="Past due">
              <b>{r.late}</b> late
            </span>
            <span title="Finished, waiting for a Lead to approve">
              <b>{r.review}</b> to approve
            </span>
          </span>
          <span className="desk-tag">{LIGHT[r.light]}</span>
          <Icon name="chevD" size={15} />
        </button>
        {isOpen && (
          <div className="desk-person-b">
            {r.stuck.length ? r.stuck.map((p) => <StuckRow key={p.id} p={p} today={today} />) : <p className="empty">Nothing is late or stuck. {r.open ? `${r.open} open point${r.open === 1 ? "" : "s"}, all moving.` : ""}</p>}
            <div className="desk-person-f">
              {r.open >= 8 && r.open > median && <span className="small muted">{r.name.split(" ")[0]} has {r.open} open points; most people have about {median}.</span>}
              <span className="sp" />
              <Link className="btn btn-sm btn-ghost" href={`/cases?q=${encodeURIComponent(r.name)}`}>
                All their cases
              </Link>
              {!viewOnly && r.cases.length > 0 && (
                <button type="button" className="btn btn-sm" onClick={() => setMove(r)}>
                  Move work to someone else
                </button>
              )}
              {askable.length > 1 && <AskButton ids={askable} label={`Ask for an update on all ${askable.length}`} />}
            </div>
          </div>
        )}
      </div>
    );
  };
  return (
    <>
      <div className="desk-people">{active.map(row)}</div>
      {idle.length > 0 && (
        <button type="button" className="row nolead more-row desk-more" onClick={() => setShowIdle((v) => !v)}>
          <span className="row-t">
            {showIdle ? "Hide" : "Show"} {idle.length} {idle.length === 1 ? "person" : "people"} with nothing assigned{showIdle ? "" : `: ${idle.map((r) => r.name.split(" ")[0]).join(", ")}`}
          </span>
        </button>
      )}
      {showIdle && <div className="desk-people">{idle.map(row)}</div>}
      {move && <ReassignDialog person={move} others={rows.filter((r) => r.id !== move.id)} onClose={() => setMove(null)} />}
    </>
  );
}
