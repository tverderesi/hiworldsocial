import { model, Schema } from "mongoose";

import type { PostShape } from "../types";

const postSchema = new Schema<PostShape>({
  body: String,
  username: String,
  createdAt: String,
  profilePicture: String,
  comments: [
    {
      body: String,
      createdAt: String,
      username: String,
      profilePicture: String,
      user: Schema.Types.ObjectId,
    },
  ],
  likes: [{ username: String, createdAt: String, profilePicture: String }],
  user: {
    type: Schema.Types.ObjectId,
    ref: "users",
  },
});

postSchema.index({ user: 1, createdAt: -1 });

export default model<PostShape>("Post", postSchema);
