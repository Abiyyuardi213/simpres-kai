import { apiRequest } from "./api";
import { getLoggedInAuthToken } from "./employee-session-service";

export interface PresensiRecord {
  id: string | number;
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
  notes?: string;
}

type PresensiHistoryRange = {
  endDate?: string;
  startDate?: string;
};

export async function getPresensiHistory(month?: string, year?: string, range?: PresensiHistoryRange) {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  const queryParams: string[] = [];
  if (month) {
    queryParams.push(`month=${encodeURIComponent(month)}`);
  }
  if (year) {
    queryParams.push(`year=${encodeURIComponent(year)}`);
  }
  if (range?.startDate) {
    queryParams.push(`start_date=${encodeURIComponent(range.startDate)}`);
    queryParams.push(`from=${encodeURIComponent(range.startDate)}`);
  }
  if (range?.endDate) {
    queryParams.push(`end_date=${encodeURIComponent(range.endDate)}`);
    queryParams.push(`to=${encodeURIComponent(range.endDate)}`);
  }

  const queryString = queryParams.length > 0 ? `?${queryParams.join("&")}` : "";

  return apiRequest(`/presensi/history${queryString}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getTodayPresensi(nip?: string, name?: string) {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  const params = new URLSearchParams();
  if (nip) {
    params.append("nip", nip);
    params.append("employee_nip", nip);
  }
  if (name) {
    params.append("employeeName", name);
    params.append("employee_name", name);
    params.append("name", name);
    params.append("nama", name);
  }

  const queryString = params.toString() ? `?${params.toString()}` : "";

  return apiRequest(`/presensi/today${queryString}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function checkIn(nip?: string, name?: string, latitude?: number, longitude?: number) {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return apiRequest("/presensi/check-in", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      nip,
      employee_nip: nip,
      name,
      employeeName: name,
      employee_name: name,
      nama: name,
      latitude,
      longitude,
    }),
  });
}

export async function checkOut(nip?: string, name?: string, latitude?: number, longitude?: number) {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return apiRequest("/presensi/check-out", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      nip,
      employee_nip: nip,
      name,
      employeeName: name,
      employee_name: name,
      nama: name,
      latitude,
      longitude,
    }),
  });
}

function findArray(data: any): any[] | null {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === "object") {
    if (Array.isArray(data.data)) {
      return data.data;
    }
    for (const key of ["presensi", "history", "records", "attendances"]) {
      if (Array.isArray(data[key])) {
        return data[key];
      }
    }
    for (const key of Object.keys(data)) {
      if (data[key] && typeof data[key] === "object") {
        const nested = findArray(data[key]);
        if (nested) {
          return nested;
        }
      }
    }
  }
  return null;
}

function extractField(item: any, keys: string[]): any {
  if (!item || typeof item !== "object") return undefined;
  for (const key of keys) {
    if (item[key] !== undefined && item[key] !== null) {
      return item[key];
    }
  }
  return undefined;
}

export function parsePresensiHistory(data: any): PresensiRecord[] {
  let list: any[] = [];
  
  if (data && typeof data === "object") {
    if (data.data && Array.isArray(data.data.records)) {
      list = data.data.records;
    } else if (Array.isArray(data.records)) {
      list = data.records;
    } else if (Array.isArray(data.data)) {
      list = data.data;
    } else if (Array.isArray(data)) {
      list = data;
    } else {
      list = findArray(data) || [];
    }
  }

  return list.map((item, index) => {
    const id = extractField(item, ["id", "presensi_id"]) ?? index;
    
    // Extract date
    let dateVal = extractField(item, ["tanggal", "date", "created_at", "tanggal_presensi"]) ?? "";
    if (typeof dateVal === "string" && dateVal.includes("T")) {
      dateVal = dateVal.split("T")[0];
    }
    
    // Extract check-in
    let checkInVal = extractField(item, ["jam_masuk", "check_in", "check_in_time", "in_time", "checkin"]) ?? "--:--";
    if (typeof checkInVal === "string" && checkInVal.includes(" ")) {
      checkInVal = checkInVal.split(" ")[1];
    }
    if (typeof checkInVal === "string" && /^\d{2}:\d{2}:\d{2}$/.test(checkInVal)) {
      checkInVal = checkInVal.substring(0, 5);
    }

    // Extract check-out
    let checkOutVal = extractField(item, ["jam_pulang", "jam_keluar", "check_out", "check_out_time", "out_time", "checkout"]) ?? "--:--";
    if (typeof checkOutVal === "string" && checkOutVal.includes(" ")) {
      checkOutVal = checkOutVal.split(" ")[1];
    }
    if (typeof checkOutVal === "string" && /^\d{2}:\d{2}:\d{2}$/.test(checkOutVal)) {
      checkOutVal = checkOutVal.substring(0, 5);
    }

    // Extract status
    const statusVal = extractField(item, ["status", "status_presensi", "keterangan"]) ?? "Hadir";

    // Extract notes
    const notesVal = extractField(item, ["notes", "keterangan_tambahan", "catatan", "description"]);

    return {
      id,
      date: String(dateVal),
      checkIn: String(checkInVal),
      checkOut: String(checkOutVal),
      status: String(statusVal),
      notes: notesVal ? String(notesVal) : undefined,
    };
  });
}
