// Fetches public pages from a running site and reports email addresses and phone numbers in
// the HTML (including the React payload). Club addresses are allowed; anything else fails.
//   node security/pii-scan.mjs [baseUrl]      (default http://localhost:3000)
const BASE = process.argv[2] ?? "http://localhost:3000";
const ROUTES = ["/", "/members", "/alumni", "/teams", "/teams/football-men", "/teams/cricket-men", "/teams/volleyball-women", "/contact", "/about", "/events", "/achievements", "/blog"];
// Addresses the club publishes on purpose.
const ALLOWED_EMAIL = /^(sports@northsouth\.edu|nsusc\.official@gmail\.com)$/i;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Bangladeshi mobile numbers in their usual spellings: +8801XXXXXXXXX, 01XXXXXXXXX, 01XXX-XXXXXX.
const PHONE = /(?:\+?880[\s-]?)?\b01[3-9]\d{2}[\s-]?\d{6}\b/g;
let bad = 0;
for (const route of ROUTES) {
  const html = await (await fetch(BASE + route)).text();
  const emails = [...new Set((html.match(EMAIL) ?? []).filter((e) => !ALLOWED_EMAIL.test(e) && !/\.(png|jpe?g|webp|svg|js|css)$/i.test(e) && !/@(2x|3x)/.test(e)))];
  const phones = [...new Set(html.match(PHONE) ?? [])];
  if (emails.length || phones.length) bad++;
  console.log(`${route.padEnd(26)} emails: ${emails.length}  phones: ${phones.length}`);
}
console.log(bad ? `FAIL: ${bad} page(s) carry personal contact details` : "PASS: no personal emails or phone numbers in public pages");
process.exitCode = bad ? 1 : 0;
