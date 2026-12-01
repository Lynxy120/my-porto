"use client";

import { LanguageProvider } from "@/components/public/language-provider";
import { PublicNav } from "@/components/public/public-nav";
import { HeroSection } from "@/components/public/hero-section";
import { AboutSection } from "@/components/public/about-section";
import { ProjectsSection } from "@/components/public/projects-section";
import { ExperienceSection } from "@/components/public/experience-section";
import { CertificatesSection } from "@/components/public/certificates-section";
import { Footer } from "@/components/public/footer";
import type { PublicPortfolioData } from "@/repositories/public-portfolio.repository";
import type { GitHubStats } from "@/services/github-stats.service";

export function PortfolioPage({
  data,
  githubStats,
}: {
  data: PublicPortfolioData;
  githubStats: GitHubStats;
}) {
  return (
    <LanguageProvider>
      <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900 selection:bg-sky-500/25 dark:bg-slate-950 dark:text-slate-50">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-[10%] h-[32rem] w-[32rem] rounded-full bg-sky-300/30 blur-[120px] dark:bg-sky-500/15" />
          <div className="absolute top-1/3 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-cyan-300/25 blur-[130px] dark:bg-cyan-500/10" />
          <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-indigo-300/25 blur-[130px] dark:bg-indigo-500/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.8),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.08),transparent_50%)]" />
        </div>

        <PublicNav />
        <main className="relative">
          <HeroSection cvUrl={data.cvUrl} />
          <AboutSection githubStats={githubStats} />
          <ProjectsSection projects={data.projects} />
          <ExperienceSection experiences={data.experiences} />
          <CertificatesSection certificates={data.certificates} />
        </main>
        <Footer />
      </div>
    </LanguageProvider>
  );
}
