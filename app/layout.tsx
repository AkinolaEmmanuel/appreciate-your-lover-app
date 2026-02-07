import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AppreciateYourLover 💕",
  description: "A fun app to share love and appreciation with your special one.",
  icons: {
    icon: "/favicon.ico",
  },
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
