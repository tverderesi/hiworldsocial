import { useMutation } from '@apollo/client/react';
import { Button, Form } from "./ui/controls";
import { Card } from "./ui/layout";
import { useTranslation } from 'react-i18next';

import { CREATE_POST_MUTATION } from '../util/GraphQL';
import { FETCH_POSTS_QUERY } from '../features/posts/feed-service';
import { getGraphQLErrorMessage } from '../util/errors';
import { useForm } from '../util/hooks';

const MAX_POST_BODY_LENGTH = 512;

export default function NewPost() {
  const { t } = useTranslation();
  const { onChange, onSubmit, values } = useForm(createPostCallback, {
    body: '',
  });

  const [createPost, { error }] = useMutation<any>(CREATE_POST_MUTATION, {
    variables: values,
    update(proxy, result) {
      console.log(result);
      const data: any = proxy.readQuery({ query: FETCH_POSTS_QUERY });
      const resultData = result.data as { createPost: any };
      proxy.writeQuery({
        query: FETCH_POSTS_QUERY,
        data: { getPosts: [resultData.createPost, ...data.getPosts] },
      });
      values.body = '';
    },
  });

  function createPostCallback() {
    createPost();
  }

  return (
    <>
      <Form onSubmit={onSubmit}>
        <Card
          fluid
          style={{ height: '100%' }}
        >
          <Card.Content>
            <Card.Header>
              <h3>{t("newPost.title")}</h3>
              {error && (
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
                  onChange={onChange}
                  value={values.body}
                  maxLength={MAX_POST_BODY_LENGTH}
                  error={Boolean(error)}
                />
                <div
                  style={{
                    marginTop: '0.5rem',
                    textAlign: 'right',
                    fontSize: '0.9rem',
                    color: values.body.length >= MAX_POST_BODY_LENGTH ? '#9f3a38' : '#6b6b6b',
                  }}
                >
                  {values.body.length}/{MAX_POST_BODY_LENGTH}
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
