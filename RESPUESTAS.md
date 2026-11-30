# Respuestas

## Pregunta 1: mi API por dentro

Recorrido de un `POST /api/books` con `{ "title": "Dune", "author": "Frank Herbert", "year": 1965, "pages": 600 }`:

**1. `src/index.ts` (montaje).** Express recibe la petición y `express.json()` convierte el body en un objeto. Luego la manda al router de `/api/books`:

```ts
app.use("/api/books", booksRouter);
```

**2. `src/http/books-routes.ts` (capa http, adaptador de entrada).** La ruta hace de camarero: coge el body, se lo pasa al servicio y, si todo va bien, responde 201. No valida nada.

```ts
router.post("/", async (req, res) => {
  const newBook = await service.create(req.body ?? {});
  res.status(201).json(newBook);
});
```

**3. `src/application/books-service.ts` (capa application).** El servicio valida el libro. Si algo falla, lanza un `ValidationError`. Si está bien, lo limpia con `toBookData` y se lo pide al repositorio:

```ts
async create(body: Input): Promise<Book> {
  checkErrors(validateBook(body));
  return this.repository.create(toBookData(body));
}
```

**4. `src/domain/books-repository.ts` (capa domain).** El servicio solo conoce esta interfaz. Por eso no sabe si el libro acaba en memoria o en MongoDB.

**5. `src/infrastructure/books-repository-in-memory.ts` o `books-repository-mongo.ts` (capa infrastructure).** Aquí se guarda de verdad. En MongoDB le pongo un UUID como `_id` y lo inserto:

```ts
async create(data: BookData) {
  await this.ready();
  const doc = { _id: uuidv4(), ...data };
  await this.books.insertOne(doc);
  return toBook(doc);
}
```

El libro vuelve por el mismo camino: repositorio → servicio → ruta, y la ruta responde `201` con el libro.

Si el body está mal, el servicio lanza `ValidationError`. Express 5 lo lleva al middleware de errores de `index.ts`, que responde 400:

```ts
if (err instanceof ValidationError) {
  res.status(400).json(err.errors ? { errors: err.errors } : { error: err.message });
  return;
}
```

### Puerto, adaptadores e inyección

- **Puerto:** `interface BooksRepository` en `src/domain/books-repository.ts`. Dice qué se puede hacer con los libros (`findAll`, `findById`, `create`, `update`, `delete`) pero no cómo.
- **Adaptadores:** las clases que cumplen el puerto con `implements`:
  - `class BooksRepositoryInMemory implements BooksRepository` (guarda en un array)
  - `class BooksRepositoryMongo implements BooksRepository` (guarda en MongoDB)

  Las rutas también son un adaptador, pero de entrada: pasan de HTTP a llamadas al servicio.
- **Inyección:** en `src/index.ts`, líneas 16 a 19:

  ```ts
  const repository: BooksRepository = new BooksRepositoryInMemory();
  const service = new BooksService(repository);
  const booksRouter = createBooksRouter(service);
  ```

  La línea clave es `const service = new BooksService(repository);`. Le paso el repositorio al servicio por el constructor. El servicio no hace `new` de nada: usa el repositorio que le llega. Después le paso el servicio a las rutas con `createBooksRouter(service)`, y eso es otra inyección.

## Pregunta 2: mañana, PostgreSQL

**Archivo nuevo:** `src/infrastructure/books-repository-postgres.ts` con una clase `BooksRepositoryPostgres implements BooksRepository`. Tiene que tener los cinco métodos del puerto con los mismos parámetros y lo que devuelven: `findAll` devuelve `Book[]`, `findById` devuelve el libro o `null`, `update` devuelve `null` si no existe y `delete` devuelve `true` o `false`. Dentro haría las consultas SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). Si no cumple el contrato, TypeScript da error en el `implements`.

**Archivo que cambio:** `src/index.ts`, la línea del repositorio (y su import):

```ts
const repository: BooksRepository = new BooksRepositoryPostgres();
```

**Archivos que no toco:**

- `domain/book.ts` y `domain/books-repository.ts`: un libro sigue siendo lo mismo y el contrato no cambia.
- `application/books-service.ts`: solo habla con `BooksRepository`. No sabe qué base de datos hay detrás.
- `http/books-routes.ts`: solo habla con el servicio.
- Los otros adaptadores (memoria y Mongo): siguen ahí por si quiero volver a ellos.

No hace falta tocarlos porque ninguno importa nada de MongoDB. Los `import` van hacia dentro, así que cambiar una pieza de fuera no afecta a las de dentro.

## Pregunta 3: una regla nueva

**¿Dónde?** En `src/application/books-service.ts`, dentro de `validateBook`:

```ts
check("pages", isPositiveInt(body.pages) && (body.pages as number) <= 2000,
  "pages tiene que ser un entero entre 1 y 2000");
```

Va en el servicio porque es una regla de negocio y el servicio guarda las reglas. Las rutas solo traducen HTTP. Si la pongo ahí, otra entrada (un bot, un script) se la saltaría. Tampoco la pondría en el repositorio, porque tendría que repetirla en memoria, en Mongo y en cada adaptador futuro, y me podría olvidar de una.

**¿Qué responde la API con 3000 páginas?** Un `400`:

```json
{ "errors": { "pages": "pages tiene que ser un entero entre 1 y 2000" } }
```

El servicio no elige el 400. Lanza un `ValidationError`, y el middleware de errores de `index.ts` decide que eso es un 400. El código HTTP lo decide la parte de HTTP.

**¿Igual en memoria y en MongoDB?** Sí. El servicio valida antes de llamar al repositorio, así que un libro de 3000 páginas nunca llega ni al array ni a MongoDB. La regla está una sola vez y sirve para cualquier adaptador.
