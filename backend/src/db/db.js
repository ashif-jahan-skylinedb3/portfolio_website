import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const connectDB = async () => {
  try {
    const connected = await mongoose.connect(
      process.env.DATABASE_CONNECTION_STRING,
    );

    if (connected) {
      console.log(connected);
    }
  } catch (error) {
    console.log(`problem connecting to database ${error}`);
    process.exit(1);
  }
};

export default connectDB;
