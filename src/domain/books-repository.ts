import type { Book, BookData } from "./book";

// El puerto: qué necesitamos para guardar libros, no cómo se guardan
export interface BooksRepository {
  findAll(): Promise<Book[]>;
  findById(id: string): Promise<Book | null>;
  create(data: BookData): Promise<Book>;
  update(id: string, data: Partial<BookData>): Promise<Book | null>;
  delete(id: string): Promise<boolean>;
}
