import jwt from "jsonwebtoken";

const COOKIE_NAME = "token";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // matches the JWT lifetime

// httpOnly: page scripts (and any XSS) can't read the token.
// SameSite=Lax: the browser doesn't attach it to cross-site POST/PATCH/DELETE, which covers CSRF
// for this API (all state-changing routes use those methods; GETs only read).
// Secure only over HTTPS: req.secure relies on "trust proxy" behind Render's proxy;
// on plain http://localhost the cookie must work without it.
const cookieOptions = (req) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: req.secure,
  path: "/",
});

export const setAuthCookie = (req, res, userId) => {
  const token = jwt.sign({ _id: userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(req), maxAge: MAX_AGE_MS });
};

export const clearAuthCookie = (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions(req));
};

// Minimal Cookie header parser, to avoid pulling in cookie-parser for a single value
export const readAuthToken = (req) => {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === COOKIE_NAME) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return null;
};
