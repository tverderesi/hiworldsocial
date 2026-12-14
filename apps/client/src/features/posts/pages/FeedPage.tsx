import { useContext } from "react";
import { Card, Container, Grid } from "../../../components/ui/semantic-layout";
import { useTranslation } from "react-i18next";
import Ad from "../../../components/Ad";
import NewPost from "../components/new-post";
import PostCard from "../components/post-card";
import { AuthContext } from "../../../context/auth";
import { FeedProvider, useFeed } from "../store";
import { Outlet } from "react-router-dom";

function FeedContent() {
  const { t } = useTranslation();
  const { loading, posts } = useFeed();
  const { user } = useContext(AuthContext);

  return (
    <Container>
      <Grid columns={3} stackable>
        <Grid.Row style={{ margin: "1rem 0" }}>
          <h1 className="page-title">{t("home.recentPosts")}</h1>
        </Grid.Row>
        <Outlet />
        <Grid.Row>
          <Grid.Column style={{ marginBottom: "2rem" }}>
            {user ? <NewPost /> : <Ad />}
          </Grid.Column>

          {loading ? (
            <Grid.Column style={{ marginBottom: "2rem" }}>
              <Card
                fluid
                style={{
                  display: "flex",
                  flexDirection: "row",
                  height: "100%",
                  justifyContent: "center",
                  alignItems: "center",
                  marginLeft: "auto",
                  marginRight: "auto",
                  textAlign: "center",
                  verticalAlign: "center",
                }}
              >
                <h2 style={{ width: "100%" }}>
                  {t("home.loadingPosts")}
                  <img
                    src="spinner.svg"
                    alt=""
                    height={24}
                    style={{
                      position: "relative",
                      top: ".25rem",
                      left: "1rem",
                    }}
                  />
                </h2>
              </Card>
            </Grid.Column>
          ) : (
            posts &&
            posts.map((post) => (
              <Grid.Column style={{ marginBottom: "2rem" }} key={post.id}>
                <PostCard post={post} />
              </Grid.Column>
            ))
          )}
        </Grid.Row>
      </Grid>
    </Container>
  );
}

export function FeedPage() {
  return <FeedProvider><FeedContent /></FeedProvider>;
}
