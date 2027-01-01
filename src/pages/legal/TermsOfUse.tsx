import LegalLayout from "./LegalLayout";
import { useGoldenAgeEnabled } from "@/hooks/useFeatureFlags";

const TermsOfUse = () => {
  const goldenAge = useGoldenAgeEnabled();
  // Sections after the optional one renumber to match.
  const n = goldenAge ? 5 : 4;
  return (
  <LegalLayout
    title="Terms of Use"
    subtitle="The terms governing your use of the AGSWS website and services."
    updated="April 2026"
  >
    <h2>1. Acceptance</h2>
    <p>
      By accessing this website or making a donation, you agree to these Terms. If you do not agree,
      please do not use the site.
    </p>

    <h2>2. Use of the Site</h2>
    <ul>
      <li>You will provide accurate information when donating, applying, or subscribing</li>
      <li>You will not attempt to disrupt, hack, or misuse the site</li>
      <li>You are responsible for maintaining the confidentiality of any account credentials</li>
    </ul>

    <h2>3. Donations</h2>
    <p>
      Donations are voluntary and non-refundable except in cases of duplicate or erroneous transactions
      (see Refund Policy). Official donation receipts are issued for all completed contributions.
    </p>

    {goldenAge && <>
    <h2>4. GoldenAge Care</h2>
    <p>
      GoldenAge Care registration provides community-level wellness check-ins and emergency liaison
      for elderly parents in Kolkata. AGSWS is not a substitute for professional medical, nursing, or
      emergency services. Always call local emergency numbers in life-threatening situations.
    </p>
    </>}

    <h2>{n}. Content & Intellectual Property</h2>
    <p>
      All content, logos, photographs, and stories on this site are owned by AGSWS or used with
      permission. You may share links and excerpts with attribution but may not reproduce content
      commercially without written consent.
    </p>

    <h2>{n + 1}. Limitation of Liability</h2>
    <p>
      AGSWS provides this site "as is". We are not liable for indirect, incidental, or consequential
      damages arising from use of the site or services.
    </p>

    <h2>{n + 2}. Governing Law</h2>
    <p>
      These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive
      jurisdiction of the courts of Kolkata, West Bengal.
    </p>

    <h2>{n + 3}. Changes</h2>
    <p>
      We may update these Terms from time to time. Continued use after changes constitutes acceptance.
    </p>
  </LegalLayout>
  );
};

export default TermsOfUse;
