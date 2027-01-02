/** @jest-environment node */


import { fetchBooks, retrieveBooksPerLanguage } from "./retrieve-books-per-language";
import { expect, jest, test } from "@jest/globals";
import { NextRequest } from "next/server";


test("does the function select book per language", async () => {
  const expected = {
    success: true,
    books: [
      {
        id: 3,
        title: "Micheal Jordan A Vida",
        coverImageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTvYPuc6p33hAzZ2H1Rm5xvCjSb9gvmBA5aLmCuRbkfw&s",
        createdAt: new Date(0),
        isbn: "9789895626221",
        pageCount: 715,
        updatedAt: new Date(0),
        author: "Roland Lazenby",
        description: "Book about the Greatest Sportsman of All Times",
        genre: "Sports",
        language: "Portuguese",
        publishedAt: new Date(0),
        publisher: "Pinguin",
        digital: false,
        finishedReading: new Date(0),
        startedReading: new Date(0),
      },
    ],
  };
  const findMany = jest.fn<
    (query: { where: { language: string } }) => Promise<typeof expected.books>
  >().mockResolvedValue(expected.books);
  jest.doMock("@/lib/prisma", () => ({
    prisma: { book: { findMany } },
  }));
  const { GET } = await import("../api/retrieve-per-language/route");

  const response = await GET(
    new NextRequest("http://localhost:3000/api/retrieve-per-language?language=Portuguese")
  );

  expect(findMany).toHaveBeenCalledWith({ where: { language: "Portuguese" } });
  expect(await response.json()).toEqual(JSON.parse(JSON.stringify(expected)));
});

const fetchSpy = jest.spyOn(globalThis, 'fetch')

test("fetchBooks preserves the API error message on a failed request", async () => {
  fetchSpy.mockResolvedValueOnce(
    Response.json({ success: false, error: "Provide a genre" }, { status: 400 })
  );

  await expect(fetchBooks("", "/api/retrieve-per-genre?genre")).rejects.toThrow(
    "Provide a genre"
  );
});

test.each([
  ["an HTML response", "<h1>Service unavailable</h1>"],
  ["an empty body", null],
  ["an unexpected JSON response", JSON.stringify({ success: false })],
])("fetchBooks falls back to the HTTP status for %s", async (_description, body) => {
  fetchSpy.mockResolvedValueOnce(new Response(body, { status: 503 }));

  await expect(
    fetchBooks("Sports", "/api/retrieve-per-genre?genre")
  ).rejects.toThrow("Response status: 503");
});

test("we test a function to retrieve books per language", async () => {
      fetchSpy.mockResolvedValueOnce(Response.json({
        success: true,
        books: [
          {
            id: 3,
            title: "Micheal Jordan A Vida",
            coverImageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTvYPuc6p33hAzZ2H1Rm5xvCjSb9gvmBA5aLmCuRbkfw&s",
            createdAt: "1970-01-01T00:00:00.000Z",
            isbn: "9789895626221",
            pageCount: 715,
            updatedAt: "1970-01-01T00:00:00.000Z",
            author: "Roland Lazenby",
            description: "Book about the Greatest Sportsman of All Times",
            genre: "Sports",
            language: "Portuguese",
            publishedAt: "1970-01-01T00:00:00.000Z",
            publisher: "Pinguin",
            digital: false,
            finishedReading: "1970-01-01T00:00:00.000Z",
            startedReading: "1970-01-01T00:00:00.000Z",
          
          },
        ],
      }))

    const data = await retrieveBooksPerLanguage("Portuguese")

      expect(data).toEqual([
    
        
        {
          id: 3,
          title: "Micheal Jordan A Vida",
          coverImageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTvYPuc6p33hAzZ2H1Rm5xvCjSb9gvmBA5aLmCuRbkfw&s",
          createdAt: "1970-01-01T00:00:00.000Z",
          isbn: "9789895626221",
          pageCount: 715,
          updatedAt: "1970-01-01T00:00:00.000Z",
          author: "Roland Lazenby",
          description: "Book about the Greatest Sportsman of All Times",
          genre: "Sports",
          language: "Portuguese",
          publishedAt: "1970-01-01T00:00:00.000Z",
          publisher: "Pinguin",
          digital: false,
          finishedReading: "1970-01-01T00:00:00.000Z",
          startedReading: "1970-01-01T00:00:00.000Z",
        
        },
      ])


})
