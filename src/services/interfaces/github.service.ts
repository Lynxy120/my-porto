export interface GitHubRepoMetadata {
  name: string;
  fullName: string;
  description: string | null;
  topics: string[];
  primaryLanguage: string | null;
  stars: number;
  htmlUrl: string;
  homepage: string | null;
}

export interface IGitHubService {
  fetchRepository(repoUrl: string): Promise<GitHubRepoMetadata>;
}
