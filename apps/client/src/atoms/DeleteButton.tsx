import { useMutation } from "@apollo/client/react";
import {
  AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent,
  AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";
import { useTranslation } from "react-i18next";
import { ButtonIcon, Hint, buttonClass } from "../components/ui/controls";
import { FETCH_POSTS_QUERY } from "../util/GraphQL";

export function DeleteButton({
  user, username, postId, commentId, callback, mutation, basic = false,
}: {
  user: any;
  username: string;
  postId?: string;
  commentId?: string;
  callback?: () => void;
  mutation: Parameters<typeof useMutation>[0];
  basic?: boolean;
}) {
  const { t } = useTranslation();
  const deleteLabel = t(commentId ? "dialogs.deleteComment" : "dialogs.deletePost");
  const icon = commentId ? "times" : "trash";
  const [remove, { loading }] = useMutation(mutation, {
    update(cache) {
      if (!commentId) {
        const data = cache.readQuery<{ getPosts: Array<{ id: string }> }>({ query: FETCH_POSTS_QUERY });
        if (data) {
          cache.writeQuery({
            query: FETCH_POSTS_QUERY,
            data: { getPosts: data.getPosts.filter((post) => post.id !== postId) },
          });
        }
      }
      callback?.();
    },
    variables: { postId, commentId },
  });

  if (user?.username !== username) return null;
  return (
    <AlertDialog onOpenChange={(open, details) => {
      if (!open && details.returnValue === "confirm") void remove();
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
  );
}
