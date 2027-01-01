import { useCMSData } from "./useCMSData";
import { realValue, sample } from "@/lib/sample-content";

interface SiteSettings {
  contact_phone?: string;
  contact_email?: string;
  contact_address?: string;
}

/** Call link for a phone number written any way ("+91 98300 12345"). */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/**
 * The organisation's contact details from Admin → Site Settings. Each one is ""
 * until a real value is saved, and callers leave it out.
 */
export function useSiteContact() {
  const { data } = useCMSData<SiteSettings>("cms_site_settings", {});
  return {
    phone: realValue(data.contact_phone) || sample("+91 98765 43210", ""),
    email: realValue(data.contact_email) || "contact@agsws.org",
    address: realValue(data.contact_address) || sample("123 Park Street, Kolkata, WB 700016", ""),
  };
}
