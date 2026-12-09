// Low-level Deezer API access: one function that makes a request and deals
// with everything that can go wrong. Nothing outside src/server/deezer/
// should call Deezer directly. Use the functions in ./index.ts instead.
import "server-only";

const BASE_URL = "https://api.deezer.com";
const TIMEOUT_MS = 8000; // give up on a request after 8 seconds
const MAX_RETRIES = 2; // retry twice if Deezer says we're going too fast

// Deezer's error code for "too many requests" (its limit is about 50 requests
// per 5 seconds). Its "not found" code is 800.
const QUOTA_EXCEEDED = 4;
const NOT_FOUND = 800;

export class DeezerError extends Error {
  constructor(
    message: string,
    readonly notFound = false,
  ) {
    super(message);
    this.name = "DeezerError";
  }
}

type DeezerErrorBody = { error?: { type: string; message: string; code: number } };

/**
 * GET a Deezer API path, e.g. deezerGet("/album/302127").
 * Throws DeezerError if the request fails, times out, or Deezer reports an error.
 */
export async function deezerGet<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(path, BASE_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));

  for (let attempt = 0; ; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      throw new DeezerError(`Couldn't reach Deezer (${path})`);
    }
    if (!response.ok) throw new DeezerError(`Deezer returned HTTP ${response.status} (${path})`);

    // Deezer reports most errors with a normal "200 OK" status and an "error"
    // object in the body, so every response has to be checked.
    let body: T & DeezerErrorBody;
    try {
      body = await response.json();
    } catch {
      throw new DeezerError(`Deezer sent a reply that isn't JSON (${path})`); // e.g. a maintenance page
    }
    if (!body.error) return body;

    if (body.error.code === QUOTA_EXCEEDED && attempt < MAX_RETRIES) {
      await sleep(1000 * (attempt + 1)); // wait 1s, then 2s, before retrying
      continue;
    }
    throw new DeezerError(
      `Deezer error ${body.error.code}: ${body.error.message} (${path})`,
      body.error.code === NOT_FOUND,
    );
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
