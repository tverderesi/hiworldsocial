import { Button as TessellateButton } from "@tverderesi/tessellate/button";
import { Grid, GridColumn, Image } from "../components/ui/semantic-layout";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getPictureURL } from "../util/profilePictureDictionary";
import { profilePictureDictionary } from "../util/profilePictureDictionary";

export function ProfilePictureSelector({ value, onChange, update = false }: {
  value: string; onChange: (value: string) => void; update?: boolean;
}) {
  const { t } = useTranslation();
  const [loadingPic, setLoadingPic] = useState(true);

  return (
    <Grid
      style={{
        marginTop: "2rem",
      }}
      relaxed
      centered
      columns={8}
    >
      <Grid.Row>
        <h2
          style={{
            marginBottom: "2em",
            marginTop: "1em",
            width: "100%",

            textAlign: "center",
          }}
        >
          {t(update ? "profile.selectNewAvatar" : "profile.selectAvatar")}
        </h2>
      </Grid.Row>
      <Grid.Row>
        {profilePictureDictionary.map((item) => {
          return (
            <GridColumn
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                margin: "auto auto",
                marginBottom: "1.5rem",
              }}
              key={item.name}
              computer={2}
              tablet={2}
              mobile={4}
            >
              <TessellateButton unstyled className="hiworld-avatar-choice" aria-label={item.name}
                aria-pressed={value === item.name} onClick={() => onChange(item.name)}>
                <Image
                  src={getPictureURL(item.name)}
                  alt=""
                  circular
                  style={{
                    boxShadow:
                      value === item.name
                        ? "0 1px 3px 0 #9627ba,0 0 0 2px #9627ba"
                        : "",

                    background: loadingPic
                      ? "linear-gradient(90deg, #c9c9c9, #f4f4f4, #c9c9c9 )"
                      : "",

                    backgroundSize: loadingPic ? "400% 400%" : "",
                    animation: loadingPic
                      ? "gradientAnimation 1s ease infinite"
                      : "",
                  }}
                  size="small"
                  onLoad={() => {
                    setLoadingPic(false);
                  }}
                />
              </TessellateButton>
              <h4
                key={item.name}
                style={{
                  textTransform: "capitalize",
                  fontWeight: item.name === value ? "bold" : "200",
                  marginTop: ".5rem",
                }}
              >
                {item.name}
              </h4>
            </GridColumn>
          );
        })}
      </Grid.Row>
    </Grid>
  );
}
