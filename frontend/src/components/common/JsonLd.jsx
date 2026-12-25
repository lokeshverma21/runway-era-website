import { useEffect } from "react";

/**
 * Injects Schema.org JSON-LD structured data into <head> and removes it on unmount.
 */
export function JsonLd({ data, id }) {
  useEffect(() => {
    if (!data) return undefined;

    const script = document.createElement("script");
    script.type = "application/ld+json";
    if (id) script.id = id;
    script.text = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [data, id]);

  return null;
}

export default JsonLd;
