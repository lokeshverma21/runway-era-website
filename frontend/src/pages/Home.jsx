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

function Home() {
  return (
    <div>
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
