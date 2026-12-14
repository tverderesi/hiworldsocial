import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Button, Form, LanguageSelect } from "./controls";

describe("HiWorld UI SDK controls", () => {
  it("preserves the comment link, count and accessible name", () => {
    render(
      <MemoryRouter>
        <Button color="blue" icon="comment alternate" count={3}
          to="/posts/p1" tooltip="Comment on post" />
      </MemoryRouter>,
    );

    const link = screen.getByRole("link", { name: "Comment on post" });
    expect(link).toHaveAttribute("href", "/posts/p1");
    expect(link).toHaveClass("ui", "blue", "button");
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("keeps the textarea label and forwards native form submission", async () => {
    const user = userEvent.setup();
    const submit = vi.fn((event) => event.preventDefault());
    render(
      <Form onSubmit={submit}>
        <Form.TextArea aria-label="Message" name="body" maxLength={4} />
        <Button type="submit" color="purple">Send</Button>
      </Form>,
    );

    const field = screen.getByRole("textbox", { name: "Message" });
    await user.type(field, "Hello");
    expect(field).toHaveValue("Hell");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(submit).toHaveBeenCalledOnce();
  });

  it("preserves Semantic markup, labels and described-by through Tessellate Field", () => {
    render(
      <Form>
        <Form.Input id="reset-email" label="E-mail" aria-describedby="email-help" error type="email" />
        <p id="email-help">Use your account address.</p>
        <Form.TextArea id="message" aria-label="Message" error className="post-editor" />
      </Form>,
    );

    const email = screen.getByRole("textbox", { name: "E-mail" });
    expect(email).toHaveAttribute("id", "reset-email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Use your account address.");
    expect(email.parentElement).toHaveClass("ui input", { exact: true });
    expect(email.closest(".field")).toHaveClass("field error", { exact: true });
    const message = screen.getByRole("textbox", { name: "Message" });
    expect(message).toHaveAttribute("id", "message");
    expect(message).toHaveAttribute("rows", "3");
    expect(message).toHaveAttribute("aria-invalid", "true");
    expect(message.parentElement).toHaveClass("field error post-editor", { exact: true });
  });

  it("opens and dismisses the language picker from the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <LanguageSelect label="Language" value="en" onChange={vi.fn()} options={[
        { value: "en", text: "English" },
        { value: "pt", text: "Portuguese" },
      ]} />,
    );

    const picker = screen.getByRole("combobox", { name: "Language" });
    expect(picker).toHaveTextContent("English");
    await user.tab();
    await waitFor(() => expect(picker).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("option", { name: "Portuguese" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(picker).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(picker).toHaveFocus());
  });
});
