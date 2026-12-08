import ReferenceShell from "../components/reference-shell";
import { connection } from "next/server";
import type { ShellMode } from "@maataa/shell";

export default async function Page({ searchParams }: { searchParams: Promise<{ layout?: string }> }) {
  await connection();
  const requested = (await searchParams).layout;
  const initialMode: ShellMode = requested === "top" || requested === "compact" ? requested : "rail";
  return <ReferenceShell initialMode={initialMode} />;
}
