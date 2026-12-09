import { Button, Form } from "../../../components/ui/controls";
import { Card } from "../../../components/ui/layout";
import { useTranslation } from 'react-i18next';

import { useFeed } from "../store";
import { MAX_POST_BODY_LENGTH } from "../entities/write";
import { getGraphQLErrorMessage } from "../../../util/errors";

export default function NewPost() {
  const { t } = useTranslation();
  const { createPost: { body, setBody, error, submit } } = useFeed();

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
                  {getGraphQLErrorMessage(error)}{t("newPost.errorSuffix")}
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
