import { PostRateLimitFailure } from "../domain/failures";

type Config = { maxPosts: number; windowSeconds: number };
export interface RecentPosts {
  countSince(actorId: string, since: string): Promise<number>;
  oldestSince(actorId: string, since: string): Promise<string | undefined>;
}

export function makePostRateLimit(posts: RecentPosts, config: () => Config, clock: () => number) {
  return async (actorId: string) => {
    const { maxPosts, windowSeconds } = config();
    const now = clock();
    const since = new Date(now - windowSeconds * 1000).toISOString();
    if (await posts.countSince(actorId, since) < maxPosts) return;
    const oldest = await posts.oldestSince(actorId, since);
    const retryAfterSeconds = oldest
      ? Math.max(1, Math.ceil((new Date(oldest).getTime() + windowSeconds * 1000 - now) / 1000))
      : windowSeconds;
    throw new PostRateLimitFailure(maxPosts, windowSeconds, retryAfterSeconds);
  };
}
