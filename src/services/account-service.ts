import { apiRequest } from "./api";
import { getLoggedInAuthToken } from "./employee-session-service";

type UpdateContactPayload = {
  email: string;
  phone: string;
};

function getAuthHeaders() {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export function updateProfileContact({ email, phone }: UpdateContactPayload) {
  return apiRequest("/profile", {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      email,
      no_hp: phone,
      phone,
    }),
  });
}
