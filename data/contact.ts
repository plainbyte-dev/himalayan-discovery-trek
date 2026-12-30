import { tripadvisorHref, type ContactItem } from "@/data/site";
import { telHref, whatsappHref } from "@/lib/format";
import type { Company } from "@/lib/trips";

/** Footer contact list from Company info; empty fields (e.g. email) are skipped. */
export function contactDetails(company: Company): ContactItem[] {
  const items: ContactItem[] = [];
  if (company.phone) items.push({ label: company.phone, href: telHref(company.phone) });
  if (company.whatsapp) items.push({ label: `WhatsApp ${company.whatsapp}`, href: whatsappHref(company.whatsapp) });
  if (company.email) items.push({ label: company.email, href: `mailto:${company.email}` });
  items.push({ label: company.location, href: `https://maps.google.com/?q=${encodeURIComponent(company.location)}` });
  return items;
}

/** Tripadvisor fallback rating (shown when the live API isn't available). */
export function tripadvisorFallback(company: Company) {
  return { ...company.tripadvisor, href: tripadvisorHref };
}
