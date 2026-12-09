import {
  AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent,
  AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";
import { useTranslation } from "react-i18next";
import { ButtonIcon, Hint, buttonClass } from "../../../components/ui/controls";
import { DeleteProvider, usePostDeletion } from "../delete-store";

export function DeleteButton({ user, ownerId, postId, commentId, onDeleted, basic = false }: {
  user: { id: string } | null;
  ownerId?: string | null;
  postId: string;
  commentId?: string;
  onDeleted?: () => void;
  basic?: boolean;
}) {
  if (!ownerId || user?.id !== ownerId) return null;
  return (
    <DeleteProvider postId={postId} commentId={commentId} onDeleted={onDeleted}>
      <DeleteControl comment={Boolean(commentId)} basic={basic} />
    </DeleteProvider>
  );
}

function DeleteControl({ comment, basic }: { comment: boolean; basic: boolean }) {
  const { t } = useTranslation();
  const deleteLabel = t(comment ? "dialogs.deleteComment" : "dialogs.deletePost");
  const icon = comment ? "times" : "trash";
  const { remove, loading, error } = usePostDeletion();
  return (
    <>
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
      {Boolean(error) && <p className="ui error message" role="alert">{t("dialogs.deleteError")}</p>}
    </>
  );
}
