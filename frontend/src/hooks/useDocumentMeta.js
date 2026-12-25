import { useEffect } from "react";

const DEFAULT_TITLE = "Runway Era — Contemporary Apparel & Everyday Essentials";
const DEFAULT_DESCRIPTION =
  "Shop Runway Era for contemporary fashion, timeless essentials, and curated apparel across women, men, and kids.";
const DEFAULT_IMAGE = "https://runwayera.vercel.app/og-image.jpg";

function upsertMeta(selector, attributes) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    tag.setAttribute(key, value);
  });
}

function upsertCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

export function useDocumentMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  type = "website",
  noIndex = false,
} = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Runway Era` : DEFAULT_TITLE;
    const url = window.location.href.split("#")[0];

    document.title = fullTitle;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: noIndex ? "noindex, nofollow" : "index, follow",
    });

    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });

    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });

    upsertCanonical(url);

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, image, type, noIndex]);
}

export default useDocumentMeta;
