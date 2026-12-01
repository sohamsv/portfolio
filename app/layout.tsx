import type { Metadata } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { ChatProvider } from "@/components/ChatContext";
import { Shell } from "@/components/Shell";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://sohamvaidya.vercel.app"),
  title: { default: "Soham Vaidya · Data, ML and AI agents", template: "%s · Soham Vaidya" },
  description:
    "Soham Vaidya's portfolio: analytics, machine learning and AI agent projects, drawn live from GitHub as a constellation map you can ask questions.",
  openGraph: {
    title: "Soham Vaidya · Data, ML and AI agents",
    description: "My GitHub as a live constellation map, with an AI agent you can ask about my work.",
    url: "/",
    siteName: "Soham Vaidya",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ChatProvider>
          <Shell>{children}</Shell>
        </ChatProvider>
      </body>
    </html>
  );
}
