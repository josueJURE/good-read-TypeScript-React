"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { type bookSchemaType } from "../zod-schemas";

import { Input } from "@/components/ui/input";

import Dropdown from "@/app/components/drop-down-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDownIcon } from "lucide-react";

import { z } from "zod";
import BookEditForm from "../components/book-edit-form";
import { toast } from "@/components/ui/toast";
import {
  deleteBook,
  searchBox,
  getBooks,
  fetchBooks,
} from "./retrieve-books-per-language";

const formatter = new Intl.DateTimeFormat("en-UK", {
  year: "2-digit",
  month: "short",
  day: "2-digit",
  timeZone: "UTC",
});

// Signed calendar-day difference in UTC: end minus start, ignoring time of day.
function getDaysBetweenDates(start: Date, end: Date): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return (
    Math.floor(end.getTime() / millisecondsPerDay) -
    Math.floor(start.getTime() / millisecondsPerDay)
  );
}

export function getUniqueBookValues(
  books: bookSchemaType[],
  field: "language" | "genre" | "startedReading"
): string[] {
  return Array.from(new Set(books.map((book) => book[field])));
}

function formatReadingDuration(start: Date, end: Date): string {
  const difference = getDaysBetweenDates(start, end);
  if (!Number.isFinite(difference)) return "Reading dates unavailable";
  if (difference < 0) return "Finish date is before start date";

  // Include both the starting and finishing calendar dates.
  const days = difference + 1;
  return `Book read in ${days.toLocaleString("en")} ${
    days === 1 ? "day" : "days"
  }`;
}

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  style: "short",
  numeric: "auto",
});

