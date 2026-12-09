import { Types } from "mongoose";
import Post from "../../../models/Post";
import type { PostDocument } from "../../../types";
import type { PostsPorts } from "../application/posts";
import type { RecentPosts } from "../application/post-rate-limit";

export const mongoPosts: PostsPorts<PostDocument> = {
  async createPost({ authorId, ...fields }) {
    const post = new Post({ ...fields, user: authorId });
    return post.save();
  },
  async postForDeletion(id) {
    const post = await Post.findById(id);
    if (!post) return null;
    return {
      ownerId: post.user?.toString() ?? null,
      async remove() { await post.deleteOne(); },
    };
  },
  async listNewest() {
    return Post.find().sort({ createdAt: -1 });
  },
  async find(id) {
    return Post.findById(id);
  },
  async editLikes(id) {
    const post = await Post.findById(id);
    if (!post) return null;
    return {
      hasLike: (username) => post.likes.some((like) => like.username === username),
      async save(edit) {
        if (edit.kind === "remove") {
          post.likes = post.likes.filter((like) => like.username !== edit.username);
        } else {
          post.likes.push(edit.like);
        }
        await post.save();
        return post;
      },
    };
  },
  async editComments(id) {
    const post = await Post.findById(id);
    if (!post) return null;
    return {
      findComment(commentId) {
        const index = post.comments.findIndex(({ id }) => id === commentId);
        if (index < 0) return null;
        return { index, ownerId: post.comments[index].user?.toString() ?? null };
      },
      async add({ authorId, ...comment }) {
        post.comments.unshift({ ...comment, user: new Types.ObjectId(authorId) });
        await post.save();
        return post;
      },
      async remove({ index }) {
        post.comments.splice(index, 1);
        await post.save();
        return post;
      },
    };
  },
};

export const recentMongoPosts: RecentPosts = {
  async countSince(user, since) {
    return Post.countDocuments({ user, createdAt: { $gte: since } });
  },
  async oldestSince(user, since) {
    const oldest = await Post.findOne({ user, createdAt: { $gte: since } })
      .sort({ createdAt: 1 })
      .select({ createdAt: 1 });
    return oldest?.createdAt;
  },
};
