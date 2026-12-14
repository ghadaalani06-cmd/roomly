import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ROOMLY AI — Your home, designed around you",
  description:
    "Upload your room and get an AI-powered interior design direction shaped around your style, space, and budget."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
