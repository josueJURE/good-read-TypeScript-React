-- Preserve the ISO datetime representation of existing dates.
ALTER TABLE "Book"
    ALTER COLUMN "startedReading" TYPE TEXT
        USING to_char("startedReading", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
