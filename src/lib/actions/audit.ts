"use server";

import type { SupabaseClient } from "@supabase/supabase-js";

export async function logAudit(
  supabase: SupabaseClient,
  actorId: string,
  actorName: string,
  action: string,
  details: string
) {
  await supabase.from("audit_log").insert({
    actor_id: actorId,
    actor_name: actorName,
    action,
    details,
  });
}
