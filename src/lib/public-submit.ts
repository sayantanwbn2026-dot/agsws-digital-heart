/**
 * Public forms go through the `public-submit` edge function. Visitors cannot read
 * the tables behind these forms, so writing to them from the browser fails as soon
 * as it asks for the new row's reference number.
 */
export interface SubmitResult {
  application_ref?: string;
  status?: string;
  seats?: number;
}

export interface SupportApplication {
  type: "medical" | "education" | "csr" | "event_registration" | "volunteer" | "general";
  applicant_name: string;
  email: string;
  phone: string;
  status?: "pending" | "waitlisted";
  form_data?: Record<string, unknown>;
}

const FAILED = "We could not send this just now. Please try again in a moment.";

async function call(body: Record<string, unknown>): Promise<SubmitResult> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase.functions.invoke("public-submit", { body });
  if (error) {
    // The function answers 4xx with a message written for the visitor.
    const response = (error as { context?: Response }).context;
    const reply = response?.status && response.status < 500
      ? await response.json().catch(() => null)
      : null;
    throw new Error(reply?.error || FAILED);
  }
  if (data?.error) throw new Error(data.error);
  return data ?? {};
}

export const submitApplication = (payload: SupportApplication) =>
  call({ kind: "support_application", payload });

export const eventSeatsTaken = async (eventId: string): Promise<number> =>
  Number((await call({ kind: "event_seats_taken", event_id: eventId })).seats) || 0;

export async function subscribeNewsletter(payload: { email: string; name?: string | null; source: string }) {
  try {
    await call({ kind: "newsletter", payload });
  } catch (err) {
    if ((err as Error).message !== "Unknown kind") throw err;
    // An older `public-submit` without newsletter support is still deployed.
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase.from("newsletter_subscriptions" as never).insert(payload as never);
    // 23505 = already subscribed, which is what the visitor asked for.
    if (error && error.code !== "23505") throw new Error(FAILED);
  }
}
