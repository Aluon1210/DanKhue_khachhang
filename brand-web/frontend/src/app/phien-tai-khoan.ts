export const ACCOUNT_TOKEN_KEY = "dan-khue-account-token";
export const ACCOUNT_TOKEN_CHANGE = "dan-khue-account-token-change";

export function setAccountToken(token: string | null) {
  if (token === null) {
    sessionStorage.removeItem(ACCOUNT_TOKEN_KEY);
  } else {
    sessionStorage.setItem(ACCOUNT_TOKEN_KEY, token);
  }
  window.dispatchEvent(new Event(ACCOUNT_TOKEN_CHANGE));
}
