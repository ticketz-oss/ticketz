import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor
} from "@testing-library/react";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import AnnouncementCard from "../AnnouncementCard";
import AnnouncementModal from "../AnnouncementModal";
import { SocketContext } from "../../context/Socket/SocketContext";
import AnnouncementsPopover from "./index";

jest.mock("../../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn()
}));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("../../translate/i18n", () => ({ i18n: { t: key => key } }));
jest.mock("../../services/config", () => ({}));

const summary = { id: 15, title: "Update", priority: 1, isRead: false };
const detail = {
  ...summary,
  content: "## Notes\n**News**\n[Help](https://example.org)",
  mediaName: "notes.pdf",
  footer: "Thanks",
  actionButtons: [{ label: "Go", url: "https://example.org" }]
};
beforeEach(() => {
  jest.clearAllMocks();
});

test("keeps legacy text literal and never embeds untrusted images or links", () => {
  const text = "<b>Legacy</b>\n**Heading**";
  const { container, rerender } = render(
    <AnnouncementCard record={{ text }} />
  );
  expect(container.textContent).toContain(text);
  expect(container.innerHTML).toContain("&lt;b&gt;Legacy&lt;/b&gt;");
  rerender(
    <AnnouncementCard
      record={{
        content:
          "<script>bad()</script>\n![x](https://example.org)\n[x](javascript:alert(1))",
        actionButtons: [{ label: "invalid", url: "https://user@example.org" }]
      }}
    />
  );
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
  expect(container.innerHTML).not.toContain("<script>");
  expect(api.get).not.toHaveBeenCalled();
});

test("fetches only on open, keeps the dialog after failure, revalidates the badge on socket events", async () => {
  const events = {};
  const socket = {
    on: (key, fn) => {
      events[key] = fn;
    },
    disconnect: jest.fn()
  };
  let read = false;
  api.get.mockImplementation(async url => ({
    data: url.endsWith("/feed")
      ? {
          records: [{ ...summary, isRead: read }],
          count: 1,
          unreadCount: read ? 0 : 1
        }
      : detail
  }));
  api.post.mockRejectedValueOnce(new Error("offline"));
  render(
    <SocketContext.Provider value={{ GetSocket: () => socket }}>
      <AnnouncementsPopover />
    </SocketContext.Provider>
  );
  await screen.findByText("1");
  expect(api.get).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "announcements.title" }));
  fireEvent.click(await screen.findByText("Update"));
  expect((await screen.findByText("News")).tagName).toBe("STRONG");
  expect(screen.getByText("Help").getAttribute("rel")).toContain("noopener");
  expect(screen.getByText(/notes.pdf/)).toBeTruthy();
  expect(api.get.mock.calls.some(([url]) => url.endsWith("/download"))).toBe(
    false
  );
  expect(api.post).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("announcements.dialog.buttons.markAsRead"));
  await waitFor(() => expect(toastError).toHaveBeenCalled());
  expect(screen.getByRole("dialog")).toBeTruthy();
  read = true;
  act(() => events["announcement-read"]());
  await waitFor(() =>
    expect(
      screen.queryByText("announcements.dialog.buttons.markAsRead")
    ).toBeNull()
  );
  expect(screen.queryByText("1")).toBeNull();
});

test("edits legacy plain text without enabling Markdown or clearing attachments", async () => {
  const close = jest.fn();
  const reload = jest.fn();
  api.get.mockResolvedValue({
    data: {
      ...summary,
      content: null,
      text: "**plain**",
      status: false,
      targetAudience: "all",
      mediaName: "kept.pdf"
    }
  });
  api.put.mockResolvedValue({ data: {} });
  render(
    <AnnouncementModal
      open
      announcementId={15}
      onClose={close}
      reload={reload}
    />
  );
  await screen.findByDisplayValue("**plain**");
  fireEvent.click(screen.getByText("announcements.dialog.buttons.edit"));
  await waitFor(() => expect(close).toHaveBeenCalled());
  const payload = JSON.parse(api.put.mock.calls[0][1].get("data"));
  expect(payload).toMatchObject({
    content: null,
    text: "**plain**",
    status: false
  });
  expect(payload.removeAttachment).toBeUndefined();
  expect(reload).toHaveBeenCalled();
});
