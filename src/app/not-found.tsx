import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-3xl font-semibold text-ink">Nothing to show here.</h1>
      <p className="mt-3 text-sm leading-6 text-moss">The report or page you requested could not be found.</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-10 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-moss"
      >
        Generate a benchmark
      </Link>
    </main>
  );
}
