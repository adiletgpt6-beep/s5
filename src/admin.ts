import { INVITATION_ADMIN_ENDPOINT, INVITATION_SITE_ID } from "./config/invitation-site";

// Протокол общей админки — тот же, что у S4 (sakinah-invitation/1).
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export type Reply = { attend: "yes" | "no"; people: number; note?: string };
export type Personal = { name: string; reply: Reply | null };

const id: string = INVITATION_SITE_ID.trim();
export const demo = !/^[a-z0-9][a-z0-9-]*$/i.test(id);
const url = `${INVITATION_ADMIN_ENDPOINT}?site=${encodeURIComponent(id)}`;
const params = () => new URLSearchParams(location.search);
const invitation = () => {
  const v = params().get("invitation");
  return v && uuid.test(v) ? v : null;
};
const broken = () => params().has("invitation") && !invitation();
let visit = "";
const visitId = () => (visit ||= crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
const post = (body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), referrerPolicy: "no-referrer" });

export function track(event: "view" | "open") {
  if (demo || broken()) return;
  void post({ event, visitId: visitId(), invitation: invitation() }).catch(() => {});
}
export async function settings(): Promise<{ languages?: unknown; invitationText?: Record<string, unknown> } | null> {
  if (demo) return null;
  const r = await fetch(url, { referrerPolicy: "no-referrer" });
  return r.ok ? r.json() : null;
}
export async function personal(): Promise<Personal | null> {
  if (demo || !params().has("invitation")) return null;
  const v = invitation();
  if (!v) throw new Error("bad invitation id");
  const r = await fetch(`${url}&invitation=${encodeURIComponent(v)}`, { cache: "no-store", referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error("invitation " + r.status);
  return r.json();
}
export async function send(r: Reply, name: string, edit: boolean): Promise<Reply> {
  if (demo) return r;
  if (broken()) throw new Error("bad invitation id");
  const inv = invitation();
  const res = await post({
    event: "reply", invitation: inv, attend: r.attend, people: r.attend === "yes" ? r.people : null, note: r.note ?? "",
    ...(inv ? { edit } : { visitId: visitId(), name }),
  });
  if (res.status === 409 && inv && !edit) {
    const saved = await personal();
    if (saved?.reply) return saved.reply;
  }
  if (res.status !== 204) throw new Error("reply " + res.status);
  return r;
}
