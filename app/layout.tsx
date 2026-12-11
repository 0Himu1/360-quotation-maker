import type { Metadata } from "next";
import localFont from "next/font/local";
import Providers from "./providers";
import "./globals.css";

const hind = localFont({
  src: [
    { path: "./fonts/HindSiliguri-Regular.ttf", weight: "400" },
    { path: "./fonts/HindSiliguri-Medium.ttf", weight: "500" },
    { path: "./fonts/HindSiliguri-SemiBold.ttf", weight: "600" },
    { path: "./fonts/HindSiliguri-Bold.ttf", weight: "700" },
  ],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quotation Maker | 360 Engineering & Consultancy",
  description: "Prepare interior quotations from the 360 product catalog.",
  icons: { icon: "/brand/360-logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hind.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
