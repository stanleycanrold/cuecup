import { currentUser } from "@/lib/accounts";
import { readCatalog } from "@/lib/database";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { StoreProvider } from "@/lib/store";
import "./globals.css";
import "./cuecup.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

export const metadata: Metadata = {
  title: "CueCup – watch & shop",
  description:
    "CueCup: shop trending products in Nairobi through short creator videos. M-Pesa or cash on delivery.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body>
        <Suspense fallback={<div className="empty">Loading CueCup...</div>}>
        <Catalog>
          <Suspense fallback={<div className="empty">Loading CueCup…</div>}>
            <Shell>{children}</Shell>
          </Suspense>
        </Catalog>
        </Suspense>
      </body>
    </html>
  );
}

async function Catalog({ children }: { children: React.ReactNode }) {
  await connection();
  return <StoreProvider user={await currentUser()} products={readCatalog()}>{children}</StoreProvider>;
}
