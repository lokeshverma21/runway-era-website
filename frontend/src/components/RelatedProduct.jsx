import { useMemo } from "react";
import { useSelector } from "react-redux";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/products/ProductCard";
import { isProductNew } from "@/utils/productUtils";

function RelatedProduct({ category, subCategory, currentProductId }) {
  const products = useSelector((state) => state.products?.products || []);

  const related = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    return products
      .filter(
        (item) =>
          item.category === category &&
          item.subCategory === subCategory &&
          item._id !== currentProductId
      )
      .slice(0, 4);
  }, [products, category, subCategory, currentProductId]);

  if (related.length === 0) return null;

  return (
    <section className="mt-20 border-t border-border pt-16">
      <SectionHeading
        as="h2"
        text1="Related"
        text2="Pieces"
        variant="serif"
        className="mb-8 text-2xl sm:text-3xl"
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {related.map((item) => (
          <ProductCard
            key={item._id}
            id={item._id}
            productName={item.name}
            price={item.price}
            productImage={item.image?.[0]}
            category={item.category}
            bestseller={Boolean(item.bestseller)}
            isNew={isProductNew(item)}
          />
        ))}
      </div>
    </section>
  );
}

export default RelatedProduct;
