function readPositiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getPostRateLimitConfig() {
  return {
    maxPosts: readPositiveInteger(process.env.POST_RATE_LIMIT_MAX_POSTS, 5),
    windowSeconds: readPositiveInteger(process.env.POST_RATE_LIMIT_WINDOW_SECONDS, 60),
  };
}
