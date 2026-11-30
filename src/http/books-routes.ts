import { Router } from "express";
import type { Response } from "express";
import { validate as validateUuid } from "uuid";
import type { BooksService } from "../application/books-service";

// El camarero: lee la petición, llama al servicio y elige el código HTTP
export function createBooksRouter(service: BooksService): Router {
  const router = Router();

  // GET /api/books?q=viento&limit=2
  router.get("/", async (req, res) => {
    res.json(await service.findAll(req.query.q, req.query.limit));
  });

  router.get("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    const book = await service.findById(req.params.id);
    if (!book) return notFound(res);
    res.json(book);
  });

  router.post("/", async (req, res) => {
    const newBook = await service.create(req.body ?? {});
    res.status(201).json(newBook);
  });

  // PUT cambia el libro entero
  router.put("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    const updated = await service.update(req.params.id, req.body ?? {}, false);
    if (!updated) return notFound(res);
    res.json(updated);
  });

  // PATCH solo los campos que lleguen
  router.patch("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    const updated = await service.update(req.params.id, req.body ?? {}, true);
    if (!updated) return notFound(res);
    res.json(updated);
  });

  router.delete("/:id", async (req, res) => {
    if (!checkUuid(req.params.id, res)) return;

    if (!(await service.delete(req.params.id))) return notFound(res);
    res.json({ message: "Libro borrado" });
  });

  return router;
}

// El UUID es cosa de la URL, por eso se comprueba aquí
function checkUuid(id: string, res: Response) {
  if (validateUuid(id)) return true;
  res.status(400).json({ error: "El id no es un UUID válido" });
  return false;
}

function notFound(res: Response) {
  res.status(404).json({ error: "Libro no encontrado" });
}
