import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StadiumMind AI - FIFA World Cup 2026 Operations Console",
  description: "Production-grade Generative AI Stadium Operations Platform (AI OS) built for the FIFA World Cup 2026. Empowering security, volunteers, medical, and transportation coordinators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
