import type { Book, BookData } from "../domain/book";
import type { BooksRepository } from "../domain/books-repository";

type Input = Record<string, unknown>;
type Errors = Record<string, string>;

// El servicio no sabe de HTTP: lanza este error y index.ts lo convierte en 400
export class ValidationError extends Error {
  constructor(message: string, public readonly errors?: Errors) {
    super(message);
  }
}

export class BooksService {
  // Recibe el repositorio por el constructor (inyección)
  constructor(private readonly repository: BooksRepository) {}

  async findAll(q?: unknown, limit?: unknown): Promise<Book[]> {
    if (limit !== undefined && !isPositiveInt(Number(limit))) {
      throw new ValidationError("limit tiene que ser un entero mayor que 0");
    }

    let books = await this.repository.findAll();
    if (typeof q === "string") books = books.filter((b) => matchesText(b, q));
    if (limit !== undefined) books = books.slice(0, Number(limit));
    return books;
  }

  findById(id: string): Promise<Book | null> {
    return this.repository.findById(id);
  }

  async create(body: Input): Promise<Book> {
    checkErrors(validateBook(body));
    return this.repository.create(toBookData(body));
  }

  // partial = true en PATCH. Devuelve null si el libro no existe.
  // Primero mira si existe y después valida: un id que no existe da 404 aunque el body esté mal
  async update(id: string, body: Input, partial: boolean): Promise<Book | null> {
    if (!(await this.repository.findById(id))) return null;

    checkErrors(validateBook(body, partial));
    return this.repository.update(id, partial ? pickBookData(body) : toBookData(body));
  }

  delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}

function checkErrors(errors: Errors) {
  if (Object.keys(errors).length > 0) throw new ValidationError("Hay campos no válidos", errors);
}

function isPositiveInt(value: unknown) {
  return Number.isInteger(value) && (value as number) > 0;
}

function isText(value: unknown) {
  return typeof value === "string" && value.trim() !== "";
}

// partial = true en PATCH: solo se miran los campos que vienen
function validateBook(body: Input, partial = false) {
  const errors: Errors = {};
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
