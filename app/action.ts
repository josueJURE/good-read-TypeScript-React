"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { bookSchema } from "./zod-schemas";

export async function submitBookInfo(
  _previousState: { message: string },
  formData: FormData
) {
  const pageCounter = Number(formData.get("pageCount"));

  // A checked checkbox submits "on"; an unchecked checkbox is omitted.
  const digitalBoolean = formData.get("digital");

  const publishedAtInput = formData.get("publishedAt");

  const readingStart = formData.get("StartedReading");
  const readingEnd = formData.get("FinishedReading");

  console.log(typeof readingStart )
  console.log("readingStart", readingStart )

  function parseFormDate(value: FormDataEntryValue | null): Date | null {
    return typeof value === "string" && value.trim() !== ""
      ? new Date(value)
      : null;
  }

  try {
    const bookSchemaValidation = bookSchema.parse({
      title: formData.get("title"),
      author: formData.get("author"),
      pageCount: pageCounter,
      isbn: formData.get("isbn"),
      description: formData.get("description"),
      genre: formData.get("genre"),
      publisher: formData.get("publisher"),
      publishedAt: parseFormDate(publishedAtInput),
      coverImageUrl: formData.get("coverImageUrl"),
      language: formData.get("language"),
      startedReading: formData.get("StartedReading"),
      finishedReading: formData.get("FinishedReading"),
      digital: Boolean(digitalBoolean),
    });

    const {
      title,
      startedReading,
      finishedReading,
      author,
      pageCount,
      isbn,
      description,
      genre,
      publisher,
      publishedAt,
      coverImageUrl,
      language,
      digital,
    } = bookSchemaValidation;

    console.log("digitalBoolean", digitalBoolean);
    console.log(typeof digital);

    await prisma.book.create({
      data: {
        title,
        startedReading,
        finishedReading,
        author,
        pageCount,
        isbn,
        description,
        genre,
        publisher,
        publishedAt,
        coverImageUrl,
        language,
        digital,
      },
    });
    return { message: "Book information submitted." };
  } catch (err) {
    console.error("Failed to save book:", err);
    if (err instanceof z.ZodError) {
      return { message: err.issues[0]?.message ?? "Invalid book" };
    }
  }

  return { message: "Could not save the book. Please try again." };
}
