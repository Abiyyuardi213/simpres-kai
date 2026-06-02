import { API_ORIGIN, apiRequest } from "./api";
import { getLoggedInAuthToken } from "./employee-session-service";

type LoginPayload = {
  nip: string;
  password: string;
};

type UnknownRecord = Record<string, unknown>;

export type EmployeeProfile = {
  name: string;
  nip: string;
  position: string;
  photoUrl?: string;
  nik?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  religion?: string;
  address?: string;
  email?: string;
  phone?: string;
};

const EMPLOYEE_NAME_KEYS = [
  "nama_pegawai",
  "namaLengkap",
  "nama_lengkap",
  "employeeName",
  "employee_name",
  "fullName",
  "full_name",
  "nama",
  "name",
] as const;

const EMPLOYEE_NIP_KEYS = ["nip", "nik", "employee_nip", "employeeNumber", "employee_number"] as const;
const EMPLOYEE_NIK_KEYS = ["nik", "no_ktp", "noKtp", "ktp", "nomor_ktp", "nik_ktp"] as const;
const EMPLOYEE_BIRTH_PLACE_KEYS = [
  "tempat_lahir",
  "tempatLahir",
  "birth_place",
  "birthPlace",
  "place_of_birth",
] as const;
const EMPLOYEE_BIRTH_DATE_KEYS = [
  "tanggal_lahir",
  "tanggalLahir",
  "tgl_lahir",
  "birth_date",
  "birthDate",
  "date_of_birth",
] as const;
const EMPLOYEE_GENDER_KEYS = [
  "jenis_kelamin",
  "jenisKelamin",
  "gender",
  "sex",
] as const;
const EMPLOYEE_RELIGION_KEYS = ["agama", "religion"] as const;
const EMPLOYEE_ADDRESS_KEYS = [
  "alamat",
  "alamat_lengkap",
  "alamatLengkap",
  "address",
  "full_address",
  "domisili",
] as const;
const EMPLOYEE_EMAIL_KEYS = ["email", "email_pegawai", "emailPegawai", "email_kantor"] as const;
const EMPLOYEE_PHONE_KEYS = [
  "no_hp",
  "noHp",
  "nomor_hp",
  "nomorHp",
  "handphone",
  "phone",
  "phone_number",
  "mobile",
  "mobile_phone",
] as const;
const EMPLOYEE_POSITION_KEYS = [
  "jabatan",
  "jabatan_pegawai",
  "jabatanPegawai",
  "jabatan_terakhir",
  "namaJabatan",
  "nama_jabatan",
  "title_jabatan",
  "position",
  "position_name",
  "designation",
  "jobTitle",
  "job_title",
  "title",
  "role",
] as const;
const EMPLOYEE_POSITION_NESTED_KEYS = [
  "nama_jabatan",
  "namaJabatan",
  "nama",
  "name",
  "title",
  "label",
] as const;
const EMPLOYEE_PHOTO_KEYS = [
  "foto",
  "foto_profil",
  "fotoProfil",
  "foto_profile",
  "pas_foto",
  "pasFoto",
  "photo",
  "photoUrl",
  "photo_url",
  "profilePhoto",
  "profile_photo",
  "profilePicture",
  "profile_picture",
  "picture",
  "picture_url",
  "url_foto",
  "urlFoto",
  "avatar",
  "avatar_url",
  "image",
  "image_url",
] as const;
const EMPLOYEE_PHOTO_NESTED_KEYS = [
  "url",
  "path",
  "file",
  "filename",
  "file_name",
  "src",
  "source",
  "full_url",
  "public_url",
] as const;
const AUTH_TOKEN_KEYS = [
  "token",
  "access_token",
  "plainTextToken",
  "plain_text_token",
  "auth_token",
  "sanctum_token",
] as const;

export async function login({ nip, password }: LoginPayload) {
  return apiRequest("/login", {
    method: "POST",
    body: JSON.stringify({ nip, tanggal_lahir: password, password }),
  });
}

