
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BLOCKSCAN | Scan. Analyze. Trade. Grow.",
  description:
    "Discover the BLOCKSCAN ecosystem. Explore BLOCK TRENDING, BLOCK BUYBOT, BLOCK SCANNER and BLOCKSCAN AI. Powered by $BLOCK on BNB Smart Chain.",
  applicationName: "BLOCKSCAN",
  keywords: [
    "BLOCKSCAN",
    "$BLOCK",
    "BNB Smart Chain",
    "Crypto Scanner",
    "Blockchain Analytics",
    "BLOCK BUYBOT",
    "BLOCK TRENDING",
    "BLOCK LAUNCH",
  ],
  openGraph: {
    title: "BLOCKSCAN | Scan. Analyze. Trade. Grow.",
    description:
      "Explore an expanding ecosystem of blockchain intelligence utilities powered by $BLOCK.",
    type: "website",
    images: ["/images/blockscan-logo.png"],
  },
  icons: {
    icon: "/images/blockscan-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
