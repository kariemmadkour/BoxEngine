import { execSync } from "node:child_process";
import { NextResponse } from "next/server";

import pkg from "@/package.json";

function readGitInfo() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) {
    return {
      commit: process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7),
      branch: process.env.VERCEL_GIT_COMMIT_REF ?? "unknown",
    };
  }
  try {
    const commit = execSync("git rev-parse --short HEAD").toString().trim();
    const branch = execSync("git rev-parse --abbrev-ref HEAD").toString().trim();
    return { commit, branch };
  } catch {
    return { commit: "unknown", branch: "unknown" };
  }
}

export async function GET() {
  const { commit, branch } = readGitInfo();
  return NextResponse.json({
    commit,
    branch,
    nextVersion: pkg.dependencies.next,
    nodeVersion: process.version,
    env: process.env.VERCEL ? "vercel" : "local",
    region: process.env.VERCEL_REGION ?? "local",
  });
}
