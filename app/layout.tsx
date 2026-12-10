import type { Metadata } from "next";
import "./globals.css";
import Footer from "./footer";
import Nav from "./nav";

export const metadata: Metadata = {
  title: "HYL · Skin & Hair Care",
  description: "Shop skin and hair care, and keep track of the products on your own shelf.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
