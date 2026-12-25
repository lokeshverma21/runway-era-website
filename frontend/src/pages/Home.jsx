import Hero from "@/components/Hero";
import EditorialMarquee from "@/components/EditorialMarquee";
import FeaturedCollections from "@/components/FeaturedCollections";
import LatestCollection from "@/components/LatestCollection";
import EditorialCampaign from "@/components/EditorialCampaign";
import BestSeller from "@/components/BestSeller";
import ShopByCategory from "@/components/ShopByCategory";
import BrandStory from "@/components/BrandStory";
import OurPolicy from "@/components/OurPolicy";
import NewsLetterBox from "@/components/NewsLetterBox";
import JsonLd from "@/components/common/JsonLd";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Runway Era",
      url: "https://runwayera.vercel.app/",
      logo: "https://runwayera.vercel.app/shirtlogo.png",
      email: "lokeshverma.tech@gmail.com",
    },
    {
      "@type": "WebSite",
      name: "Runway Era",
      url: "https://runwayera.vercel.app/",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://runwayera.vercel.app/collection?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

function Home() {
  useDocumentMeta({
    description:
      "Shop Runway Era for contemporary fashion, timeless essentials, and curated apparel across women, men, and kids.",
  });

  return (
    <div>
      <JsonLd data={SITE_JSON_LD} id="runway-era-site-jsonld" />
      <Hero />
      <EditorialMarquee />
      <FeaturedCollections />
      <LatestCollection />
      <EditorialCampaign />
      <BestSeller />
      <ShopByCategory />
      <BrandStory />
      <OurPolicy />
      <NewsLetterBox />
    </div>
  );
}

export default Home;
