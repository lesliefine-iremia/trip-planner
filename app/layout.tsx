import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CDMX Trip — What Do We Want To Do?",
  description: "Vote on activities for our Mexico City trip, March 6–21, 2026",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#faf7f2] text-[#2d2d2d] antialiased">
        {children}
      </body>
    </html>
  );
}
