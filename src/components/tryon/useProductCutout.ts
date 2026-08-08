"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Serialises a rendered SVG node into a data URL usable as an <img> source.
 *
 * The try-on overlay has to be a real image so it can be transformed with CSS
 * and later drawn into a canvas for download. Rather than duplicating the
 * artwork logic as a string builder, we let React render <CrochetArt cutout />
 * into a hidden node and read it back out — one source of truth for the art.
 */
export function useSvgDataUrl(enabled: boolean, dependencyKey: string) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setDataUrl(null);
      return;
    }

    const svg = hostRef.current?.querySelector("svg");
    if (!svg) return;

    try {
      const clone = svg.cloneNode(true) as SVGSVGElement;
      // An <img> renders the SVG in isolation, so it needs explicit dimensions
      // and its own namespace rather than inheriting from the document.
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "400");
      clone.setAttribute("height", "500");
      clone.removeAttribute("class");

      const markup = new XMLSerializer().serializeToString(clone);
      setDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);
    } catch (error) {
      console.warn("[floral-ai:try-on] Couldn't serialise the product artwork.", error);
      setDataUrl(null);
    }
    // dependencyKey changes whenever the rendered product/variant changes.
  }, [enabled, dependencyKey]);

  return { hostRef, dataUrl };
}
