import { useMutation } from "@apollo/client/react";
import {
  AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent,
  AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";
import { useTranslation } from "react-i18next";
import { ButtonIcon, Hint, buttonClass } from "../components/ui/controls";
import { GET_POST } from "../features/posts/detail-service";

export function DeleteButton({
  user, ownerId, postId, commentId, onDeleted, mutation, basic = false,
}: {
  user: { id: string } | null;
  ownerId?: string | null;
  postId: string;
  commentId?: string;
  onDeleted?: () => void;
  mutation: Parameters<typeof useMutation>[0];
  basic?: boolean;
}) {
  const { t } = useTranslation();
  const deleteLabel = t(commentId ? "dialogs.deleteComment" : "dialogs.deletePost");
  const icon = commentId ? "times" : "trash";
  const [remove, { loading, error }] = useMutation(mutation, {
    update(cache) {
      if (commentId) return;
      cache.modify({
        fields: {
          getPosts(posts, { readField }) {
            return posts.filter((post) => !post || readField("id", post) !== postId);
          },
        },
      });
      // The server confirmed deletion: preserve a known null detail rather
      // than leaving a dangling cache reference that triggers a network read.
      cache.writeQuery({ query: GET_POST, variables: { postId }, data: { getPost: null } });
      cache.evict({ id: cache.identify({ __typename: "Post", id: postId }) });
      cache.gc();
    },
    onCompleted: onDeleted,
    variables: { postId, commentId },
  });

  if (!ownerId || user?.id !== ownerId) return null;
  return (
    <>
      <AlertDialog onOpenChange={(open, details) => {
        if (!open && details.returnValue === "confirm") void remove().catch(() => {});
      }}>
        <div style={{ width: "40px" }}>
          <Hint text={deleteLabel} trigger={
            <AlertDialogTrigger
              disabled={loading}
              aria-label={deleteLabel}
              className={buttonClass({ basic, color: "purple", icon, className: "DeleteComment" })}
              style={{ position: "absolute" }}
            >
              <ButtonIcon name={icon} />
            </AlertDialogTrigger>
          } />
        </div>
        <AlertDialogBackdrop className="hiworld-confirm-backdrop" />
        <AlertDialogContent className="ui modal active hiworld-confirm">
          <AlertDialogTitle className="hiworld-sr-only">{deleteLabel}</AlertDialogTitle>
          <AlertDialogDescription className="content">{t("dialogs.destructiveDescription")}</AlertDialogDescription>
          <div className="actions">
            <AlertDialogClose className="ui button">{t("actions.cancel")}</AlertDialogClose>
            <AlertDialogClose className="ui primary button" value="confirm">{t("actions.confirm")}</AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      {error && <p className="ui error message" role="alert">{t("dialogs.deleteError")}</p>}
    </>
  );
}
