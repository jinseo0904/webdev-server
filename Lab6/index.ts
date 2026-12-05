import mongoose from "mongoose";
import TodoRoutes from "./Todos/routes";

export default function Lab6(app) {
  const status = (req, res) => {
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
  }
  app.get("/lab6/status", status);
  app.get("/lab6/connection", status);
  TodoRoutes(app);
}
