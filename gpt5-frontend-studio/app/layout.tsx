import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GPT-5 Frontend Studio",
  description: "AI-powered frontend code generator that transforms natural language descriptions into production-ready React components",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
