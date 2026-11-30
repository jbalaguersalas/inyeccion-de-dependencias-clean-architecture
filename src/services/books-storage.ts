export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  pages: number;
}

export type BookData = Omit<Book, "id">;

export interface BooksStorage {
  findAll(): Promise<Book[]>;
  findById(id: string): Promise<Book | null>;
  create(data: BookData): Promise<Book>;
  update(id: string, data: Partial<BookData>): Promise<Book | null>;
  delete(id: string): Promise<boolean>;
}
