import { Platform } from "react-native";

const REMEMBER_LOGIN_KEY = "simpres.rememberLogin";
const REMEMBERED_NIP_KEY = "simpres.rememberedNip";

type RememberLoginState = {
  nip: string;
  rememberMe: boolean;
};

let rememberedNipCache = "";
let rememberMeCache = false;

function canUseLocalStorage() {
  return Platform.OS === "web" && typeof window !== "undefined" && !!window.localStorage;
}

export function getRememberLoginState(): RememberLoginState {
  if (canUseLocalStorage()) {
    const rememberMe = window.localStorage.getItem(REMEMBER_LOGIN_KEY) === "true";
    const nip = rememberMe ? window.localStorage.getItem(REMEMBERED_NIP_KEY) || "" : "";

    rememberMeCache = rememberMe;
    rememberedNipCache = nip;

    return { nip, rememberMe };
  }

  return {
    nip: rememberMeCache ? rememberedNipCache : "",
    rememberMe: rememberMeCache,
  };
}

export function saveRememberedLogin(nip: string) {
  const normalizedNip = nip.trim();

  rememberMeCache = true;
  rememberedNipCache = normalizedNip;

  if (canUseLocalStorage()) {
    window.localStorage.setItem(REMEMBER_LOGIN_KEY, "true");
    window.localStorage.setItem(REMEMBERED_NIP_KEY, normalizedNip);
  }
}

export function clearRememberedLogin() {
  rememberMeCache = false;
  rememberedNipCache = "";

  if (canUseLocalStorage()) {
    window.localStorage.removeItem(REMEMBER_LOGIN_KEY);
    window.localStorage.removeItem(REMEMBERED_NIP_KEY);
  }
}
