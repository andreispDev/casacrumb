/** The visitor's choice about visit statistics: "accepted", "declined" or null. */
const KEY = "casacrumb:consent";
export const CONSENT_EVENT = "casacrumb:cookie-choice";

export function getConsent() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setConsent(choice) {
  try {
    localStorage.setItem(KEY, choice);
    if (choice !== "accepted") sessionStorage.removeItem("casacrumb:sid");
  } catch {
    /* private mode: the choice lasts this page only */
  }
}

/** Reopen the banner, e.g. from the privacy page. */
export function openCookieChoice() {
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
