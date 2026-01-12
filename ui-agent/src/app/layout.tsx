import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Using Inter font for a professional, neutral UI
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Agentic Intelligence Workspace",
  description: "Advanced AI Agent for Market Research and Analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} selection:bg-blue-500/30`}>
        {/* The children here will be your page.tsx content */}
        {children}
      </body>
    </html>
  );
}