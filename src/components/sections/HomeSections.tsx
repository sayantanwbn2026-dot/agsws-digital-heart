/** Everything on the home page below the hero, in one chunk of its own. */
import ImpactStats from "./ImpactStats";
import InitiativeCards from "./InitiativeCards";
import ImpactMap from "./ImpactMap";
import HowItWorks from "./HowItWorks";
import ScrollingStoriesStrip from "./ScrollingStoriesStrip";
import ImpactStory from "./ImpactStory";
import Testimonials from "./Testimonials";
import LatestStories from "./LatestStories";
import TrustBand from "./TrustBand";
import PartnerStrip from "./PartnerStrip";
import AnalyticsInfographic from "./AnalyticsInfographic";
import CTABanner from "./CTABanner";

const HomeSections = () => (
  <>
    <ImpactStats />
    <InitiativeCards />
    <ImpactMap />
    <HowItWorks />
    <ScrollingStoriesStrip />
    <ImpactStory />
    <Testimonials />
    <LatestStories />
    <TrustBand />
    <PartnerStrip />
    <AnalyticsInfographic />
    <CTABanner />
  </>
);

export default HomeSections;
