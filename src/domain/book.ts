export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  pages: number;
}

export type BookData = Omit<Book, "id">;
