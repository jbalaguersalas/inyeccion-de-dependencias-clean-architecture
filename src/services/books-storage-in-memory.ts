import { v4 as uuidv4 } from "uuid";
import seed from "../data/books.json";
import type { Book, BookData, BooksStorage } from "./books-storage";

export class BooksStorageInMemory implements BooksStorage {
  private books: Book[] = structuredClone(seed);

  async findAll() {
    return this.books;
  }

  async findById(id: string) {
    return this.books.find((b) => b.id === id) ?? null;
  }

  async create(data: BookData) {
    const book = { id: uuidv4(), ...data };
    this.books.push(book);
    return book;
  }

  async update(id: string, data: Partial<BookData>) {
    const book = await this.findById(id);
    if (!book) return null;
    Object.assign(book, data);
    return book;
  }

  async delete(id: string) {
    const before = this.books.length;
    this.books = this.books.filter((b) => b.id !== id);
    return this.books.length < before;
  }
}
