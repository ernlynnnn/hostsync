import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HostSync",
  description: "A simple calendar dashboard MVP for short-stay hosts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
