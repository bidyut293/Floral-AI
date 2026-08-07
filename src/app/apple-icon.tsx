import { ImageResponse } from "next/og";
import { OgFlower } from "@/components/seo/OgFlower";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon — the flower mark on the brand red. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#c92a43",
          borderRadius: 40,
        }}
      >
        <OgFlower size={110} />
      </div>
    ),
    size,
  );
}
