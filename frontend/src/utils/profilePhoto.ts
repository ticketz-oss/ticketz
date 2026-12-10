import type { Contact } from "../types";

/**
 * Checks whether a WhatsApp CDN URL carries an `oe` hex timestamp that has expired.
 */
export function isWhatsAppCdnUrlExpired(url?: string | null): boolean {
  if (!url) return false;
  const match = /[?&]oe=([0-9a-fA-F]+)/.exec(url);
  if (!match) return false;
  const expiresSec = parseInt(match[1], 16);
  if (!Number.isFinite(expiresSec) || expiresSec <= 0) return false;
  return expiresSec <= Math.floor(Date.now() / 1000);
}

/**
 * Preloads a remote image URL so the lightbox upgrades without visual flicker.
 */
export function preloadImageUrl(url: string, timeoutMs = 8000): Promise<boolean> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }
    const img = new Image();
    let settled = false;
    let timer = 0;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };

    timer = window.setTimeout(() => finish(false), timeoutMs);
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    img.src = url;
  });
}

/**
 * Picks the best currently-known avatar image URL for a contact.
 */
export function getPreferredProfilePhotoUrl(contact?: Partial<Contact> | null): string | null {
  if (!contact) return null;
  if (contact.profileHiresPictureUrl && !isWhatsAppCdnUrlExpired(contact.profileHiresPictureUrl)) {
    return contact.profileHiresPictureUrl;
  }
  if (contact.profilePicUrl && !isWhatsAppCdnUrlExpired(contact.profilePicUrl)) {
    return contact.profilePicUrl;
  }
  return contact.profileHiresPictureUrl || contact.profilePicUrl || null;
}
