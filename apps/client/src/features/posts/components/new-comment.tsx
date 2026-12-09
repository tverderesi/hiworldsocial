
import { Button, Form } from "../../../components/ui/controls";
import { useTranslation } from "react-i18next";

import { usePost } from "../store";

export default function NewComment() {
  const { t } = useTranslation();
  const { createComment: { body, setBody, error, submit } } = usePost();

  return (
    <>
      <Form onSubmit={(event) => { event.preventDefault(); void submit(); }} style={{ marginTop: "2rem" }}>
        {Boolean(error) && (
          <p
            className="ui error"
            style={{
              fontSize: "1rem",
              color: "#9f3a38",
              fontWeight: "400",
            }}
          >{t("newComment.error")}</p>
        )}

        <Form.Field>
          <Form.TextArea
            aria-label={t("newComment.placeholder")}
            placeholder={t("newComment.placeholder")}
            name="body"
            onChange={(event) => setBody(event.target.value)}
            value={body}
            error={Boolean(error)}
          />
        </Form.Field>

        <Button
          type="submit"
          labelPosition="left"
          icon="edit"
          color="purple"
        >
          {t("actions.addComment")}
        </Button>
      </Form>
    </>
  );
}
