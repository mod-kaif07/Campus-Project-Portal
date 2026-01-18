import { connectDb } from "./config/db.js";
import app from "./app.js";

// --------------------------------- DataBase Connection ------------------ //
connectDb();
// --------------------------------- Server Listening -------------------- //
const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`Server is working on http://localhost:${PORT}`);
});

// ------------------------------ ERROR HANDLING ------------------ //
process.on("unhandledRejection", (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  console.error("Shutting down the server due to Unhandled Promise Rejection");

  server.close(() => {
    process.exit(1);
  });
});


process.on("uncaughtException", (err) => {
  console.log(`uncaughtException: ${err.message}`);
  console.log("Shutting down the server due to Uncaught Exception");
  process.exit(1);
});

export default server;
