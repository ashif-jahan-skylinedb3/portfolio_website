import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../db/db.js";
import User from "../model/user.model.js";

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const reset = process.argv.includes("--reset-password");

try {
  await connectDB();

  if (reset) {
    const user = await User.findOne({
      email: ADMIN_EMAIL?.trim().toLowerCase(),
    });
    if (!user) throw new Error("no administrator with that email");

    user.password = ADMIN_PASSWORD;
    user.tokenVersion += 1;
    await user.save();
    console.log("administrator password reset");
  } else {
    if (await User.exists({})) throw new Error("an administrator already exists");

    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    console.log("administrator created");
  }
} catch (error) {
  console.error(`seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
