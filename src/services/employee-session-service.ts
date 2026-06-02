import { Platform } from "react-native";

import type { EmployeeProfile } from "./auth-service";

const EMPLOYEE_PROFILE_STORAGE_KEY = "simpres.employeeProfile";
const AUTH_TOKEN_STORAGE_KEY = "simpres.authToken";

let employeeProfileCache: EmployeeProfile | undefined;
let authTokenCache: string | undefined;

function canUseLocalStorage() {
  return Platform.OS === "web" && typeof window !== "undefined" && !!window.localStorage;
}

function normalizeEmployeeProfile(profile: EmployeeProfile): EmployeeProfile | undefined {
  const name = profile.name.trim();
  const nip = profile.nip.trim();

  if (!name && !nip) {
    return undefined;
  }

  return {
    name: name || nip || "Pegawai KAI",
    nip,
    position: profile.position.trim() || "-",
    photoUrl: profile.photoUrl?.trim() || undefined,
    nik: profile.nik?.trim() || undefined,
    birthPlace: profile.birthPlace?.trim() || undefined,
    birthDate: profile.birthDate?.trim() || undefined,
    gender: profile.gender?.trim() || undefined,
    religion: profile.religion?.trim() || undefined,
    address: profile.address?.trim() || undefined,
    email: profile.email?.trim() || undefined,
    phone: profile.phone?.trim() || undefined,
  };
}

export function setLoggedInEmployeeProfile(profile: EmployeeProfile) {
  const normalizedProfile = normalizeEmployeeProfile(profile);

  if (!normalizedProfile) {
    return;
  }

  employeeProfileCache = normalizedProfile;

  if (canUseLocalStorage()) {
    window.localStorage.setItem(EMPLOYEE_PROFILE_STORAGE_KEY, JSON.stringify(normalizedProfile));
  }
}

export function setLoggedInAuthToken(token: string) {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    return;
  }

  authTokenCache = normalizedToken;

  if (canUseLocalStorage()) {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, normalizedToken);
  }
}

export function getLoggedInAuthToken() {
  if (authTokenCache) {
    return authTokenCache;
  }

  if (canUseLocalStorage()) {
    const storedToken = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

    if (storedToken?.trim()) {
      authTokenCache = storedToken.trim();
      return authTokenCache;
    }
  }

  return undefined;
}

export function getLoggedInEmployeeProfile() {
  if (employeeProfileCache) {
    return employeeProfileCache;
  }

  if (canUseLocalStorage()) {
    const storedProfile = window.localStorage.getItem(EMPLOYEE_PROFILE_STORAGE_KEY);

    if (storedProfile) {
      try {
        const parsedProfile = JSON.parse(storedProfile) as EmployeeProfile;
        const normalizedProfile = normalizeEmployeeProfile(parsedProfile);

        if (normalizedProfile) {
          employeeProfileCache = normalizedProfile;
          return employeeProfileCache;
        }
      } catch {
        window.localStorage.removeItem(EMPLOYEE_PROFILE_STORAGE_KEY);
      }
    }
  }

  return undefined;
}

export function clearLoggedInEmployeeProfile() {
  employeeProfileCache = undefined;
  authTokenCache = undefined;

  if (canUseLocalStorage()) {
    window.localStorage.removeItem(EMPLOYEE_PROFILE_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
}
