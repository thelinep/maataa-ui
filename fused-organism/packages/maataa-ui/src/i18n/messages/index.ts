/**
 * Built-in translation catalogs, keyed by the English source text.
 * English needs no catalog: the source text is the English UI text.
 */

/** A translation catalog: English source text → translated text. */
export type Messages = Readonly<Record<string, string>>;

/** Explicit English catalog for new localized strings; existing UI English remains inline. */
export { en } from "./en";

/** English UI strings are the source text, so the default catalog is intentionally empty. */
