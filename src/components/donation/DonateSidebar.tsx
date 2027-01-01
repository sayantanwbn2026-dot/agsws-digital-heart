import { CheckCircle, Shield } from "lucide-react";
import CampaignThermometer from "@/components/campaign/CampaignThermometer";

/** Extra fields of the `donate_medical` and `donate_education` sections, next to the tiers. */
export interface DonateSidebarContent {
  safety_heading: string;
  safety_points: string[];
  campaign_name: string;
  campaign_goal: number | string;
  campaign_raised: number | string;
  campaign_deadline: string;
}

export const donateSidebarDefaults: DonateSidebarContent = {
  safety_heading: "Your Donation is Safe",
  safety_points: ["Encrypted Stripe checkout", "We never see or store your card number", "A receipt by email"],
  campaign_name: "",
  campaign_goal: "",
  campaign_raised: "",
  campaign_deadline: "",
};

const DonateSidebar = ({ content, accent }: { content: DonateSidebarContent; accent: string }) => {
  const goal = Number(content.campaign_goal) || 0;
  // A campaign appears only once its name and goal are entered in the CMS, and
  // leaves by itself after its last day.
  const ended = !!content.campaign_deadline && new Date(content.campaign_deadline).getTime() + 86_400_000 < Date.now();
  const running = !!content.campaign_name && goal > 0 && !ended;

  return (
    <>
      {running && (
        <CampaignThermometer
          goalAmount={goal}
          raisedAmount={Number(content.campaign_raised) || 0}
          deadlineDate={content.campaign_deadline}
          campaignName={content.campaign_name}
          compact
        />
      )}
      <div className="bg-[var(--white)] border border-[var(--border-color)] rounded-[var(--radius-2xl)] p-[28px] shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-3 mb-5">
          <Shield size={24} style={{ color: accent }} aria-hidden="true" />
          <h2 className="font-semibold text-[var(--dark)] text-[16px] before:hidden">{content.safety_heading}</h2>
        </div>
        {content.safety_points.map((text) => (
          <div key={text} className="flex items-start gap-3 mb-3.5">
            <CheckCircle size={18} className="text-[#16A34A] mt-0.5 flex-shrink-0" aria-hidden="true" />
            <span className="text-[14px] leading-snug text-[var(--mid)]">{text}</span>
          </div>
        ))}
      </div>
    </>
  );
};

export default DonateSidebar;
