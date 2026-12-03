/* eslint-disable @next/next/no-img-element */

import { connection } from "next/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VisitTracker } from "@/components/VisitTracker";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { fetchPortfolioSiteSettings } from "@/lib/public-content-client";

function isVideoBackground(url: string) {
  try {
    const pathname = new URL(url, "http://localhost").pathname;
    return /\.(mp4|webm|mov)$/i.test(pathname) || pathname.includes("/video/");
  } catch {
    return false;
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const settings = await fetchPortfolioSiteSettings();
  const videoBackground = isVideoBackground(settings.backgroundUrl);

  return (
    <SiteSettingsProvider settings={settings}>
      <div className="fixed inset-0 -z-50 h-full w-full overflow-hidden pointer-events-none select-none">
        {videoBackground ? (
          <video
            src={settings.backgroundUrl}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover opacity-70 scale-105"
          />
        ) : (
          <img
            src={settings.backgroundUrl}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-70 scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/50 via-[#030712]/50 to-[#030712]/60" />
        <div className="absolute inset-0 bg-slate-950/30 mix-blend-multiply" />
      </div>
      <Navbar />
      <div className="relative z-10 flex-grow">{children}</div>
      <Footer />
      <VisitTracker />
    </SiteSettingsProvider>
  );
}
