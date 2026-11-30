import { Router } from "express";
import type { Response } from "express";
import { validate as validateUuid } from "uuid";
import type { Book, BookData } from "../domain/book";
import type { BooksRepository } from "../domain/books-repository";

type Input = Record<string, unknown>;

// Las rutas ya no eligen el almacenamiento: se lo pasan desde index.ts
export function createBooksRouter(storage: BooksRepository): Router {
  const router = Router();

  // GET /api/books?q=viento&limit=2
  router.get("/", async (req, res) => {
    const { q, limit } = req.query;
    if (limit !== undefined && !isPositiveInt(Number(limit))) {
      res.status(400).json({ error: "limit tiene que ser un entero mayor que 0" });
      return;
    }

    let books = await storage.findAll();
    if (typeof q === "string") books = books.filter((b) => matchesText(b, q));
    if (limit !== undefined) books = books.slice(0, Number(limit));
    res.json(books);
  });

  router.get("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    const book = await storage.findById(req.params.id);
    if (!book) return notFound(res);
    res.json(book);
  });

  router.post("/", async (req, res) => {
    const body = req.body ?? {};
    const errors = validateBook(body);

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ errors });
      return;
    }

    const newBook = await storage.create(toBookData(body));
    res.status(201).json(newBook);
  });

  // PUT cambia el libro entero, PATCH solo los campos que lleguen
  router.put("/:id", (req, res) => replace(req.params.id, req.body ?? {}, false, res));
  router.patch("/:id", (req, res) => replace(req.params.id, req.body ?? {}, true, res));

  router.delete("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    if (!(await storage.delete(req.params.id))) return notFound(res);
    res.json({ message: "Libro borrado" });
  });

  async function replace(id: string, body: Input, partial: boolean, res: Response) {
    if (!checkUuid(id, res)) return;
    if (!(await storage.findById(id))) return notFound(res);

    const errors = validateBook(body, partial);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ errors });
      return;
    }

    const data = partial ? pickBookData(body) : toBookData(body);
    res.json(await storage.update(id, data));
  }

  return router;
}

function checkUuid(id: string, res: Response) {
  if (validateUuid(id)) return true;
  res.status(400).json({ error: "El id no es un UUID válido" });
  return false;
}

function notFound(res: Response) {
  res.status(404).json({ error: "Libro no encontrado" });
}

function isPositiveInt(value: unknown) {
  return Number.isInteger(value) && (value as number) > 0;
}

function isText(value: unknown) {
  return typeof value === "string" && value.trim() !== "";
}

// partial = true en PATCH: solo se miran los campos que vienen
function validateBook(body: Input, partial = false) {
  const errors: Record<string, string> = {};
  const check = (field: string, ok: boolean, msg: string) => {
    if ((!partial || body[field] !== undefined) && !ok) errors[field] = msg;
  };

  check("title", isText(body.title), "title tiene que ser un texto");
  check("author", isText(body.author), "author tiene que ser un texto");
  check("year", Number.isInteger(body.year), "year tiene que ser un número entero");
  check("pages", isPositiveInt(body.pages), "pages tiene que ser un entero mayor que 0");
  return errors;
}

function toBookData(body: Input): BookData {
  return {
    title: String(body.title).trim(),
    author: String(body.author).trim(),
    year: Number(body.year),
    pages: Number(body.pages),
  };
}

// Se queda solo con los campos conocidos que vienen en el body
function pickBookData(body: Input): Partial<BookData> {
  const full = toBookData(body);
  const keys = (Object.keys(full) as (keyof BookData)[]).filter((k) => body[k] !== undefined);
  return Object.fromEntries(keys.map((k) => [k, full[k]]));
}

function matchesText(book: Book, text: string) {
  const search = text.toLowerCase();
  return book.title.toLowerCase().includes(search) || book.author.toLowerCase().includes(search);
}
