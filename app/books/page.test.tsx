import { afterEach, beforeEach, expect, jest, test, it } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { bookSchemaType } from "../zod-schemas";
import DisplayBooks from "./page";
import { getUniqueBookValues } from "./page";

type fieldType = {
  field:  "language" | "genre"
}

export const books = [
  {
    author: "Mark Twain",
    coverImageUrl:
      "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcT8MsFjNdwLtylUT63trYXtuUlV_6zA5XAeRZm5P6VG6WQVwSnMQ336iMiE0K_UZCeKIR7sh0Al-fTaQ93esClS7Xc_bKbeaQbbsM2S5ns&usqp=CAc",
    description: "Very good book",
    digital: false,
    finishedReading: "1970-01-01T00:00:00.000Z",
    genre: "Adventures",
    id: 1,
    isbn: "1234567890",
    language: "English",
    pageCount: 250,
    publishedAt: "1970-01-01T00:00:00.000Z",
    publisher: "Pinguin",
    startedReading: "1970-01-01T00:00:00.000Z",
    title: "Tom Saywer",
  },
  {
    author: "Roland Lazenby",
    coverImageUrl:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTvYPuc6p33hAzZ2H1Rm5xvCjSb9gvmBA5aLmCuRbkfw&s",
    description: "Book about the Greatest Sportsman of All Times",
    digital: false,
    finishedReading: "1970-01-01T00:00:00.000Z",
    genre: "Sports",
    id: 3,
    isbn: "9789895626221",
    language: "Portuguese",
    pageCount: 715,
    publishedAt: "1970-01-01T00:00:00.000Z",
    publisher: "Pinguin",
    startedReading: "1970-01-01T00:00:00.000Z",
    title: "Micheal Jordan A Vida",
  },
  {
    author: "Jeph Loeb with art by Tim Sale",
    coverImageUrl:
      "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTiZFtKlIxqtldRDepUkyLll1tx7za9HAYJPtsixrbNMJUwDmAM2WLIpVgNX1O3l-k1kPpDBoBLkQBC1axEDgQlvXEe_R3niSzYVTEU6OL02HSoElrJxW4ssg&usqp=CAc",
    description:
      "Written by JEPH LOEB Art and cover by TIM SALE From the early days of Batman’s crimefighting career, this new edition of the classic mystery involves a killer who strikes only on holidays. Working with Harvey Dent and Lieutenant Gordon, Batman races to discover who Holiday is! Collected from the original 13-issue series",
    digital: false,
    finishedReading: "1970-01-01T00:00:00.000Z",
    genre: "Comics",
    id: 4,
    isbn: "9781401232597",
    language: "English",
    pageCount: 384,
    publishedAt: "1970-01-01T00:00:00.000Z",
    publisher: "DC comics",
    startedReading: "1970-01-01T00:00:00.000Z",
    title: "Batman The Long Halloween",
  },
  {
    author: "James W Heisig",
    coverImageUrl:
      "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQq-F4RQ2I-qoP3usQ5sDrtMiYjzKLzKKBZl_lr2_YUaSK72VTfLUxr9t4Ltzzw5zk9RgZRcx2yo1A8CNrhRcUMzI4wV4Uu&usqp=CAc",
    description: "bb",
    digital: true,
    finishedReading: "2026-10-31T00:00:00.000Z",
    genre: "Language Learning",
    id: 5,
    isbn: "2010049981",
    language: "English",
    pageCount: 500,
    publishedAt: null,
    publisher: "Nathan",
    startedReading: "2026-09-28T00:00:00.000Z",
    title: "RTK",
  },
  {
    author: "David Flanagan",
    coverImageUrl:
      "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTzmEoo_SHSwxD9PmNgQHIzzcZTDQvDy0DcOkwY3yKQc_-0JY8p5br0f90j6pH6WAzKE-NUXapmd_qBj8Ye5A-1Usn9JPXZOQyjLyRPnto&usqp=CAc",
    description: "book on JS",
    digital: false,
    finishedReading: "2026-11-11T00:00:00.000Z",
    genre: "Software Development",
    id: 6,
    isbn: "9781491952027",
    language: "English",
    pageCount: 500,
    publishedAt: null,
    publisher: "O’REILLY",
    startedReading: "2026-10-26T00:00:00.000Z",
    title: "JavaScript the ultimate guide",
  },
];

const adventureBook: bookSchemaType = {
  author: "Mark Twain",
  digital: false,
  finishedReading: "1970-01-01T00:00:00.000Z",
  genre: "Adventure",
  id: 1,
  isbn: "1234567890",
  language: "English",
  pageCount: 250,
  publishedAt: null,
  startedReading: "1970-01-01T00:00:00.000Z",
  title: "Tom Sawyer",
};

function booksResponse(books: bookSchemaType[]) {
  return {
    ok: true,
    json: async () => ({ success: true as const, books }),
  };
}

const fetchMock =
  jest.fn<(url: string) => Promise<ReturnType<typeof booksResponse>>>();
const originalFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");

beforeEach(() => {
  fetchMock.mockReset();
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: fetchMock,
  });
});

afterEach(() => {
  if (originalFetch) {
    Object.defineProperty(globalThis, "fetch", originalFetch);
  } else {
    Reflect.deleteProperty(globalThis, "fetch");
  }
});

test("loads books from the API and displays them", async () => {
  fetchMock.mockResolvedValue(booksResponse([adventureBook]));

  render(<DisplayBooks />);

  expect(
    await screen.findByRole("heading", { name: "Tom Sawyer" })
  ).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith("/api/books");
});

test("filters books when a genre is selected", async () => {
  const otherBook: bookSchemaType = {
    ...adventureBook,
    author: "Jane Austen",
    genre: "Romance",
    id: 2,
    isbn: "9780141439518",
    title: "Pride and Prejudice",
  };
  const genreUrl = "/api/retrieve-per-genre?genre=Adventure";

  fetchMock.mockImplementation(async (url) => {
    if (url === "/api/books") return booksResponse([adventureBook, otherBook]);
    if (url === genreUrl) return booksResponse([adventureBook]);
    throw new Error(`Unexpected request: ${url}`);
  });

  render(<DisplayBooks />);

  await screen.findByRole("heading", { name: otherBook.title });
  fireEvent.click(screen.getByRole("button", { name: "Genres" }));
  fireEvent.click(await screen.findByRole("menuitem", { name: "Adventure" }));

  expect(fetchMock).toHaveBeenCalledWith(genreUrl);
  await waitFor(() => {
    expect(screen.queryByRole("heading", { name: otherBook.title })).toBeNull();
    expect(
      screen.getByRole("heading", { name: adventureBook.title })
    ).toBeTruthy();
  });
});

it.only("test if getUniqueBookValues() doesn't return duplicate", () => {
  const input = books;
  const result = getUniqueBookValues(input, "language");
  expect(result).toStrictEqual(["English", "Portuguese"]);
});
