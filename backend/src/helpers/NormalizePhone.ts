export interface NormalizedWhatsAppPhone {
  phone: string;
  wphone: string;
}

const BR_LOCAL_11_REGEX = /^[1-9][1-9]9[6-9]\d{7}$/;
const BR_LOCAL_10_REGEX = /^[1-9][1-9][2-9]\d{7}$/;

const stripNonDigits = (value: string): string =>
  (value || "").replace(/\D/g, "");

const stripBrazilianTrunkZero = (digits: string): string => {
  if (
    digits.startsWith("0") &&
    (digits.length === 11 || digits.length === 12)
  ) {
    const candidate = digits.slice(1);
    if (
      BR_LOCAL_11_REGEX.test(candidate) ||
      BR_LOCAL_10_REGEX.test(candidate)
    ) {
      return candidate;
    }
  }
  return digits;
};

/**
 * Checks whether an input looks like a Brazilian phone number missing DDI 55.
 * Explicit non-BR international inputs prefixed with "+" are left untouched.
 */
export function isBrazilianLocalNumber(phoneInput: string): boolean {
  const trimmed = (phoneInput || "").trim();
  if (!trimmed || trimmed.includes("@")) return false;
  if (trimmed.startsWith("+") && !trimmed.startsWith("+55")) {
    return false;
  }

  const digits = stripBrazilianTrunkZero(stripNonDigits(trimmed));
  if (!digits || digits.startsWith("55")) {
    return false;
  }

  return BR_LOCAL_11_REGEX.test(digits) || BR_LOCAL_10_REGEX.test(digits);
}

/**
 * Returns candidate digit strings (canonical first) for DB and WhatsApp lookups.
 */
export function getPhoneLookupCandidates(phoneInput: string): string[] {
  const trimmed = (phoneInput || "").trim();
  if (!trimmed || trimmed.includes("@")) {
    return trimmed ? [trimmed] : [];
  }

  const rawDigits = stripNonDigits(trimmed);
  if (!rawDigits) return [];

  const candidates: string[] = [];
  const add = (value?: string) => {
    if (value && !candidates.includes(value)) {
      candidates.push(value);
    }
  };

  if (isBrazilianLocalNumber(trimmed)) {
    const localDigits = stripBrazilianTrunkZero(rawDigits);
    const withDdi = normalizePhone(`55${localDigits}`);
    add(withDdi.phone);
    add(withDdi.wphone);
    add(`55${localDigits}`);
    add(localDigits);
    add(rawDigits);
    return candidates;
  }

  const normalized = normalizePhone(rawDigits);
  add(normalized.phone);
  add(normalized.wphone);
  add(rawDigits);
  return candidates;
}

/**
 * Returns canonical digit storage format, adding DDI 55 for BR local inputs.
 */
export function normalizeContactStoragePhone(phoneInput: string): string {
  const trimmed = (phoneInput || "").trim();
  if (!trimmed || trimmed.includes("@")) return trimmed;

  const rawDigits = stripNonDigits(trimmed);
  if (!rawDigits) return "";

  if (isBrazilianLocalNumber(trimmed)) {
    const localDigits = stripBrazilianTrunkZero(rawDigits);
    return normalizePhone(`55${localDigits}`).phone;
  }

  return normalizePhone(rawDigits).phone;
}

export default function normalizePhone(
  phoneNumber: string
): NormalizedWhatsAppPhone {
  const digits = phoneNumber.replace(/\D/g, "");

  if (!digits.startsWith("55")) {
    return {
      phone: digits,
      wphone: digits
    };
  }

  let phone = digits;

  if (phone.length === 12 && /[6-9]/.test(phone[4])) {
    phone = `${phone.slice(0, 4)}9${phone.slice(4)}`;
  }

  const isBrazilianCellNumber =
    phone.startsWith("55") && phone.length === 13 && phone[4] === "9";

  if (!isBrazilianCellNumber) {
    return {
      phone,
      wphone: phone
    };
  }

  const dddFirstDigit = phone[2];
  const digitAfterNinth = Number(phone[5]);
  const shouldKeepNinthDigitInWphone =
    ["1", "2"].includes(dddFirstDigit) || digitAfterNinth < 6;

  return {
    phone,
    wphone: shouldKeepNinthDigitInWphone
      ? phone
      : `${phone.slice(0, 4)}${phone.slice(5)}`
  };
}
