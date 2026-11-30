"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireUser } from "@/lib/auth";
import { q, tx } from "@/lib/db";
import { pushSweep } from "@/lib/push";

type Result = { ok: true; asked: number } | { ok: false; error: string };
const TEXT = "Please post an update on this point: where it stands, and what is holding it up.";

/**
 * A Lead asks for an update on one or more points. Each gets a remark from the Lead (so it shows on the case and on the
 * person's Home), and the person is notified. Asking again on the same point within a day does nothing.
 */
export async function askForUpdate(pointIds: string[]): Promise<Result> {
  const me = await requireUser();
  if (me.role !== "lead") return { ok: false, error: "Only a Lead can ask for an update this way." };
  const ids = [...new Set((Array.isArray(pointIds) ? pointIds : []).map(String).filter((x) => /^\d{1,12}$/.test(x)))].slice(0, 40);
  if (!ids.length) return { ok: false, error: "Nothing to ask about." };
  const rows = await q<{ id: string; case_id: string }>(
    `select p.id::text as id, p.case_id::text as case_id from points p join cases c on c.id = p.case_id
      where p.id = any($1::bigint[]) and c.archived_at is null and p.status not in ('done', 'approved')
        and not exists (select 1 from lead_nudges n where n.point_id = p.id and n.created_at > now() - interval '20 hours')`,
    [ids],
  );
  if (!rows.length) return { ok: false, error: "Already asked today. Give them a little time to answer." };
  await tx(async (c) => {
    for (const r of rows) {
      await c.query("insert into point_events (point_id, user_id, kind, text) values ($1, $2, 'remark', $3)", [r.id, me.id, TEXT]);
      await c.query("insert into lead_nudges (point_id, user_id) values ($1, $2)", [r.id, me.id]);
      await c.query("update cases set updated_at = now() where id = $1", [r.case_id]);
    }
  });
  after(() => pushSweep(true));
  revalidatePath("/", "layout");
  return { ok: true, asked: rows.length };
}
