DO $$
DECLARE
    highest_id bigint;
    next_id bigint;
BEGIN
    LOCK TABLE public."Book" IN SHARE ROW EXCLUSIVE MODE;

    SELECT MAX("id") INTO highest_id FROM public."Book";
    SELECT last_value + is_called::int INTO next_id FROM public."Book_id_seq";

    IF next_id <= highest_id THEN
        EXECUTE format('ALTER SEQUENCE public."Book_id_seq" RESTART WITH %s', highest_id + 1);
    END IF;
END;
$$;
