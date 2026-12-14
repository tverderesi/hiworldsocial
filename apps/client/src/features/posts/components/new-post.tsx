import { Button, Form } from "../../../components/ui/controls";
import { Card } from "../../../components/ui/semantic-layout";
import { useTranslation } from 'react-i18next';

import { useFeed } from "../store";
import { MAX_POST_BODY_LENGTH } from "../entities/write";
import { formatLegacyError } from "../../../locales/legacy-error-copy";
import { getGraphQLErrors, getGraphQLErrorMessage } from "../../../util/errors";

export default function NewPost() {
  const { i18n, t } = useTranslation();
  const { createPost: { body, setBody, error, submit } } = useFeed();

  function errorCopy() {
    if (i18n.resolvedLanguage !== "es") {
      return `${getGraphQLErrorMessage(error) ?? ""}${t("newPost.errorSuffix")}`;
    }
    const fields = getGraphQLErrors(error);
    if (fields.rateLimit) return t("errors.postRateLimit");
    return formatLegacyError(fields.body ?? getGraphQLErrorMessage(error), "es", t);
  }

  return (
    <>
      <Form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <Card
          fluid
          style={{ height: '100%' }}
        >
          <Card.Content>
            <Card.Header>
              <h3>{t("newPost.title")}</h3>
              {Boolean(error) && (
                <p
                  className='ui error'
                  style={{
                    fontSize: '1rem',
                    color: '#9f3a38',
                    fontWeight: '400',
                  }}
                >
                  {errorCopy()}
                </p>
              )}
            </Card.Header>

            <Card.Description style={{ marginTop: '1rem' }}>
              <Form.Field>
                <Form.TextArea
                  aria-label={t("newPost.placeholder")}
                  placeholder={t("newPost.placeholder")}
                  name='body'
                  onChange={(event) => setBody(event.target.value)}
                  value={body}
                  maxLength={MAX_POST_BODY_LENGTH}
                  error={Boolean(error)}
                />
                <div
                  style={{
                    marginTop: '0.5rem',
                    textAlign: 'right',
                    fontSize: '0.9rem',
                    color: body.length >= MAX_POST_BODY_LENGTH ? '#9f3a38' : '#6b6b6b',
                  }}
                >
                  {body.length}/{MAX_POST_BODY_LENGTH}
                </div>
              </Form.Field>
            </Card.Description>
          </Card.Content>

          <Card.Content
            extra
            textAlign='right'
            style={{ display: 'flex', justifyContent: 'end' }}
          >
            <Button
              type='submit'
              color='purple'
            >
              {t("actions.send")}
            </Button>
          </Card.Content>
        </Card>
      </Form>
    </>
  );
}
