import type { Metadata } from "next";
import { LanguageProvider } from "./i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "Document Desk",
  description: "Classify and compare documents in one workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
