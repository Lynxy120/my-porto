import Link from "next/link";
import { ArrowLeftIcon, CompassIcon } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div
        aria-hidden
        className="absolute -top-32 left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/15"
      />
      <div
        aria-hidden
        className="absolute -bottom-40 right-0 size-[28rem] rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15"
      />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-8 text-center shadow-[0_30px_90px_-50px_rgba(2,132,199,0.7)] backdrop-blur-2xl sm:p-12 dark:border-sky-400/15 dark:bg-slate-900/70">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/15 text-sky-600 ring-1 ring-sky-500/20 dark:text-sky-300">
          <CompassIcon className="size-7" />
        </span>

        <p className="mt-6 text-6xl font-bold tracking-tight text-slate-900 dark:text-white">404</p>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Halaman tidak ditemukan
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The page you are looking for does not exist or may have moved. Let&apos;s get you back to
          the portfolio.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/35"
        >
          <ArrowLeftIcon className="size-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
