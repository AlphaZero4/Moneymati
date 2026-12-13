import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import { Inter } from "@/lib/google-fonts";
import "./globals.css";
import { themeBootScript } from "@/theme/themes";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Moneymati",
  description: "Moneymati App",
  icons: {
    icon: [
      { url: withBase("/best%20new%20moneymati%20logo.svg"), type: "image/svg+xml" },
    ],
    apple: withBase("/best%20new%20moneymati%20logo.svg"),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="classic" suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="icon" type="image/svg+xml" href={withBase("/best%20new%20moneymati%20logo.svg")} />
      </head>
      <body className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}