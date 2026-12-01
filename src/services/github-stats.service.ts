import { unstable_cache } from "next/cache";

export const GITHUB_STATS_USERNAME = "Lynxy120";

export interface GitHubLanguageStat {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface GitHubRecentRepo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  updatedAt: string;
  url: string;
}

export interface GitHubStats {
  username: string;
  profileUrl: string;
  available: boolean;
  publicRepos: number;
  followers: number;
  totalStars: number;
  activeYears: number;
  languages: GitHubLanguageStat[];
  recentRepos: GitHubRecentRepo[];
  fetchedAt: string | null;
}

interface GitHubUserResponse {
  login?: string;
  public_repos?: number;
  followers?: number;
  created_at?: string;
}

interface GitHubRepoResponse {
  name?: string;
  description?: string | null;
  fork?: boolean;
  language?: string | null;
  stargazers_count?: number;
  updated_at?: string;
  html_url?: string;
}

type GitHubLanguagesResponse = Record<string, number>;

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  PHP: "#4f5d95",
  Python: "#3572a5",
  Kotlin: "#a97bff",
  Dart: "#00b4ab",
  Blade: "#f7523f",
  "C++": "#f34b7d",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Java: "#b07219",
  Go: "#00add8",
  Rust: "#dea584",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  C: "#555555",
  Ruby: "#701516",
  Swift: "#f05138",
  "Jupyter Notebook": "#da5b0b",
};

const FALLBACK_COLORS = ["#0ea5e9", "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

const API_HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "User-Agent": "arzhie-dev-portfolio",
  "X-GitHub-Api-Version": "2022-11-28",
};

function getHeaders(): Record<string, string> {
  const headers = { ...API_HEADERS };
  const token = process.env.GITHUB_TOKEN?.trim();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function languageColor(name: string, index: number): string {
  return LANGUAGE_COLORS[name] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

async function fetchJson<T>(url: string, token: string | undefined): Promise<T> {
  const headers = getHeaders();

  if (!token) {
    delete headers.Authorization;
  }

  const response = await fetch(url, {
    headers,
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`GitHub request failed (${response.status}) for ${url}`);
  }

  return (await response.json()) as T;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await mapper(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

function emptyStats(): GitHubStats {
  return {
    username: GITHUB_STATS_USERNAME,
    profileUrl: `https://github.com/${GITHUB_STATS_USERNAME}`,
    available: false,
    publicRepos: 0,
    followers: 0,
    totalStars: 0,
    activeYears: 0,
    languages: [],
    recentRepos: [],
    fetchedAt: null,
  };
}

async function fetchGitHubStats(): Promise<GitHubStats> {
  const token = process.env.GITHUB_TOKEN?.trim();

  try {
    const [user, repos] = await Promise.all([
      fetchJson<GitHubUserResponse>(
        `https://api.github.com/users/${GITHUB_STATS_USERNAME}`,
        token,
      ),
      fetchJson<GitHubRepoResponse[]>(
        `https://api.github.com/users/${GITHUB_STATS_USERNAME}/repos?per_page=100&sort=updated`,
        token,
      ),
    ]);

    if (!Array.isArray(repos)) {
      return emptyStats();
    }

    const ownedRepos = repos.filter((repo) => repo.fork !== true && typeof repo.name === "string");
    const totalStars = ownedRepos.reduce(
      (sum, repo) => sum + (typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0),
      0,
    );

    const languageTargets = ownedRepos
      .filter((repo) => typeof repo.name === "string")
      .slice(0, token ? 80 : 35);

    const languageResponses = await mapWithConcurrency(languageTargets, 6, async (repo) => {
      try {
        return await fetchJson<GitHubLanguagesResponse>(
          `https://api.github.com/repos/${GITHUB_STATS_USERNAME}/${repo.name}/languages`,
          token,
        );
      } catch {
        return null;
      }
    });

    const byteTotals = new Map<string, number>();

    languageTargets.forEach((repo, index) => {
      const languages = languageResponses[index];

      if (languages && typeof languages === "object") {
        for (const [name, bytes] of Object.entries(languages)) {
          if (typeof bytes === "number" && bytes > 0) {
            byteTotals.set(name, (byteTotals.get(name) ?? 0) + bytes);
          }
        }
        return;
      }

      if (repo.language) {
        byteTotals.set(repo.language, (byteTotals.get(repo.language) ?? 0) + 1);
      }
    });

    const totalBytes = Array.from(byteTotals.values()).reduce((sum, value) => sum + value, 0);
    const sortedLanguages = Array.from(byteTotals.entries())
      .map(([name, bytes], index) => ({
        name,
        bytes,
        percentage: totalBytes > 0 ? Math.round((bytes / totalBytes) * 1000) / 10 : 0,
        color: languageColor(name, index),
      }))
      .sort((a, b) => b.bytes - a.bytes);

    const topLanguages = sortedLanguages.slice(0, 5);
    const otherBytes = sortedLanguages.slice(5).reduce((sum, language) => sum + language.bytes, 0);

    if (otherBytes > 0 && totalBytes > 0) {
      topLanguages.push({
        name: "Other",
        bytes: otherBytes,
        percentage: Math.round((otherBytes / totalBytes) * 1000) / 10,
        color: "#94a3b8",
      });
    }

    const createdAt = user.created_at ? new Date(user.created_at) : null;
    const activeYears =
      createdAt && !Number.isNaN(createdAt.getTime())
        ? Math.max(1, Math.floor((Date.now() - createdAt.getTime()) / (365.25 * 24 * 60 * 60 * 1000)))
        : 0;

    const recentRepos = [...ownedRepos]
      .sort((a, b) => new Date(b.updated_at ?? 0).getTime() - new Date(a.updated_at ?? 0).getTime())
      .slice(0, 4)
      .map<GitHubRecentRepo>((repo) => ({
        name: repo.name ?? GITHUB_STATS_USERNAME,
        description: repo.description ?? null,
        language: repo.language ?? null,
        stars: typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0,
        updatedAt: repo.updated_at ?? "",
        url: repo.html_url ?? `https://github.com/${GITHUB_STATS_USERNAME}/${repo.name}`,
      }));

    return {
      username: user.login ?? GITHUB_STATS_USERNAME,
      profileUrl: `https://github.com/${user.login ?? GITHUB_STATS_USERNAME}`,
      available: true,
      publicRepos: typeof user.public_repos === "number" ? user.public_repos : ownedRepos.length,
      followers: typeof user.followers === "number" ? user.followers : 0,
      totalStars,
      activeYears,
      languages: topLanguages,
      recentRepos,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.warn(
      "[github-stats] Falling back to empty statistics:",
      error instanceof Error ? error.message : error,
    );
    return emptyStats();
  }
}

export const getGitHubStats = unstable_cache(fetchGitHubStats, ["github-stats", GITHUB_STATS_USERNAME], {
  revalidate: 3600,
  tags: ["github-stats"],
});
