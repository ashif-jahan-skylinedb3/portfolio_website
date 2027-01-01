import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../model/user.model.js";

const maxAge = 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
});

const setAuthCookie = (res, user) => {
  const token = jwt.sign(
    { sub: user.id, v: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: maxAge / 1000 },
  );
  res.cookie("token", token, { ...cookieOptions(), maxAge });
};

const safeUser = ({ id, name, email }) => ({ id, name, email });

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  setAuthCookie(res, user);
  res.json(safeUser(user));
};

export const logout = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie("token", cookieOptions());
  res.status(204).end();
};

export const me = (req, res) => {
  res.json(safeUser(req.user));
};

export const updateAccount = async (req, res) => {
  const { name, email } = req.body ?? {};
  if (name !== undefined) req.user.name = name;
  if (email !== undefined) req.user.email = email;

  await req.user.save();
  res.json(safeUser(req.user));
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return res
      .status(400)
      .json({ message: "Current and new password are required" });
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  user.password = newPassword;
  user.tokenVersion += 1;
  await user.save();

  setAuthCookie(res, user);
  res.json(safeUser(user));
};
