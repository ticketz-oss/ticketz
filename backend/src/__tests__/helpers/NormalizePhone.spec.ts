import normalizePhone, {
  getPhoneLookupCandidates,
  isBrazilianLocalNumber,
  normalizeContactStoragePhone
} from "../../helpers/NormalizePhone";

describe("normalizePhone", () => {
  it("keeps non-Brazilian numbers unchanged for phone and wphone", () => {
    const result = normalizePhone("+1 (415) 555-2671");

    expect(result).toEqual({
      phone: "14155552671",
      wphone: "14155552671"
    });
  });

  it("keeps Brazilian 13-digit mobile phone and wphone for DDD starting with 1 or 2", () => {
    const result = normalizePhone("5511987654321");

    expect(result).toEqual({
      phone: "5511987654321",
      wphone: "5511987654321"
    });
  });

  it("converts Brazilian 13-digit mobile wphone to 12 digits for DDD starting with 3 to 9", () => {
    const result = normalizePhone("5531987654321");

    expect(result).toEqual({
      phone: "5531987654321",
      wphone: "553187654321"
    });
  });

  it("keeps Brazilian 13-digit mobile phone and wphone when digit after ninth is below 6", () => {
    const result = normalizePhone("5531945678901");

    expect(result).toEqual({
      phone: "5531945678901",
      wphone: "5531945678901"
    });
  });

  it("converts Brazilian 12-digit mobile into 13-digit phone and keeps wphone for DDD starting with 1 or 2", () => {
    const result = normalizePhone("551187654321");

    expect(result).toEqual({
      phone: "5511987654321",
      wphone: "5511987654321"
    });
  });

  it("converts Brazilian 12-digit mobile into 13-digit phone and 12-digit wphone for DDD starting with 3 to 9", () => {
    const result = normalizePhone("553187654321");

    expect(result).toEqual({
      phone: "5531987654321",
      wphone: "553187654321"
    });
  });

  it("keeps Brazilian 12-digit landline unchanged", () => {
    const result = normalizePhone("553123456789");

    expect(result).toEqual({
      phone: "553123456789",
      wphone: "553123456789"
    });
  });
});

describe("Brazilian missing DDI helpers", () => {
  it("detects 10 and 11-digit Brazilian local numbers without DDI 55", () => {
    expect(isBrazilianLocalNumber("44998599803")).toBe(true);
    expect(isBrazilianLocalNumber("(44) 99859-9803")).toBe(true);
    expect(isBrazilianLocalNumber("044998599803")).toBe(true);
    expect(isBrazilianLocalNumber("4430124516")).toBe(true);
  });

  it("does not treat foreign numbers or DDI 55 numbers as missing DDI", () => {
    expect(isBrazilianLocalNumber("5544998599803")).toBe(false);
    expect(isBrazilianLocalNumber("+1 (415) 555-2671")).toBe(false);
    expect(isBrazilianLocalNumber("12134098546")).toBe(false);
    expect(isBrazilianLocalNumber("595984519935")).toBe(false);
  });

  it("builds ordered lookup candidates including canonical DDI 55 variants", () => {
    expect(getPhoneLookupCandidates("44998599803")).toEqual([
      "5544998599803",
      "554498599803",
      "44998599803"
    ]);
    expect(getPhoneLookupCandidates("5544998599803")).toEqual([
      "5544998599803",
      "554498599803"
    ]);
  });

  it("normalizes canonical storage numbers without mutating foreign numbers", () => {
    expect(normalizeContactStoragePhone("(44) 99859-9803")).toBe(
      "5544998599803"
    );
    expect(normalizeContactStoragePhone("4498599803")).toBe("5544998599803");
    expect(normalizeContactStoragePhone("+1 (415) 555-2671")).toBe(
      "14155552671"
    );
  });
});
