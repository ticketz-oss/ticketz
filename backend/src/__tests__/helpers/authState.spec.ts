import authState from "../../helpers/authState";
import BaileysSession from "../../models/BaileysSession";
import BaileysSessionKey from "../../models/BaileysSessionKey";
import Whatsapp from "../../models/Whatsapp";
import {
  withActiveBaileysSession,
  withActiveBaileysSessionRead
} from "../../services/WbotServices/BaileysSessionService";

jest.mock("../../models/BaileysSession", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    update: jest.fn()
  }
}));

jest.mock("../../models/BaileysSessionKey", () => ({
  __esModule: true,
  default: {
    findAll: jest.fn(),
    bulkCreate: jest.fn(),
    destroy: jest.fn()
  }
}));

jest.mock("../../services/WbotServices/BaileysSessionService", () => {
  class StaleBaileysSessionError extends Error {
    constructor() {
      super("Baileys session is no longer active");
    }
  }
  return {
    __esModule: true,
    StaleBaileysSessionError,
    withActiveBaileysSession: jest.fn(),
    withActiveBaileysSessionRead: jest.fn()
  };
});

describe("authState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (BaileysSession.findOne as jest.Mock).mockResolvedValue({
      id: "sess-1",
      whatsappId: 1,
      credentials: null
    });
  });

  it("caps concurrent keys.get operations and skips LOCK.UPDATE transactions", async () => {
    let inFlight = 0;
    let maxInFlight = 0;

    (withActiveBaileysSessionRead as jest.Mock).mockImplementation(
      async (_whatsappId, _sessionId, work) => {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise(resolve => setTimeout(resolve, 10));
        try {
          return await work({ id: 1 } as Whatsapp);
        } finally {
          inFlight -= 1;
        }
      }
    );

    (BaileysSessionKey.findAll as jest.Mock).mockResolvedValue([]);

    const { state } = await authState(
      { id: 1 } as Whatsapp,
      "sess-1",
      () => true
    );

    const empty = await state.keys.get("session", []);
    expect(empty).toEqual({});
    expect(withActiveBaileysSessionRead).not.toHaveBeenCalled();

    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        state.keys.get("session", [`key-${i}`])
      )
    );

    expect(withActiveBaileysSession).not.toHaveBeenCalled();
    expect(withActiveBaileysSessionRead).toHaveBeenCalledTimes(20);
    expect(maxInFlight).toBeLessThanOrEqual(4);
  });

  it("batches keys.set upserts and deletes inside a single fenced transaction", async () => {
    const fakeTx = { id: "tx-1" };
    (withActiveBaileysSession as jest.Mock).mockImplementation(
      async (_whatsappId, _sessionId, work) => work({ id: 1 } as Whatsapp, fakeTx)
    );
    (BaileysSessionKey.bulkCreate as jest.Mock).mockResolvedValue([]);
    (BaileysSessionKey.destroy as jest.Mock).mockResolvedValue(1);

    const { state } = await authState(
      { id: 1 } as Whatsapp,
      "sess-1",
      () => true
    );

    await state.keys.set({});
    expect(withActiveBaileysSession).not.toHaveBeenCalled();

    await state.keys.set({
      session: {
        "a@lid": { test: 1 } as unknown as never,
        "b@lid": { test: 2 } as unknown as never,
        "c@lid": null
      }
    });

    expect(withActiveBaileysSession).toHaveBeenCalledTimes(1);
    expect(BaileysSessionKey.bulkCreate).toHaveBeenCalledTimes(1);
    expect(BaileysSessionKey.bulkCreate).toHaveBeenCalledWith(
      [
        {
          sessionId: "sess-1",
          type: "session",
          key: "a@lid",
          value: JSON.stringify({ test: 1 })
        },
        {
          sessionId: "sess-1",
          type: "session",
          key: "b@lid",
          value: JSON.stringify({ test: 2 })
        }
      ],
      { updateOnDuplicate: ["value"], transaction: fakeTx }
    );
    expect(BaileysSessionKey.destroy).toHaveBeenCalledTimes(1);
  });
});
