import { apiRequest } from "./api";
import { getLoggedInAuthToken } from "./employee-session-service";

export type AppNotification = {
  createdAt?: string;
  id: string;
  message: string;
  read: boolean;
  title: string;
  type?: string;
};

type UnknownRecord = Record<string, unknown>;

function getAuthHeaders() {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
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

function readBoolean(record: UnknownRecord, key: string) {
  const value = record[key];

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value > 0;
  }

  if (typeof value === "string") {
    return ["1", "true", "read", "dibaca"].includes(value.toLowerCase());
  }

  return false;
}

function parseJsonMaybe(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function looksLikeNotification(value: unknown): value is UnknownRecord {
  if (!isRecord(value)) {
    return false;
  }

  return (
    "id" in value ||
    "data" in value ||
    "message" in value ||
    "pesan" in value ||
    "title" in value ||
    "judul" in value ||
    "read_at" in value
  );
}

function findNotificationList(data: unknown, depth = 0): unknown[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (!isRecord(data) || depth > 5) {
    return [];
  }

  const candidates = [
    data.notifications,
    data.notifikasi,
    data.items,
    data.results,
    data.records,
    data.data,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  for (const candidate of candidates) {
    const nestedList = findNotificationList(candidate, depth + 1);

    if (nestedList.length > 0) {
      return nestedList;
    }
  }

  for (const value of Object.values(data)) {
    const nestedList = findNotificationList(value, depth + 1);

    if (nestedList.length > 0 && nestedList.some(looksLikeNotification)) {
      return nestedList;
    }
  }

  return [];
}

function readNotificationText(item: UnknownRecord, nestedData: unknown, keys: string[]) {
  for (const key of keys) {
    const value = readString(item, key);

    if (value) {
      return value;
    }
  }

  if (isRecord(nestedData)) {
    for (const key of keys) {
      const value = readString(nestedData, key);

      if (value) {
        return value;
      }
    }
  }

  return undefined;
}

export function parseNotifications(data: unknown): AppNotification[] {
  return findNotificationList(data).map((item, index) => {
    if (!isRecord(item)) {
      return {
        id: String(index),
        title: "Notifikasi",
        message: String(item),
        read: false,
      };
    }

    const nestedData = parseJsonMaybe(item.data);
    const title =
      readNotificationText(item, nestedData, ["title", "judul", "subject", "heading"]) ||
      "Notifikasi";
    const message =
      readNotificationText(item, nestedData, [
        "message",
        "pesan",
        "body",
        "description",
        "deskripsi",
        "content",
      ]) || "-";

    return {
      id: readString(item, "id") || String(index),
      title,
      message,
      read:
        readBoolean(item, "read") ||
        readBoolean(item, "is_read") ||
        readBoolean(item, "dibaca") ||
        !!readString(item, "read_at"),
      createdAt:
        readString(item, "created_at") ||
        readString(item, "tanggal") ||
        readString(item, "date"),
      type: readString(item, "type") || readString(item, "tipe"),
    };
  });
}

export function getNotifications() {
  return apiRequest("/notifications", {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export function markAllNotificationsAsRead() {
  return apiRequest("/notifications/read-all", {
    method: "POST",
    headers: getAuthHeaders(),
  });
}

export function markNotificationAsRead(id: string) {
  return apiRequest(`/notifications/${id}/read`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
}
