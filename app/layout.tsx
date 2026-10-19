import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "SUMMATION — Computer Science & Technical Engineering Articles",
  description:
    "A comprehensive technical publication platform like GeeksforGeeks. Read in-depth engineering breakdowns, AI algorithms, web development guides, and interview prep.",
  keywords: ["tech blog", "engineering", "AI", "coding", "nextjs", "react", "summation"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-black antialiased">
        <Navbar />
        <main className="flex-1 bg-white">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
