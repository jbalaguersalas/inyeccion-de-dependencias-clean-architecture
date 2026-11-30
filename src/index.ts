import express from "express";
import type { NextFunction, Request, Response } from "express";
import booksRouter from "./routes/books-routes";

// Lee el .env sin instalar dotenv (Node 20.12+)
try {
  process.loadEnvFile();
} catch {}

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use("/api/books", booksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Express 5 manda aquí los errores de las rutas async
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError) {
    res.status(400).json({ error: "El JSON no es válido" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
