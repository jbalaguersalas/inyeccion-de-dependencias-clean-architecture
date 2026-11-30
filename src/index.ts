import express from "express";
import type { NextFunction, Request, Response } from "express";
import { createBooksRouter } from "./routes/books-routes";
import type { BooksStorage } from "./services/books-storage";
import { BooksStorageInMemory } from "./services/books-storage-in-memory";
import { BooksStorageInNoSQL } from "./services/books-storage-in-nosql";

// Lee el .env sin instalar dotenv (Node 20.12+)
try {
  process.loadEnvFile();
} catch {}

// Para cambiar de memoria a MongoDB, cambia SOLO esta línea
const storage: BooksStorage = new BooksStorageInMemory();
// const storage: BooksStorage = new BooksStorageInNoSQL();

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use("/api/books", createBooksRouter(storage)); // inyección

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
