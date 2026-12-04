import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_KEY = "dogtracker_token";

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const logout = () => SecureStore.deleteItemAsync(TOKEN_KEY);

async function request(path, { method = "GET", json, form } = {}) {
  const headers = {};
  const token = await getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body;
  if (json) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = Object.entries(form)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
  }

  const res = await fetch(`${API_URL}${path}`, { method, headers, body });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(
      typeof data?.detail === "string" ? data.detail : `Request failed (${res.status})`
    );
    error.status = res.status;
    throw error;
  }
  return data;
}

export const register = (email, password) =>
  request("/auth/register", { method: "POST", json: { email, password } });

export async function login(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    form: { username: email, password },
  });
  await SecureStore.setItemAsync(TOKEN_KEY, data.access_token);
}

export const listDogs = () => request("/dogs");
export const getDog = (id) => request(`/dogs/${id}`);
export const createDog = (dog) => request("/dogs", { method: "POST", json: dog });
export const updateDog = (id, dog) => request(`/dogs/${id}`, { method: "PATCH", json: dog });
export const deleteDog = (id) => request(`/dogs/${id}`, { method: "DELETE" });

export const listLogs = (dogId) => request(`/dogs/${dogId}/logs`);
export const createLog = (dogId, log) =>
  request(`/dogs/${dogId}/logs`, { method: "POST", json: log });
export const deleteLog = (dogId, logId) =>
  request(`/dogs/${dogId}/logs/${logId}`, { method: "DELETE" });