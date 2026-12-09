import moment from "moment";
import { Outlet, useNavigate, useParams } from "react-router-dom";
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import spinner from "../../../atoms/3-dots-bounce.svg";
import { Grid, Container, Card } from "../../../components/ui/layout";
import { LikeButton } from "../../../atoms/LikeButton";
import Comments from "../../../components/Comments";
import { DELETE_POST } from "../../../util/GraphQL";
import { PostProvider, usePost } from "../store";
import { AuthContext } from "../../../context/auth";
import { LikeLine } from "../../../atoms/LikeLine";
import { DeleteButton } from "../../../atoms/DeleteButton";
import { getPictureURL } from "../../../util/profilePictureDictionary";
import { LikePictures } from "../../../atoms/LikePictures";
import { PostProfileLink } from "../../../components/PostProfileLink";

function PostContent() {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const { loading, post } = usePost();

  const authorAvatar = post && (
    <img
      src={getPictureURL(post.profilePicture)}
      alt={post.username}
      className="BigPicture"
      style={{ borderRadius: "50%" }}
    />
  );

  return (
    <Container
      style={{
        margin: "5vh auto ",
      }}
    >
      <Outlet />
      {loading ? (
        <h2
          style={{ width: "100%", display: "flex", justifyContent: "center" }}
        >
          {t("singlePost.loading")}{" "}
          <img
            src={spinner}
            style={{ position: "relative", top: ".5rem", left: ".5rem" }}
            alt="..."
          />
        </h2>
      ) : (
        <Card fluid={true}>
          {!post && (
            <h2
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
                padding: "3rem",
              }}
            >
              {t("singlePost.notFound")}
            </h2>
          )}
          {post && (
            <Grid
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "start",
                padding: "3%",
              }}
            >
              <Grid.Row
                className="content"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginLeft: "3rem",
                  marginRight: "3rem",
                  borderBottom: "1px solid rgba(34,36,38,.15)",
                  margin: "0 1rem",
                }}
              >
                <Grid.Column
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0",
                    width: "auto",
                  }}
                >
                  {post.ownerId ? (
                    <PostProfileLink postId={post.id} username={post.username} ownerId={post.ownerId}>
                      {authorAvatar}
                    </PostProfileLink>
                  ) : authorAvatar}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      marginLeft: "1rem",
                    }}
                  >
                    <Card.Header className="ui title">
                      {post.username}
                    </Card.Header>
                    <Card.Meta>{moment(post.createdAt).fromNow()}</Card.Meta>
                  </div>
                </Grid.Column>
                <Grid.Column
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    padding: "0",
                    width: "auto",
                  }}
                >
                  <LikeButton post={post} user={user} showLabel={false} />
                  <DeleteButton
                    user={user}
                    ownerId={post.ownerId}
                    onDeleted={() => navigate("/", { replace: true })}
                    mutation={DELETE_POST}
                    postId={post.id}
                    basic
                  />
                </Grid.Column>
              </Grid.Row>
              <Grid.Row style={{ marginTop: "2rem" }}>
                <Grid.Column
                  className="ui bottom left popup fakepopup transition visible post-style"
                  computer={8}
                  mobile={16}
                >
                  <div className="content">{post.body}</div>
                </Grid.Column>
                <Grid.Column computer={8} mobile={16}>
                  <Grid.Row style={{ display: "flex", alignItems: "center" }}>
                    <LikePictures post={post} />
                    <LikeLine post={post} user={user} />
                  </Grid.Row>
                  <Comments
                    commentCount={post.commentCount}
                    comments={post.comments}
                    id={post.id}
                    user={user}
                  />
                </Grid.Column>
              </Grid.Row>
            </Grid>
          )}
        </Card>
      )}
    </Container>
  );
}

export function PostPage() {
  const { id } = useParams();
  return <PostProvider postId={id}><PostContent /></PostProvider>;
}
