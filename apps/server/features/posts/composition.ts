import { createPostsUseCases } from "./application/posts";
import { makePostRateLimit } from "./application/post-rate-limit";
import { mongoPosts, recentMongoPosts } from "./infrastructure/mongo-posts";
import { getPostRateLimitConfig } from "./infrastructure/post-rate-limit-config";

const checkPostRate = makePostRateLimit(recentMongoPosts, getPostRateLimitConfig, () => Date.now());
export const posts = createPostsUseCases(mongoPosts, () => new Date().toISOString(), checkPostRate);
