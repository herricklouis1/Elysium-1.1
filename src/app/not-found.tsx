import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div>
        <p className="font-display text-7xl text-[var(--accent)]">404</p>
        <h1 className="mt-2 text-xl font-semibold">This page went to zero.</h1>
        <p className="mt-2 text-[var(--muted)]">The video or creator you&apos;re looking for isn&apos;t on Elysium (anymore).</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-full bg-[var(--accent)] px-5 font-semibold text-black">
          Back to For You
        </Link>
      </div>
    </div>
  );
}
