import axios from "axios";

// All API routes live under /api. Auth rides in an httpOnly cookie set by the server,
// so there is no token to attach here; withCredentials matters only if VITE_API_URL
// points to another origin (same-origin requests send cookies anyway).
const instance = axios.create({
  baseURL: `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api`,
  withCredentials: true,
});

export default instance;
