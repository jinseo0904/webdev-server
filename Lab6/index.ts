import mongoose from "mongoose";
import TodoRoutes from "./Todos/routes";

export default function Lab6(app) {
  app.get("/lab6/connection", (req, res) => {
    if (!process.env.DATABASE_CONNECTION_STRING) {
      res.json({
        mongo: false,
        database: "not configured",
        note: "DATABASE_CONNECTION_STRING is not set.",
      });
      return;
    }
    res.json({
      mongo: mongoose.connection.readyState === 1,
      database: mongoose.connection.name,
    });
  });
  TodoRoutes(app);
}