export async function getProfile() {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return apiRequest("/profile", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function readString(record: UnknownRecord, key: string) {
  const value = record[key];

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return undefined;
}

function findStringByKeys(value: unknown, keys: readonly string[], depth = 0): string | undefined {
  if (depth > 5) {
    return undefined;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const result = findStringByKeys(item, keys, depth + 1);

      if (result) {
        return result;
      }
    }

    return undefined;
  }

  if (!isRecord(value)) {
    return undefined;
  }

  for (const key of keys) {
    const result = readString(value, key);

    if (result) {
      return result;
    }

    const nested = value[key];

    if (isRecord(nested)) {
      for (const nestedKey of EMPLOYEE_POSITION_NESTED_KEYS) {
        const nestedResult = readString(nested, nestedKey);

        if (nestedResult) {
          return nestedResult;
        }
      }
    }
  }

  for (const nestedValue of Object.values(value)) {
    const result = findStringByKeys(nestedValue, keys, depth + 1);

    if (result) {
      return result;
    }
  }

  return undefined;
}

export function getEmployeeNameFromLoginResponse(data: unknown) {
  return findStringByKeys(data, EMPLOYEE_NAME_KEYS);
}

function findPhotoUrl(value: unknown, depth = 0): string | undefined {
  if (depth > 5) {
    return undefined;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const result = findPhotoUrl(item, depth + 1);

      if (result) {
        return result;
      }
    }

    return undefined;
  }

  if (!isRecord(value)) {
    return undefined;
  }

  for (const key of EMPLOYEE_PHOTO_KEYS) {
    const result = readString(value, key);

    if (result) {
      return result;
    }

    const nested = value[key];

    if (isRecord(nested)) {
      for (const nestedKey of EMPLOYEE_PHOTO_NESTED_KEYS) {
        const nestedResult = readString(nested, nestedKey);

        if (nestedResult) {
          return nestedResult;
        }
      }
    }
  }

  for (const nestedValue of Object.values(value)) {
    const result = findPhotoUrl(nestedValue, depth + 1);

    if (result) {
      return result;
    }
  }

  return undefined;
}

function normalizePhotoUrl(photoUrl: string | undefined) {
  if (!photoUrl) {
    return undefined;
  }

  const cleanPhotoUrl = photoUrl.replace(/\\/g, "/").trim();

  if (/^https?:\/\//i.test(cleanPhotoUrl)) {
    return cleanPhotoUrl;
  }

  if (cleanPhotoUrl.startsWith("/storage/") || cleanPhotoUrl.startsWith("/uploads/")) {
    return `${API_ORIGIN}${cleanPhotoUrl}`;
  }

  if (cleanPhotoUrl.startsWith("/")) {
    return `${API_ORIGIN}/storage${cleanPhotoUrl}`;
  }

  if (cleanPhotoUrl.startsWith("storage/") || cleanPhotoUrl.startsWith("uploads/")) {
    return `${API_ORIGIN}/${cleanPhotoUrl}`;
  }

  return `${API_ORIGIN}/storage/${cleanPhotoUrl}`;
}

function normalizeGender(gender: string | undefined) {
  if (!gender) {
    return undefined;
  }

  const normalizedGender = gender.trim().toLowerCase();

  if (["l", "laki", "laki-laki", "male", "pria"].includes(normalizedGender)) {
    return "Laki-laki";
  }

  if (["p", "perempuan", "female", "wanita"].includes(normalizedGender)) {
    return "Perempuan";
  }

  return gender;
}

export function getAuthTokenFromLoginResponse(data: unknown) {
  return findStringByKeys(data, AUTH_TOKEN_KEYS);
}

export function getEmployeeProfileFromApiResponse(data: unknown, fallbackNip = "-"): EmployeeProfile {
  const nip = findStringByKeys(data, EMPLOYEE_NIP_KEYS) || fallbackNip;

  return {
    name: getEmployeeNameFromLoginResponse(data) || nip,
    nip,
    position: findStringByKeys(data, EMPLOYEE_POSITION_KEYS) || "-",
    photoUrl: normalizePhotoUrl(findPhotoUrl(data)),
    nik: findStringByKeys(data, EMPLOYEE_NIK_KEYS),
    birthPlace: findStringByKeys(data, EMPLOYEE_BIRTH_PLACE_KEYS),
    birthDate: findStringByKeys(data, EMPLOYEE_BIRTH_DATE_KEYS),
    gender: normalizeGender(findStringByKeys(data, EMPLOYEE_GENDER_KEYS)),
    religion: findStringByKeys(data, EMPLOYEE_RELIGION_KEYS),
    address: findStringByKeys(data, EMPLOYEE_ADDRESS_KEYS),
    email: findStringByKeys(data, EMPLOYEE_EMAIL_KEYS),
    phone: findStringByKeys(data, EMPLOYEE_PHONE_KEYS),
  };
}

export const getEmployeeProfileFromLoginResponse = getEmployeeProfileFromApiResponse;
