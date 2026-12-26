import type { PostgrestSingleResponse } from "@supabase/supabase-js";
import { stripPrivate } from "@/lib/data/public-columns";

// How the public pages read the database. Supabase doesn't throw when a read fails: it hands
// back an error and no data. Taking that for "no rows" is worse than an error, because the
// answer is cached: the site then says there are no events until the entry runs out. So a
// failed read throws. Next then keeps the last good answer, and the last good page.

// Table (42P01, PGRST205) or column (42703) not in the database yet: an answer, not a failure.
const NOT_THERE = ["42P01", "PGRST205", "42703"];
// Busy or timed out. The client itself already repeats 503, 520 and lost connections.
const BUSY = [429, 500, 502, 504];
const WAITS = [500, 1500, 4000];

const failure = ({ status, error }: PostgrestSingleResponse<unknown>) => new Error(`Database read failed (${error?.code || status}): ${error?.message || "no message"}`);

/** Runs a read and throws if it failed. `error` is only ever set when the table or column doesn't exist yet. */
export async function ask<T>(run: () => PromiseLike<PostgrestSingleResponse<T>>, waits = WAITS): Promise<PostgrestSingleResponse<T>> {
  for (let tries = 0; ; tries++) {
    const answer = await run();
    if (!answer.error || NOT_THERE.includes(answer.error.code)) return answer;
    if (tries === waits.length || !BUSY.includes(answer.status)) throw failure(answer);
    await new Promise((done) => setTimeout(done, waits[tries]));
  }
}

/** The data of a read whose table and columns must exist. */
export async function read<T>(run: () => PromiseLike<PostgrestSingleResponse<T>>, waits = WAITS): Promise<T> {
  const answer = await ask(run, waits);
  if (answer.error) throw failure(answer);
  return answer.data;
}

// The column list is built at run time, so the client can't type the rows; they are plain records.
type Row = Record<string, unknown>;

/** Runs a read with the public column list; if a column doesn't exist yet, again with "*". */
export async function readPublic(run: (columns: string) => PromiseLike<PostgrestSingleResponse<unknown>>, columns: string): Promise<Row[]> {
  const first = await ask(() => run(columns));
  if (!first.error) return first.data as Row[];
  return stripPrivate((await read(() => run("*"))) as Row[]);
}
