import { EventEmitter } from "events";
import { ConnectionError } from "sequelize";
import makeWASocket from "libzapitu-rf";
import {
  cancelReconnect,
  getWbot,
  initWASocket,
  removeWbot
} from "../../libs/wbot";
import Whatsapp from "../../models/Whatsapp";
import {
  StaleBaileysSessionError,
  withActiveBaileysSession
} from "../../services/WbotServices/BaileysSessionService";
import { StartWhatsAppSession } from "../../services/WbotServices/StartWhatsAppSession";

jest.mock("libzapitu-rf", () => ({
  __esModule: true,
  default: jest.fn(),
  jidNormalizedUser: (jid: string) => jid,
  DisconnectReason: { loggedOut: 401 }
}));
jest.mock("libzapitu-rf/worker", () => jest.fn());
jest.mock("../../models/Whatsapp", () => ({ findOne: jest.fn() }));
jest.mock("../../models/Contact", () => ({}));
jest.mock("../../models/Ticket", () => ({}));
jest.mock("../../models/Message", () => ({}));
jest.mock("../../models/OutOfTicketMessages", () => ({}));
jest.mock("../../models/WhatsappLidMap", () => ({}));
jest.mock("../../services/TicketServices/ShowTicketService", () => jest.fn());
jest.mock("../../helpers/GetTicketWbot", () => jest.fn());
jest.mock("../../services/WbotServices/getJidOf", () => ({
  getJidOf: jest.fn()
}));
jest.mock("../../utils/logger", () => ({
  logger: { info: jest.fn(), error: jest.fn() },
  loggerBaileys: {}
}));
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ to: () => ({ emit: jest.fn() }) })
}));
jest.mock("../../helpers/authState", () => async () => ({ state: {} }));
jest.mock("../../helpers/CheckSettings", () => ({
  GetCompanySetting: async () => "disabled"
}));
jest.mock(
  "../../services/SettingServices/GetPublicSettingService",
  () => async () => "Ticketz"
);
jest.mock("../../services/WhatsappService/SocketSendWhatsappUpdate", () => ({
  sendWhatsappUpdate: jest.fn()
}));
jest.mock(
  "../../services/DecoupledDriverServices/DecoupledDriverServices",
  () => ({
    DecoupledDriverServices: {
      getInstance: () => ({ registerFunction: jest.fn() })
    }
  })
);
jest.mock("../../services/WbotServices/BaileysSessionService", () => ({
  withActiveBaileysSession: jest.fn(),
  StaleBaileysSessionError: class extends Error {}
}));
jest.mock("../../services/WbotServices/StartWhatsAppSession", () => ({
  StartWhatsAppSession: jest.fn()
}));

const whatsapp = {
  id: 80,
  companyId: 58,
  update: jest.fn()
} as unknown as Whatsapp;
const sessionId = "test-session";
const dbError = new ConnectionError(new Error("Connection terminated"));
const sessionWork = jest.mocked(withActiveBaileysSession);
const startSession = jest.mocked(StartWhatsAppSession);

const openSocket = async () => {
  jest.useRealTimers();
  const ev = new EventEmitter();
  const socket = {
    ev,
    ws: Object.assign(new EventEmitter(), { close: jest.fn() }),
    user: { id: "test@s.whatsapp.net" },
    end: jest.fn(),
    logout: jest.fn(),
    fetchAccountReachoutTimelock: jest.fn().mockResolvedValue(null),
    fetchNewChatMessageCap: jest.fn().mockResolvedValue(null)
  };
  const on = jest.spyOn(ev, "on");
  let socketCreated: () => void;
  const ready = new Promise<void>(resolve => {
    socketCreated = resolve;
  });
  jest.mocked(makeWASocket).mockImplementationOnce(() => {
    socketCreated();
    return socket as unknown as ReturnType<typeof makeWASocket>;
  });

  const opening = initWASocket(whatsapp, undefined, false, sessionId);
  await ready;
  const connectionUpdate = on.mock.calls.find(
    ([event]) => event === "connection.update"
  )[1];
  await connectionUpdate({ connection: "open" });
  await opening;
  jest.useFakeTimers();
  return { socket, connectionUpdate };
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(global, "fetch").mockResolvedValue({
    json: async () => [2, 3000, 0]
  } as Response);
  jest.mocked(Whatsapp.findOne).mockResolvedValue(whatsapp);
  jest.mocked(whatsapp.update).mockResolvedValue(whatsapp);
  sessionWork.mockImplementation(async (_id, _sessionId, work) =>
    work(whatsapp, undefined)
  );
  startSession.mockResolvedValue(undefined);
});

afterEach(async () => {
  cancelReconnect(sessionId);
  await removeWbot(whatsapp.id, false);
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it.skip("hides the closed socket and retries after database connection errors", async () => {
  const { socket, connectionUpdate } = await openSocket();
  expect(getWbot(whatsapp.id)).toBe(socket);
  sessionWork.mockRejectedValueOnce(dbError);
  startSession.mockRejectedValueOnce(dbError);

  const closing = connectionUpdate({ connection: "close" });
  expect(() => getWbot(whatsapp.id)).toThrow();
  await connectionUpdate({ connection: "close" });
  await closing;
  expect(socket.end).toHaveBeenCalledTimes(1);
  expect(socket.logout).not.toHaveBeenCalled();

  jest.advanceTimersByTime(2000);
  await Promise.resolve();
  expect(startSession).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(4000);
  await Promise.resolve();
  expect(startSession).toHaveBeenCalledTimes(2);
  expect(startSession).toHaveBeenLastCalledWith(
    whatsapp,
    whatsapp.companyId,
    true,
    sessionId
  );
  jest.advanceTimersByTime(30000);
  expect(startSession).toHaveBeenCalledTimes(2);
});

it.skip("does not reconnect a session that is no longer active", async () => {
  const { socket, connectionUpdate } = await openSocket();
  sessionWork.mockRejectedValueOnce(new StaleBaileysSessionError());

  await connectionUpdate({ connection: "close" });
  expect(socket.end).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(30000);
  expect(startSession).not.toHaveBeenCalled();
});
