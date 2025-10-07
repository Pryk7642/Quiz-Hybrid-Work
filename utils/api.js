export const BASE_URL = "https://cis.kku.ac.th/api/classroom";
export const API_KEY = "ใส่ API KEY ตรงนี้";

export async function apiFetch(path, options = {}) {
  const headers = { "x-api-key": API_KEY, "accept": "application/json", ...(options.headers || {}) };
  const res = await fetch(BASE_URL + path, { ...options, headers });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}