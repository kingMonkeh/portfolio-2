import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Favicon: the site's own lantern sprite (public/lantern-sprite.png), centered
// on the warm near-black background to match the Monogatari-inspired theme.
// Shown in browser tabs, bookmarks, etc.
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Read the real sprite at build time and inline it so ImageResponse (Satori)
// can embed it without a network fetch. The sprite is 34x42 (its 17:21 ratio
// is preserved below).
const spriteData = readFileSync(
  join(process.cwd(), "public", "lantern-sprite.png"),
).toString("base64");
const spriteSrc = `data:image/png;base64,${spriteData}`;

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0c0a09",
          borderRadius: 6,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={spriteSrc} width={23} height={28} alt="" />
      </div>
    ),
    { ...size },
  );
}
