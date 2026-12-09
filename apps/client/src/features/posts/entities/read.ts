import { z } from "zod";

const postIdentity = z.object({
  id: z.string(),
  ownerId: z.string().nullish(),
  username: z.string(),
  createdAt: z.string(),
});

const feedLike = postIdentity.omit({ ownerId: true });
const postFields = postIdentity.extend({
  body: z.string(),
  profilePicture: z.string(),
  commentCount: z.number().int().nonnegative(),
  likeCount: z.number().int().nonnegative(),
});

// The list operation retains its historical comment selection for Apollo cache
// compatibility; the card does not need those fields.
const feedPost = postFields.extend({ likes: z.array(feedLike.nullable()) });
const detailPost = postFields.extend({
  likes: z.array(feedLike.extend({ profilePicture: z.string() }).nullable()),
  comments: z.array(postIdentity.extend({
    body: z.string(),
    profilePicture: z.string(),
  }).nullable()),
});

function notNull<T>(value: T | null): value is T {
  return value !== null;
}

export const feedResponse = z.object({
  getPosts: z.array(feedPost.nullable()).nullable(),
}).transform(({ getPosts }) => (getPosts ?? []).filter(notNull)
  .map((post) => ({ ...post, likes: post.likes.filter(notNull) })));

export const detailResponse = z.object({
  getPost: detailPost.nullable(),
}).transform(({ getPost }) => getPost && ({
  ...getPost,
  likes: getPost.likes.filter(notNull),
  comments: getPost.comments.filter(notNull),
}));

export type FeedPost = z.output<typeof feedResponse>[number];
export type DetailPost = NonNullable<z.output<typeof detailResponse>>;
