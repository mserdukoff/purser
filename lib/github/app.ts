import { App } from "octokit";

let cachedApp: App | null = null;

export function getGitHubApp() {
  if (cachedApp) return cachedApp;

  const appId = process.env.GITHUB_APP_ID;
  const privateKey = process.env.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!appId || !privateKey) {
    throw new Error("Missing GITHUB_APP_ID or GITHUB_APP_PRIVATE_KEY");
  }

  cachedApp = new App({
    appId,
    privateKey,
    webhooks: process.env.GITHUB_WEBHOOK_SECRET
      ? { secret: process.env.GITHUB_WEBHOOK_SECRET }
      : undefined,
  });

  return cachedApp;
}

export function githubAppSlug() {
  const slug = process.env.GITHUB_APP_SLUG;
  if (!slug) {
    throw new Error("Missing GITHUB_APP_SLUG");
  }
  return slug;
}

export function githubInstallUrl(state?: string) {
  const url = new URL(`https://github.com/apps/${githubAppSlug()}/installations/new`);
  if (state) {
    url.searchParams.set("state", state);
  }
  return url.toString();
}

export async function getInstallationOctokit(installationId: number) {
  const app = getGitHubApp();
  return app.getInstallationOctokit(installationId);
}
