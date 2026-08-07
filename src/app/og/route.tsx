import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { siteConfig } from "@/lib/site";
import { OgFlower } from "@/components/seo/OgFlower";

export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 };

/**
 * Dynamic Open Graph image.
 *
 * `/og?title=...&subtitle=...` — used by every page's metadata so shared links
 * get an on-brand card without maintaining a static image per route.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const rawTitle = searchParams.get("title")?.slice(0, 90);
    const title = rawTitle || siteConfig.tagline;
    const subtitle = searchParams.get("subtitle")?.slice(0, 120) ?? siteConfig.name;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px 80px",
            background: "linear-gradient(135deg, #fdfaf5 0%, #f3e8d7 55%, #fbe0e3 100%)",
            fontFamily: "sans-serif",
          }}
        >
          {/* Decorative bloom */}
          <div
            style={{
              position: "absolute",
              right: -120,
              top: -120,
              width: 520,
              height: 520,
              borderRadius: 9999,
              background: "radial-gradient(circle, rgba(201,42,67,0.16), rgba(201,42,67,0) 68%)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -140,
              bottom: -160,
              width: 460,
              height: 460,
              borderRadius: 9999,
              background: "radial-gradient(circle, rgba(78,117,64,0.14), rgba(78,117,64,0) 68%)",
              display: "flex",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: 9999,
                background: "#c92a43",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <OgFlower size={40} />
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 700,
                color: "#221912",
                letterSpacing: -0.5,
              }}
            >
              Floral&nbsp;<span style={{ color: "#c92a43" }}>AI</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "flex",
                fontSize: title.length > 46 ? 60 : 76,
                fontWeight: 700,
                color: "#221912",
                lineHeight: 1.08,
                letterSpacing: -2,
                maxWidth: 940,
              }}
            >
              {title}
            </div>
            <div style={{ display: "flex", fontSize: 28, color: "#6b5a4d", maxWidth: 820 }}>
              {subtitle}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "2px solid rgba(74,59,49,0.14)",
              paddingTop: 26,
              fontSize: 22,
              color: "#6b5a4d",
            }}
          >
            <div style={{ display: "flex" }}>Handmade crochet · Retail & wholesale</div>
            <div style={{ display: "flex", color: "#c92a43", fontWeight: 600 }}>
              {siteConfig.social.instagramHandle}
            </div>
          </div>
        </div>
      ),
      {
        ...SIZE,
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  } catch (error) {
    console.error("[floral-ai:og] Failed to render OG image", error);
    // A broken share card should never take down the page requesting it.
    return new Response("Failed to generate image", { status: 500 });
  }
}
