import express from "express";
import type { NextFunction, Request, Response } from "express";
import { createBooksRouter } from "./http/books-routes";
import type { BooksRepository } from "./domain/books-repository";
import { BooksRepositoryInMemory } from "./infrastructure/books-repository-in-memory";
import { BooksRepositoryMongo } from "./infrastructure/books-repository-mongo";

// Lee el .env sin instalar dotenv (Node 20.12+)
try {
  process.loadEnvFile();
} catch {}

// Para cambiar de memoria a MongoDB, cambia SOLO esta línea
const repository: BooksRepository = new BooksRepositoryInMemory();
// const repository: BooksRepository = new BooksRepositoryMongo();

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use("/api/books", createBooksRouter(repository)); // inyección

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
