import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function PostProfileLink({ postId, username, ownerId, children }: {
  postId: string;
  username: string;
  ownerId?: string | null;
  children: ReactNode;
}) {
  const profilePath = ownerId
    ? `by-id/${encodeURIComponent(ownerId)}`
    : encodeURIComponent(username);
  return (
    <Link
      to={`/posts/${encodeURIComponent(postId)}/profile/${profilePath}`}
      state={{ fromPost: postId }}
    >
      {children}
    </Link>
  );
}
