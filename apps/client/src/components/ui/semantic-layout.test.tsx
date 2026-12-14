import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card, Container, Grid, Image, Loader, Message } from "./semantic-layout";

describe("HiWorld’s Semantic layout adapter", () => {
  it("preserves grid breakpoints, card slots and portrait classes", () => {
    render(
      <Container data-testid="container">
        <Grid stackable columns={2} data-testid="grid">
          <Grid.Row>
            <Grid.Column computer={10} tablet={12} mobile={16} data-testid="column">
              <Card fluid data-testid="card">
                <Card.Content extra textAlign="right" data-testid="content">
                  <Card.Header>Fixture post</Card.Header>
                  <Image avatar circular size="mini" alt="Fixture portrait" src="/fixture.png" />
                </Card.Content>
              </Card>
            </Grid.Column>
          </Grid.Row>
        </Grid>
      </Container>,
    );

    expect(screen.getByTestId("container")).toHaveClass("ui container", { exact: true });
    expect(screen.getByTestId("grid")).toHaveClass("ui two column stackable grid", { exact: true });
    expect(screen.getByTestId("column")).toHaveClass("ten wide computer twelve wide tablet sixteen wide mobile column", { exact: true });
    expect(screen.getByTestId("card")).toHaveClass("ui fluid card", { exact: true });
    expect(screen.getByTestId("content")).toHaveClass("extra right aligned content", { exact: true });
    expect(screen.getByText("Fixture post")).toHaveClass("header");
    expect(screen.getByRole("img", { name: "Fixture portrait" })).toHaveClass("ui mini avatar circular image", { exact: true });
  });

  it("keeps loading and success messages exposed as statuses", () => {
    const { rerender } = render(<Loader />);
    expect(screen.getByRole("status")).toHaveClass("ui active loader");
    rerender(<Message positive><Message.Header>Link sent</Message.Header></Message>);
    expect(screen.getByRole("status")).toHaveClass("ui positive message");
    expect(screen.getByRole("status")).toHaveTextContent("Link sent");
  });
});
