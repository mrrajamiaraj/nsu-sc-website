import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NotFoundBody } from "@/components/layout/NotFoundBody";
import { getSiteContent } from "@/lib/data/site-content";
import { getRegistrationSettings } from "@/lib/data/registration";
import { clubRegistration } from "@/lib/registration";
import { DEFAULT_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// Any address the site doesn't know: the normal header and footer, one line, three ways back.
export default async function NotFound() {
  const [logoUrl, contactEmail, registration] = await Promise.all([getSiteContent("site_logo"), getSiteContent("contact_email"), getRegistrationSettings()]);

  return (
    <div className="site-type min-h-screen bg-page [font-family:var(--font-home),system-ui,sans-serif]">
      <Navbar logoUrl={logoUrl} joinUrl={clubRegistration(registration).formUrl} />
      <NotFoundBody />
      <Footer logoUrl={logoUrl} email={contactEmail ?? DEFAULT_CONTACT_EMAIL} />
    </div>
  );
}
