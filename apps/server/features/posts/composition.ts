import { createPostsUseCases } from "./application/posts";
import { mongoPosts } from "./infrastructure/mongo-posts";

export const posts = createPostsUseCases(mongoPosts, () => new Date().toISOString());
