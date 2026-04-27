import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Performance Portal",
  description: "Role-based performance management portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
