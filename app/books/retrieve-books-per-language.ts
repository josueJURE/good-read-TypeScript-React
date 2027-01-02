import {
  apiErrorSchema,
  bookSchemaResponseSchema,
  type bookSchemaType,
  bookDeletionSchema,
} from "../zod-schemas";

type FetchBooksProps = {
  param: string | boolean;
  path: string;
};

export const fetchBooks = async ({
  param,
  path,
}: FetchBooksProps): Promise<bookSchemaType[]> => {
  const response = await fetch(`${path}=${encodeURIComponent(param)}`);

  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    const error = apiErrorSchema.safeParse(body);

    if (error.success) {
      throw new Error(error.data.error);
    }

    throw new Error(`Response status: ${response.status}`);
  }

  const data = bookSchemaResponseSchema.parse(await response.json());

  if (!data.success) {
    throw new Error(data.error);
  }

  return data.books;
};

export async function deleteBook(
  bookId: number | undefined
): Promise<{ success: true; message: string }> {
  const response = await fetch("/api/books", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: bookId }),
  });
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }
  const data = bookDeletionSchema.parse(await response.json());

  console.log("data", data);

  if (!data.success) {
    throw new Error(data.error);
  }

  return data;
}

export async function searchBox(param: string) {
  const response = await fetch(
    `/api/search-box-search?search=${encodeURIComponent(param)}`
  );

  // const data = await response.json();
  const data = bookSchemaResponseSchema.parse(await response.json());
  if (!data.success) {
    throw new Error(data.error);
  }

  if (!response.ok) {
    console.log("Sonething has gone wrong in you search box search");
    throw new Error("Sonething has gone wrong in you search box search");
  }

  return data.books;
}

export async function getBooks() {
  const response = await fetch("/api/books");
  const data = bookSchemaResponseSchema.parse(await response.json());

  if (!data.success) {
    throw new Error(data.error);
  }

  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  return data.books;
}
