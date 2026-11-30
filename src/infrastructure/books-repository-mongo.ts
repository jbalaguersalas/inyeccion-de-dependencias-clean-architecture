import { MongoClient } from "mongodb";
import { v4 as uuidv4 } from "uuid";
import seed from "./data/books.json";
import type { Book, BookData } from "../domain/book";
import type { BooksRepository } from "../domain/books-repository";

// Guardamos el UUID en _id para no tener dos ids
type BookDoc = BookData & { _id: string };

const toBook = ({ _id, ...rest }: BookDoc): Book => ({ id: _id, ...rest });

export class BooksRepositoryMongo implements BooksRepository {
  private client = new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017");
  private books = this.client.db(process.env.MONGODB_DB ?? "libros").collection<BookDoc>("books");
  private seeded?: Promise<void>;

  // La primera vez, si la colección está vacía, mete los libros de books.json
  private async ready() {
    this.seeded ??= this.books.countDocuments().then(async (n) => {
      if (n === 0) await this.books.insertMany(seed.map(({ id, ...rest }) => ({ _id: id, ...rest })));
    });
    this.seeded.catch(() => (this.seeded = undefined)); // si Mongo no responde, se reintenta luego
    return this.seeded;
  }

  async findAll() {
    await this.ready();
    return (await this.books.find().toArray()).map(toBook);
  }

  async findById(id: string) {
    await this.ready();
    const doc = await this.books.findOne({ _id: id });
    return doc && toBook(doc);
  }

  async create(data: BookData) {
    await this.ready();
    const doc = { _id: uuidv4(), ...data };
    await this.books.insertOne(doc);
    return toBook(doc);
  }

  async update(id: string, data: Partial<BookData>) {
    await this.ready();
    const doc = await this.books.findOneAndUpdate({ _id: id }, { $set: data }, { returnDocument: "after" });
    return doc && toBook(doc);
  }

  async delete(id: string) {
    await this.ready();
    return (await this.books.deleteOne({ _id: id })).deletedCount === 1;
  }
}
