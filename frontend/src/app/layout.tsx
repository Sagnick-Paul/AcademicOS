import type { Metadata } from "next";
import { Hanken_Grotesk, Source_Serif_4, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReticleDev } from "./reticle-dev";
import { AuthProvider } from "@/lib/context/AuthContext";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-ui",
  subsets: ["latin"],
});

const sourceSerif4 = Source_Serif_4({
  variable: "--font-reading",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AcademicOS",
  description: "Your AI-powered academic operating system.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hankenGrotesk.variable} ${sourceSerif4.variable} ${geistMono.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
        {process.env.NODE_ENV === "development" ? <ReticleDev /> : null}
      </body>
    </html>
  );
}
