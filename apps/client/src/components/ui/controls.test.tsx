import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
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

  it("keeps slotted actions as real links without button-only attributes", async () => {
    const user = userEvent.setup();
    const activate = vi.fn((event) => event.preventDefault());
    render(
      <MemoryRouter>
        <Button to="/posts/p1" count={0} icon="comment alternate" tooltip="Comment" onClick={activate} />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Comment" });
    expect(link).toHaveAttribute("href", "/posts/p1");
    expect(link).not.toHaveAttribute("type");
    expect(link).not.toHaveAttribute("data-intent");
    expect(link).toHaveClass("ui icon button", { exact: true });
    expect(screen.getByText("0")).toBeVisible();
    await user.tab();
    expect(link).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Comment");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(link).toHaveFocus();
    await user.keyboard(" ");
    expect(activate).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(activate).toHaveBeenCalledOnce();
  });

  it("does not allow disabled actions to fire or default buttons to submit", async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    const submit = vi.fn((event) => event.preventDefault());
    render(
      <Form onSubmit={submit}>
        <Button onClick={press} disabled>Unavailable</Button>
        <Button onClick={press}>Open</Button>
        <Button type="submit">Save</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Unavailable" }));
    expect(press).not.toHaveBeenCalled();
    const open = screen.getByRole("button", { name: "Open" });
    expect(open).toHaveAttribute("type", "button");
    expect(open).not.toHaveAttribute("data-intent");
    await user.click(open);
    expect(press).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submit).toHaveBeenCalledOnce();
  });

  it("keeps the textarea label and forwards native form submission", async () => {
    const user = userEvent.setup();
    const submit = vi.fn((event) => event.preventDefault());
    render(
      <Form onSubmit={submit}>
        <Form.TextArea aria-label="Message" name="body" maxLength={5} />
        <Button type="submit" color="purple">Send</Button>
      </Form>,
    );

    const field = screen.getByRole("textbox", { name: "Message" });
    await user.type(field, "Hi{Enter}all");
    expect(field).toHaveValue("Hi\nal");
    expect(submit).not.toHaveBeenCalled();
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

  it("keeps a controlled labeled input keyboard-editable and submits its native name and value", async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    function ControlledForm() {
      const [value, setValue] = useState("");
      return (
        <Form onSubmit={(event) => {
          event.preventDefault();
          submit(new FormData(event.currentTarget).get("fixture-email"));
        }}>
          <Form.Input label="Fixture email" type="email" name="fixture-email" required
            value={value} onChange={(event) => setValue(event.currentTarget.value)} />
          <Button type="submit">Send</Button>
        </Form>
      );
    }
    render(<ControlledForm />);

    const input = screen.getByRole("textbox", { name: "Fixture email" });
    expect(input).toBeRequired();
    await user.click(screen.getByText("Fixture email"));
    expect(input).toHaveFocus();
    await user.keyboard("fixture@example.test{Enter}");
    expect(input).toHaveValue("fixture@example.test");
    expect(submit).toHaveBeenCalledExactlyOnceWith("fixture@example.test");
  });

  it("opens and dismisses the language picker from the keyboard", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <LanguageSelect label="Language" name="preferredLanguage" value="en" onChange={change} options={[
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
    expect(change).not.toHaveBeenCalled();
    expect(picker).toHaveTextContent("English");
    expect(document.querySelector('[name="preferredLanguage"]')).toHaveValue("en");
    await user.keyboard("{ArrowDown}{End}{Enter}");
    expect(change).toHaveBeenCalledExactlyOnceWith("pt");
  });
});
