/**
 * Transactional email through Resend's HTTP API (no SDK). Needs RESEND_API_KEY and EMAIL_FROM
 * (an address on a domain verified in Resend, e.g. "NSU SC Admin <admin@nsusc.org>") on the
 * server. Without them nothing is sent and the caller is told, so the screens can say so.
 */
export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export interface Mail {
  to: string | string[];
  subject: string;
  /** Plain-text body; paragraphs separated by blank lines. Links are written out in full. */
  text: string;
  replyTo?: string;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A simple HTML version of the text: paragraphs, and https links made clickable. */
function html(text: string): string {
  const paras = text
    .trim()
    .split(/\n{2,}/)
    .map((p) => escape(p).replace(/\n/g, "<br>").replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0b7d79">$1</a>'));
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.55;color:#10201e;max-width:560px">${paras.map((p) => `<p style="margin:0 0 14px">${p}</p>`).join("")}<p style="margin:24px 0 0;font-size:12px;color:#5b6b69">NSU Games &amp; Sports Club · Admin</p></div>`;
}

/** Sends one email. Returns true when Resend accepted it. Never throws. */
export async function sendMail(mail: Mail): Promise<boolean> {
  if (!emailConfigured()) {
    console.warn(`[email] not sent ("${mail.subject}"): RESEND_API_KEY / EMAIL_FROM are not set.`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: Array.isArray(mail.to) ? mail.to : [mail.to],
        subject: mail.subject,
        text: mail.text,
        html: html(mail.text),
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[email] Resend refused "${mail.subject}": ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.ok;
  } catch (e) {
    console.error(`[email] "${mail.subject}" failed:`, e instanceof Error ? e.message : e);
    return false;
  }
}
