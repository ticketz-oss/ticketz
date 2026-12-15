const BR_LOCAL_11_REGEX = /^[1-9][1-9]9[6-9]\d{7}$/;
const BR_LOCAL_10_REGEX = /^[1-9][1-9][2-9]\d{7}$/;

const stripBrazilianTrunkZero = (digits: string): string => {
  if (digits.startsWith("0") && (digits.length === 11 || digits.length === 12)) {
    const candidate = digits.slice(1);
    if (BR_LOCAL_11_REGEX.test(candidate) || BR_LOCAL_10_REGEX.test(candidate)) {
      return candidate;
    }
  }
  return digits;
};

/**
 * Checks whether a manual phone input is a Brazilian DDD+number missing DDI 55.
 * Keeps explicit non-Brazilian "+" inputs (e.g. "+1 415 555 2671") untouched.
 */
export const isBrazilianLocalPhoneInput = (rawInput?: string): boolean => {
  const trimmed = (rawInput || "").trim();
  if (!trimmed || trimmed.includes("@")) return false;
  if (trimmed.startsWith("+") && !trimmed.startsWith("+55")) return false;

  const digits = stripBrazilianTrunkZero(trimmed.replace(/\D/g, ""));
  if (!digits || digits.startsWith("55")) return false;

  return BR_LOCAL_11_REGEX.test(digits) || BR_LOCAL_10_REGEX.test(digits);
};

/**
 * Normalizes a manual phone input to send to backend endpoints, automatically
 * prepending DDI 55 when a Brazilian local DDD+number is typed without country code.
 */
export const normalizeOutgoingPhoneInput = (rawInput?: string): string => {
  const trimmed = (rawInput || "").trim();
  if (!trimmed) return "";
  if (trimmed.includes("@")) return trimmed;

  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";

  if (isBrazilianLocalPhoneInput(trimmed)) {
    return `55${stripBrazilianTrunkZero(digits)}`;
  }

  return digits;
};

export const normalizeBrazilianPhone = (phone?: string): string => {
  if (!phone) return "";
  let d = stripBrazilianTrunkZero(phone.replace(/\D/g, ""));
  if (d.startsWith("55") && d.length >= 12) {
    d = d.slice(2);
  }
  if (d.length === 11 && d[2] === "9") {
    d = d.slice(0, 2) + d.slice(3);
  }
  return d;
};

export const isSamePhoneNumber = (num1?: string, num2?: string): boolean => {
  if (!num1 || !num2) return false;
  const d1 = num1.replace(/\D/g, "");
  const d2 = num2.replace(/\D/g, "");
  if (!d1 || !d2) return false;
  if (d1 === d2) return true;
  const norm1 = normalizeBrazilianPhone(d1);
  const norm2 = normalizeBrazilianPhone(d2);
  if (norm1 && norm2 && norm1 === norm2) return true;
  if (d1.length >= 8 && d2.length >= 8 && d1.slice(-8) === d2.slice(-8)) {
    return true;
  }
  return false;
};
