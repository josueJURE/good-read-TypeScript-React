import { bookSchemaResponseSchema, type bookSchemaType } from "../zod-schemas";

export async function retrieveBooksPerLanguage(
  language: string
): Promise<bookSchemaType[]> {
  const response = await fetch(
    `/api/retrieve-per-language?language=${encodeURIComponent(language)}`,
    {
      method: "GET",
      headers: { "Content-type": "application/json" },
    }
  );
  if (!response.ok) {
    throw new Error("something has gone wrong");
  }

  const { books }: { books: bookSchemaType[] } = await response.json();
  return books;
}

export async function retrieveBooksPerGenre(
  genre: string
): Promise<bookSchemaType[]> {
  const response = await fetch(
    `/api/retrieve-per-genre?genre=${encodeURIComponent(genre)}`
  );
  const data = bookSchemaResponseSchema.parse(await response.json());

  if (!data.success) {
    throw new Error(data.error);
  }
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  return data.books;
}

export async function retrieveBooksPerFormat(
  digital: boolean
): Promise<bookSchemaType[]> {
  const response = await fetch(
    `/api/retrieve-per-format?digital=${encodeURIComponent(digital)}`,
    {
      method: "GET",
      headers: { "Content-type": "application/json" },
    }
  );

  const data = bookSchemaResponseSchema.parse(await response.json());

  if (!data.success) {
    throw new Error(data.error);
  }
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  return data.books;

  


}
