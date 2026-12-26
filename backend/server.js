import app from "./src/app.js";
import connectDB from "./src/db/db.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 6969;

async function server() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`server started on port: ${PORT}`);
    });
  } catch (error) {
    console.log(`error starting server: ${error}`);
  }
}

server();
