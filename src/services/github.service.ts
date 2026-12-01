import type {
  GitHubRepoMetadata,
  IGitHubService,
} from "@/services/interfaces/github.service";

interface GitHubRepositoryResponse {
  name?: string;
  full_name?: string;
  description?: string | null;
  topics?: string[];
  language?: string | null;
  stargazers_count?: number;
  html_url?: string;
  homepage?: string | null;
}

const OWNER_REPO_PATTERN = /^[A-Za-z0-9_.-]+$/;

export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
}

export function parseGitHubRepoUrl(value: string): ParsedGitHubRepo {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    throw new Error("Enter a GitHub repository URL.");
  }

  let url: URL;

  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("Enter a valid GitHub repository URL.");
  }

  const hostname = url.hostname.replace(/^www\./i, "").toLowerCase();

  if (hostname !== "github.com") {
    throw new Error("Only github.com repository URLs are supported.");
  }

  const segments = url.pathname.split("/").filter(Boolean);

  if (segments.length < 2) {
    throw new Error("The URL must point to a repository, for example https://github.com/owner/repo.");
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");

  if (!OWNER_REPO_PATTERN.test(owner) || !OWNER_REPO_PATTERN.test(repo)) {
    throw new Error("The GitHub owner or repository name is invalid.");
  }

  return { owner, repo };
}

export class GitHubMetadataService implements IGitHubService {
  constructor(private readonly token: string | undefined = process.env.GITHUB_TOKEN) {}

  async fetchRepository(repoUrl: string): Promise<GitHubRepoMetadata> {
    const { owner, repo } = parseGitHubRepoUrl(repoUrl);
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "portfolio-cms",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      { headers, cache: "no-store" },
    );

    if (response.status === 404) {
      throw new Error("Repository not found. Make sure it is public and the URL is correct.");
    }

    if (response.status === 403 || response.status === 429) {
      throw new Error("GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN.");
    }

    if (!response.ok) {
      throw new Error(`GitHub request failed with status ${response.status}.`);
    }

    const data = (await response.json()) as GitHubRepositoryResponse;

    return {
      name: data.name ?? repo,
      fullName: data.full_name ?? `${owner}/${repo}`,
      description: data.description ?? null,
      topics: Array.isArray(data.topics) ? data.topics : [],
      primaryLanguage: data.language ?? null,
      stars: typeof data.stargazers_count === "number" ? data.stargazers_count : 0,
      htmlUrl: data.html_url ?? `https://github.com/${owner}/${repo}`,
      homepage: data.homepage && data.homepage.trim().length > 0 ? data.homepage : null,
    };
  }
}
