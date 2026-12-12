import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartProvider } from "@/components/cart-provider";
import { ToastProvider } from "@/components/toast";

export const metadata: Metadata = {
  title: "NorthMart — Everyday essentials, delivered",
  description:
    "Shop electronics, home & living, fashion, sports, beauty and toys at NorthMart. Free shipping over $75.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <ToastProvider>
            <CartProvider>
              <SiteHeader />
              <main className="min-h-[60vh]">{children}</main>
              <SiteFooter />
            </CartProvider>
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
