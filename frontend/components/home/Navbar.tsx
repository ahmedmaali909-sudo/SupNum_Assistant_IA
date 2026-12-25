import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-[#1E3A8A]">
          SupNum AI
        </Link>
        <div className="flex items-center gap-2 text-sm font-medium">
          <a href="#faq" className="hidden px-3 py-2 hover:underline sm:inline">
            FAQ
          </a>
          <Link href="/auth/login" className="rounded-lg px-3 py-2 hover:bg-slate-100">
            Connexion
          </Link>
          <Link href="/auth/register" className="rounded-lg border border-[#1E3A8A] px-3 py-2 text-[#1E3A8A] hover:bg-blue-50">
            Inscription
          </Link>
        </div>
      </nav>
    </header>
  );
}
