-- Record the Book schema changes already present on the drifted database.
ALTER TABLE "Book"
    ALTER COLUMN "isbn" DROP NOT NULL,
    ALTER COLUMN "pageCount" DROP NOT NULL,
    ALTER COLUMN "finishedReading" DROP NOT NULL,
    ALTER COLUMN "finishedReading" TYPE TEXT
        USING to_char("finishedReading", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    ALTER COLUMN "startedReading" DROP NOT NULL;
