import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import AdminEventForm from "../pages/AdminEventForm";

function renderForm(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin/events/new" element={<AdminEventForm />} />
        <Route path="/admin/events/:eventId/edit" element={<AdminEventForm />} />
        <Route path="/admin/events" element={<p>Admin list</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillForm(user) {
  await user.type(screen.getByLabelText("Title"), "Comedy Night");
  await user.type(screen.getByLabelText("Description"), "Laughs all night.");
  await user.type(screen.getByLabelText("Venue"), "KICC");
  await user.selectOptions(screen.getByLabelText("Category"), "Comedy");
  fireEvent.change(screen.getByLabelText("Date and time"), { target: { value: "2027-03-15T19:00" } });
  await user.type(screen.getByLabelText("Price (KES)"), "1200");
  await user.type(screen.getByLabelText("Total tickets"), "80");
}

describe("Admin event form", () => {
  it("creates an event and goes back to the list", async () => {
    let sent;
    server.use(
      http.post("*/events", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ id: "new1", ...sent, tickets_left: sent.total_tickets }, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderForm("/admin/events/new");

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Create event" }));

    expect(await screen.findByText("Admin list")).toBeInTheDocument();
    expect(sent).toEqual({
      title: "Comedy Night",
      description: "Laughs all night.",
      venue: "KICC",
      category: "Comedy",
      date: "2027-03-15T19:00:00",
      price: "1200.00",
      total_tickets: 80,
      image_url: null,
    });
  });

  it("shows errors and sends nothing when fields are missing", async () => {
    let called = false;
    server.use(
      http.post("*/events", () => {
        called = true;
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderForm("/admin/events/new");

    await user.click(screen.getByRole("button", { name: "Create event" }));

    expect(screen.getByText("Enter a title.")).toBeInTheDocument();
    expect(screen.getByText("Pick a date and time.")).toBeInTheDocument();
    expect(screen.getByText("Total tickets must be 1 or more.")).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it("clears a field's error once it is edited", async () => {
    const user = userEvent.setup();
    renderForm("/admin/events/new");

    await user.click(screen.getByRole("button", { name: "Create event" }));
    await user.type(screen.getByLabelText("Title"), "A");

    expect(screen.queryByText("Enter a title.")).not.toBeInTheDocument();
  });

  it("shows the backend's message when saving fails", async () => {
    server.use(
      http.post("*/events", () => HttpResponse.json({ detail: "Admin access required" }, { status: 403 })),
    );
    const user = userEvent.setup();
    renderForm("/admin/events/new");

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Create event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Admin access required");
    expect(screen.getByRole("button", { name: "Create event" })).toBeEnabled();
  });

  it("loads the event in edit mode and saves the changes", async () => {
    let sent;
    server.use(
      http.put("*/events/:eventId", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ id: "1", ...sent });
      }),
    );
    const user = userEvent.setup();
    renderForm("/admin/events/1/edit");

    const title = await screen.findByDisplayValue("Nairobi Jazz Night");
    await user.clear(title);
    await user.type(title, "Jazz Night Live");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Admin list")).toBeInTheDocument();
    expect(sent.title).toBe("Jazz Night Live");
  });

  it("says when the event to edit doesn't exist", async () => {
    renderForm("/admin/events/999/edit");

    expect(await screen.findByRole("alert")).toHaveTextContent("This event doesn't exist.");
  });
});