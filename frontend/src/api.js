import axios from "axios";
import { useCallback, useEffect, useState } from "react";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api" });
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("access");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && localStorage.getItem("access")) {
    localStorage.clear();
    window.location.href = "/login";
  }
  return Promise.reject(e);
});
export default api;

export const errorText = (e) =>
  e.response?.data ? Object.values(e.response.data).flat().join(" ").slice(0, 200) : "Could not reach the server. Try again.";

export function useLoad(url) {
  const [state, setState] = useState({ loading: true });
  const reload = useCallback(() => api.get(url)
    .then((r) => setState({ data: r.data }))
    .catch((e) => setState({ error: errorText(e) })), [url]);
  useEffect(() => { setState({ loading: true }); reload(); }, [reload]);
  return { ...state, reload };
}

export const Status = ({ loading, error }) =>
  loading ? <p>Loading…</p> : error ? <p className="error">{error}</p> : null;

export const Bar = ({ completed, total, percentage }) => (
  <div><progress max="100" value={percentage} /> <small>{percentage}% done, {completed} of {total} lessons</small></div>
);
