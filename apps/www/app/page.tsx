import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-2xl font-semibold">Helvane</h1>
      <p className="body-6 mt-2 text-fg-muted">Component QA pages</p>
      <ul className="mt-6">
        <li>
          <Link href="/qa/issue-stack" className="title-4 underline underline-offset-4">
            Issue Stack
          </Link>
        </li>
        <li className="mt-2">
          <Link href="/qa/dither-wave" className="title-4 underline underline-offset-4">
            Dither Wave
          </Link>
        </li>
      </ul>
    </main>
  );
}