export default function DisplayBooks() {
  const [books, setBooks] = useState<bookSchemaType[]>([]);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const [error, setError] = useState<string | null | undefined>(null);
  // const [Dateerro, setError] = useState<string | null>(null);

  const [editingBook, setEditingBook] = useState<bookSchemaType | null>(null);
  const [update, setUpdate] = useState<string | null>(null);
  const [languagesList, setLanguagesList] = useState<string[]>([]);
  const [genreList, setGenreList] = useState<string[]>([]);
  const [format, setFormat] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [startedReading, setStartedReading] = useState<string[]>([]);
  const [yearList, setYearList] = useState<string[]>([]);

  type HandleCatchBlockErrorProps = {
    err: z.ZodError | Error | unknown;
    fallbackMsg: string;
    setterErrorMsg: string;
  };

  const handleCatchBlockError = ({
    err,
    fallbackMsg,
    setterErrorMsg,
  }: HandleCatchBlockErrorProps): void => {
    if (err instanceof z.ZodError) {
      setError(err.issues[0]?.message ?? fallbackMsg);
    } else if (err instanceof Error) {
      setError(err.message);
    } else {
      setError(setterErrorMsg);
    }
  };

  function readingRate(pageCount: number, finishedReading: number): number {
    return pageCount / finishedReading;
  }

  function confirmBookDeletion() {
    return window.confirm(`are you sure you want to delete this book`);
  }

  const handlePerLanguageSelection = async (param: string) => {
    setError(null);
    try {
      setBooks(
        await fetchBooks({ param, path: "api/retrieve-per-language?language" })
      );
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Invalid book response",
        setterErrorMsg: "Could not load books by language",
      });
    }
  };

  const handleYearSelection = async (param: string) => {
    setError(null);
    try {
      setBooks(
        await fetchBooks({
          param,
          path: "/api/retrieve-per-start-year?start-year",
        })
      );
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Invalid book response",
        setterErrorMsg: "Could not load books by language",
      });
    }
  };

  const handleGenreSelect = async (param: string) => {
    setError(null);
    try {
      setBooks(
        await fetchBooks({ param, path: "/api/retrieve-per-genre?genre" })
      );
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Invalid book response",
        setterErrorMsg: "Couldn't load books by genre",
      });
    }
  };

  // Argument of type 'EventTarget & HTMLInputElement' is not assignable to parameter of type 'ChangeEvent<HTMLInputElement, Element>'.
  // Type 'EventTarget & HTMLInputElement' is missing the following properties from type 'ChangeEvent<HTMLInputElement, Element>': target, nativeEvent, currentTarget, bubbles, and 10 more.

  const handleBooksPerFormat = async (param: boolean) => {
    setError(null);
    try {
      setBooks(
        await fetchBooks({ param, path: "/api/retrieve-per-format?digital" })
      );
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Invalid book response",
        setterErrorMsg: "Couldn't load books by format",
      });
    }
  };

  const searchBoxHanlder = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setError(null);
    try {
      const searchLetters = event.currentTarget.value;

      let dataBooks = await searchBox(searchLetters);

      console.log("search", searchLetters);
      setBooks(dataBooks);
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Invalid book response",
        setterErrorMsg: "Couldn't find this book",
      });
    }
  };

  // https://example.com/?name=Jonathan&age=18
  // Argument of type 'string | ChangeEvent<HTMLInputElement, HTMLInputElement>' is not assignable to parameter of type 'string'.
  // Type 'ChangeEvent<HTMLInputElement, HTMLInputElement>' is not assignable to type 'string'.

  useEffect(() => {
    (async () => {
      try {
        const booksData = await getBooks();
        setBooks(booksData);
        setCurrentDate(new Date());
        setLanguagesList(getUniqueBookValues(booksData, "language"));
        setGenreList(getUniqueBookValues(booksData, "genre"));
        const startedReadingYear = Array.from(
          new Set(booksData.map((entry) => entry.startedReading.slice(0, 4)))
        );

        console.log("startedReading", startedReadingYear);

        setStartedReading(startedReadingYear);

        console.log("startedReading", startedReading);
      } catch (err) {
        handleCatchBlockError({
          err,
          fallbackMsg: "Invalid book",
          setterErrorMsg: "Could not load books",
        });
      }
    })();

    console.log("startedReading", startedReading);

    const clockInterval = window.setInterval(() => {
      setCurrentDate(new Date());
    }, 60_000);
    return () => window.clearInterval(clockInterval);
  }, []);

  console.log("startedReading outside useEffect", startedReading);

  useEffect(() => {
    console.log("2nd use effect languagesList", languagesList);
    console.log("startedReading in useEffect", startedReading);
    const years = Array.from(
      new Set(startedReading.map((entry) => entry.slice(0, 4)))
    );

    setYearList(years);

    console.log("unique date", years);
  }, [languagesList, startedReading]);

  const handleDeletion = async (bookId: number | undefined) => {
    if (bookId === undefined) {
      setError("This book has no ID.");
      return;
    }

    if (!confirmBookDeletion()) return;

    try {
      const { message } = await deleteBook(bookId);
      setBooks((currentBooks) =>
        currentBooks.filter((book) => book.id !== bookId)
      );
      toast.add({
        title: "updated",
        description: message,
      });
    } catch (err) {
      handleCatchBlockError({
        err,
        fallbackMsg: "Couldn't delete book",
        setterErrorMsg: "Couldn't delete book",
      });
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 font-sans text-zinc-950 sm:px-6 sm:py-14 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Your library
          </h1>
          <div className="grid grid-cols-2 gap-1">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {books.length === 1
                ? "your one read in one place"
                : `Your ${books.length} books in one place`}
            </p>

            <Dropdown
              label="Languages"
              options={languagesList}
              onSelect={handlePerLanguageSelection}
            />
            <Dropdown
              label="Genres"
              options={genreList}
              onSelect={handleGenreSelect}
            />
            <Dropdown
              label="years"
              options={startedReading}
              onSelect={handleYearSelection}
            />
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium shadow-xs hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                {format ? "Digital" : "Paper"}
                <ChevronDownIcon aria-hidden="true" className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-44 rounded-lg border border-zinc-200 bg-white p-1 text-zinc-950 shadow-md dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              >
                <DropdownMenuRadioGroup
                  aria-label="Book format"
                  value={format}
                  onValueChange={(value: boolean) => {
                    setFormat(value);
                    void handleBooksPerFormat(value);
                  }}
                >
                  {[true, false].map((option, index) => (
                    <DropdownMenuRadioItem
                      key={index}
                      value={option}
                      className="gap-2 rounded-md px-3 py-2 text-sm data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800 [&>span]:flex [&>span]:size-4 [&>span]:items-center [&>span]:justify-center [&>span]:rounded-full [&>span]:border [&>span]:border-zinc-400 [&>span>span]:size-2 [&>span>span]:rounded-full [&>span>span]:bg-current [&_svg]:hidden"
                    >
                      {option ? "Digital" : "Paper"}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Input onChange={(e) => searchBoxHanlder(e)} />
          </div>
          <div>
            {/* <h1>Which langauge are you reading in</h1>
            {languagesList.map((language) => (
              <DropdownCheckBox key={language}>{language}</DropdownCheckBox>
            ))} */}
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article
              key={book.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {editingBook === book ? (
                <BookEditForm
                  book={book}
                  onCancel={() => setEditingBook(null)}
                  onSave={(updatedBook, message, value) => {
                    console.log("updatedBook", updatedBook);
                    console.log("value", value);

                    if (value) return;

                    setBooks((currentBooks) =>
                      currentBooks.map((currentBook) =>
                        currentBook === book ? updatedBook : currentBook
                      )
                    );
                    setUpdate(message);
                    setEditingBook(null);
                    toast.add({
                      title: "updated",
                      description: message,
                    });
                  }}
                />
              ) : (
                <>
                  {book.coverImageUrl && (
                    <div className="relative h-56 border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800/50">
                      <Image
                        loading="eager"
                        src={book.coverImageUrl}
                        alt={`Cover of ${book.title}`}
                        fill
                        unoptimized
                        className="object-contain p-5"
                      />
                    </div>
                  )}

                  <header className="space-y-3 p-6 pb-4">
                    <span className="inline-flex max-w-full rounded-md border border-zinc-200 px-2 py-0.5 text-xs font-medium wrap-break-words dark:border-zinc-700">
                      {book.genre}
                    </span>
                    <div className="space-y-1.5">
                      <h2 className="text-xl leading-snug font-semibold tracking-tight wrap-break-words">
                        {book.title}
                      </h2>
                      <p className="text-sm wrap-break-words text-zinc-500 dark:text-zinc-400">
                        by {book.author}
                      </p>
                    </div>
                  </header>

                  <div className="flex-1 space-y-5 px-6 pb-6">
                    {book.description && (
                      <p className="text-sm leading-relaxed wrap-break-words text-zinc-600 dark:text-zinc-400">
                        {book.description}
                      </p>
                    )}
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                      <div className="min-w-0 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Pages
                        </dt>
                        <dd className="font-medium">{book.pageCount}</dd>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Language
                        </dt>
                        <dd className="font-medium wrap-break-words">
                          {book.language}
                        </dd>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Publisher
                        </dt>
                        <dd className="font-medium wrap-break-words">
                          {book.publisher || "Not listed"}
                        </dd>
                      </div>
                      <div className="col-span-2 min-w-0 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Started Reading
                        </dt>
                        <dd className="font-medium whitespace-nowrap">
                          {book.startedReading ? (
                            <time dateTime={book.startedReading}>
                              {formatter.format(new Date(book.startedReading))}
                              {currentDate && (
                                <>
                                  {" "}
                                  (
                                  {relativeTimeFormatter.format(
                                    getDaysBetweenDates(
                                      currentDate,
                                      new Date(book.startedReading)
                                    ),
                                    "day"
                                  )}
                                  )
                                </>
                              )}
                            </time>
                          ) : (
                            "Not listed"
                          )}
                        </dd>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Finished Reading
                        </dt>
                        <dd className="font-medium">
                          {book.finishedReading ? (
                            <div>
                              <time dateTime={book.finishedReading}>
                                {formatter.format(
                                  new Date(book.finishedReading)
                                )}
                              </time>
                              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                {formatReadingDuration(
                                  new Date(book.startedReading),
                                  new Date(book.finishedReading)
                                )}
                              </div>
                            </div>
                          ) : (
                            "Not listed"
                          )}
                        </dd>
                      </div>
                      <div>
                        <div>
                          Reading average
                          {book.finishedReading ? (
                            <div>
                              {Math.floor(
                                book.pageCount /
                                  Math.floor(
                                    1 +
                                      getDaysBetweenDates(
                                        new Date(book.startedReading),
                                        new Date(book.finishedReading)
                                      )
                                  )
                              )}
                            </div>
                          ) : (
                            "still being read"
                          )}
                        </div>
                      </div>

                      <div className="col-span-2 space-y-1">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          ISBN
                        </dt>
                        <dd className="font-mono text-xs break-all">
                          {book.isbn}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="px-6 pb-6"></div>

                  <footer className="flex justify-between border-t border-zinc-200 bg-zinc-50/70 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950/30">
                    <button
                      type="button"
                      onClick={() => setEditingBook(book)}
                      disabled={editingBook !== null}
                      aria-label={`Edit ${book.title}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium shadow-xs transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        await handleDeletion(book.id);
                      }}
                      type="button"
                      aria-label={`Delete ${book.title}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-red-600 shadow-xs transition-colors hover:border-red-200 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-red-400 dark:hover:border-red-900 dark:hover:bg-red-950/40"
                    >
                      Delete
                    </button>
                  </footer>
                </>
              )}
            </article>
          ))}
        </div>
        <div>{error}</div>
        <p role="status"></p>
        <button>Languages</button>
      </div>
    </main>
  );
}
