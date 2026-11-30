# API de libros

API REST de libros con Express 5 y TypeScript. Guarda los libros en memoria o en MongoDB.

## Arrancar

```bash
npm install
npm run dev
```

Para MongoDB, copia `.env.example` a `.env` y pon tu `MONGODB_URI`. Si la colección está vacía, se rellena con `books.json`.

## Rutas

| Método | Ruta | Qué hace |
|--------|------|----------|
| GET | `/api/books?q=texto&limit=3` | Lista los libros (filtro por título o autor) |
| GET | `/api/books/:id` | Un libro |
| POST | `/api/books` | Crea un libro |
| PUT | `/api/books/:id` | Cambia el libro entero |
| PATCH | `/api/books/:id` | Cambia algunos campos |
| DELETE | `/api/books/:id` | Borra un libro |

Un libro: `{ "title": "Dune", "author": "Frank Herbert", "year": 1965, "pages": 600 }`
