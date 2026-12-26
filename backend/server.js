import app from "./src/app.js";
import connectDB from "./src/db/db.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 6969;

try {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`server started on port: ${PORT}`);
  });
} catch (error) {
  console.log(`error starting server: ${error}`);
  process.exit(1);
}
