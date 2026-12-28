import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { type bookSchemaType } from "../app/zod-schemas";

type BookCsvRow = Omit<bookSchemaType, "digital"> & { digital: string };

// import { PrismaClient } from "../app/generated/prisma/client";

const date = new Date(0);

console.log(date.toISOString()); // "1970-01-01T00:00:00.000Z"

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
async function main() {
  const filePath = path.join(__dirname, "../public/books.csv");
  const fileContent = fs.readFileSync(filePath, "utf8");

  const records = parse<BookCsvRow>(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: false,
  });

  // create: {
  //   isbn: row.isbn,
  //   title: row.title,
  //   author: row.author,
  //   pageCount: Number(row.pageCount),
  // },

  for (const row of records) {
    // const digital = row.digital.trim().toLowerCase() === "true";
    const digital = row.digital.trim().toLowerCase() === "true";

    await prisma.book.upsert({
      where: { id: Number(row.id) }, // Use a unique field to avoid duplicates
      update: { title: row.title, author: row.author },
      create: {
        id: Number(row.id),
        title: row.title,
        author: row.author,
        pageCount: Number(row.pageCount),
        isbn: row.isbn,
        description: row.description,
        genre: row.genre,
        publisher: row.publisher?.trim() || null,
        digital,
        startedReading: row.startedReading,
        finishedReading: row.finishedReading,
        publishedAt: row.publishedAt,
        coverImageUrl: row.coverImageUrl,
        language: row.language,
        createdAt: date.toISOString(),
        updatedAt: date.toISOString(),
      },
    });
  }
}
main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
