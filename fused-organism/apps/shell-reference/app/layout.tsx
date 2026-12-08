import type { Metadata } from "next";
import "@maataa/shell/styles.css";
import "./global.css";

export const metadata: Metadata = {
  title: "MAATAA Shell Reference",
  description: "Product-neutral Film and Events shell integration examples.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
