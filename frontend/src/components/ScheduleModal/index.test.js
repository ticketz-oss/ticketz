import React from "react";
import "@testing-library/jest-dom";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ScheduleModal from "./index";
import { AuthContext } from "../../context/Auth/AuthContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";

jest.mock("../../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn()
}));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("react-toastify", () => ({ toast: { success: jest.fn() } }));
jest.mock("../../translate/i18n", () => ({
  i18n: { t: key => key }
}));

const renderModal = props =>
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { id: 1 } }}>
        <ScheduleModal open onClose={jest.fn()} {...props} />
      </AuthContext.Provider>
    </MemoryRouter>
  );

beforeEach(() => {
  jest.clearAllMocks();
  api.post.mockResolvedValue({});
  api.put.mockResolvedValue({});
});

test("preselects a supplied contact and submits a different search result", async () => {
  api.get.mockImplementation(url => {
    if (url === "/contacts/9") {
      return Promise.resolve({ data: { id: 9, name: "Original" } });
    }
    return Promise.resolve({
      data: {
        contacts: [{ id: 2, name: "Other", number: "123" }],
        hasMore: false
      }
    });
  });
  renderModal({ contactId: 9 });
  const input = screen.getByLabelText("common.contact");
  await waitFor(() => expect(input).toHaveValue("Original"));
  fireEvent.change(input, { target: { value: "Other" } });
  fireEvent.click(await screen.findByText("Other - 123"));
  fireEvent.change(screen.getByRole("textbox", { name: "" }), {
    target: { value: "Test message" }
  });
  fireEvent.click(screen.getByText("scheduleModal.buttons.okAdd"));

  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith(
      "/schedules",
      expect.objectContaining({ contactId: 2, body: "Test message" })
    )
  );
  expect(api.get).not.toHaveBeenCalledWith("/contacts/list", expect.anything());
});

test("preserves the contact when editing an existing schedule", async () => {
  api.get.mockResolvedValue({
    data: {
      id: 10,
      contactId: 9,
      contact: { id: 9, name: "Original" },
      body: "Existing message",
      sendAt: "2030-01-01T10:00:00",
      sentAt: null
    }
  });
  renderModal({ scheduleId: 10 });
  const input = screen.getByLabelText("common.contact");
  await waitFor(() => expect(input).toHaveValue("Original"));
  fireEvent.click(screen.getByText("scheduleModal.buttons.okEdit"));
  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith(
      "/schedules/10",
      expect.objectContaining({ contactId: 9, body: "Existing message" })
    )
  );
});

test("clears the selection on close and reopen", async () => {
  api.get.mockResolvedValue({ data: { id: 9, name: "Original" } });
  const onClose = jest.fn();
  const { rerender } = renderModal({ contactId: 9, onClose });
  await waitFor(() =>
    expect(screen.getByLabelText("common.contact")).toHaveValue("Original")
  );
  fireEvent.click(screen.getByText("scheduleModal.buttons.cancel"));
  expect(onClose).toHaveBeenCalled();

  rerender(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { id: 1 } }}>
        <ScheduleModal open={false} onClose={onClose} contactId={9} />
      </AuthContext.Provider>
    </MemoryRouter>
  );
  rerender(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { id: 1 } }}>
        <ScheduleModal open onClose={onClose} />
      </AuthContext.Provider>
    </MemoryRouter>
  );
  await waitFor(() =>
    expect(screen.getByLabelText("common.contact")).toHaveValue("")
  );
});

test("clearing the contact prevents submission with the old contact id", async () => {
  api.get.mockResolvedValue({ data: { id: 9, name: "Original" } });
  renderModal({ contactId: 9 });
  await waitFor(() =>
    expect(screen.getByLabelText("common.contact")).toHaveValue("Original")
  );
  fireEvent.click(
    within(screen.getAllByRole("combobox")[0]).getByTitle("Clear")
  );
  fireEvent.change(screen.getByRole("textbox", { name: "" }), {
    target: { value: "Test message" }
  });
  fireEvent.click(
    screen.getByRole("button", { name: "scheduleModal.buttons.okAdd" })
  );
  await act(async () => new Promise(resolve => setTimeout(resolve, 500)));
  expect(api.post).not.toHaveBeenCalled();
});

test("ignores an earlier preselection response after switching contacts", async () => {
  let resolveFirst;
  api.get
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveFirst = resolve;
        })
    )
    .mockResolvedValueOnce({ data: { id: 2, name: "New" } });
  const { rerender } = renderModal({ contactId: 1 });
  rerender(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { id: 1 } }}>
        <ScheduleModal open onClose={jest.fn()} contactId={2} />
      </AuthContext.Provider>
    </MemoryRouter>
  );
  await waitFor(() =>
    expect(screen.getByLabelText("common.contact")).toHaveValue("New")
  );
  await act(async () => resolveFirst({ data: { id: 1, name: "Old" } }));
  expect(screen.getByLabelText("common.contact")).toHaveValue("New");
});

test("surfaces preselection failures and prevents saving stale data", async () => {
  const error = new Error("Contact lookup failed");
  api.get.mockRejectedValue(error);
  renderModal({ contactId: 9 });
  await waitFor(() => expect(toastError).toHaveBeenCalledWith(error));
  expect(
    screen.getByRole("button", { name: "scheduleModal.buttons.okAdd" })
  ).toBeDisabled();
});
