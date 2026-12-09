import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/controls";

export function CommentButton({ id, commentCount, showLabel = true }) {
  const { t } = useTranslation();
  return (
    <Button
      to={`/posts/${id}`}
      color="blue"
      basic={!commentCount}
      icon="comment alternate"
      count={showLabel ? commentCount : undefined}
      tooltip={t("actions.commentOnPost")}
    />
  );
}
