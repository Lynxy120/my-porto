import { getPublicPortfolioData } from "@/repositories/public-portfolio.repository";
import { getGitHubStats } from "@/services/github-stats.service";
import { PortfolioPage } from "@/components/public/portfolio-page";

export const revalidate = 300;

export default async function Home() {
  const [data, githubStats] = await Promise.all([getPublicPortfolioData(), getGitHubStats()]);
  return <PortfolioPage data={data} githubStats={githubStats} />;
}
