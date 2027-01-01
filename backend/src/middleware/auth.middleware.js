import jwt from "jsonwebtoken";
import User from "../model/user.model.js";

export const protect = async (req, res, next) => {
  const token = req.headers.cookie
    ?.split(/;\s*/)
    .find((cookie) => cookie.startsWith("token="))
    ?.slice(6);
  if (!token) return res.status(401).json({ message: "Not authenticated" });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.v) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  req.user = user;
  next();
};

const attempts = new Map();
const windowMs = 15 * 60 * 1000;
const maxAttempts = 10;

export const loginLimiter = (req, res, next) => {
  const now = Date.now();
  for (const [ip, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(ip);
  }

  const entry = attempts.get(req.ip) ?? { count: 0, resetAt: now + windowMs };
  entry.count += 1;
  attempts.set(req.ip, entry);

  if (entry.count > maxAttempts) {
    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    return res
      .status(429)
      .json({ message: "Too many login attempts, try again later" });
  }
  next();
};
