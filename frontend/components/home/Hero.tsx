import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-[#1E3A8A] text-white">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
            Posez vos questions sur SupNum
          </h1>
          <p className="mt-4 max-w-md text-blue-100">
            Règlement, stages, cours et plannings : des réponses en français ou en arabe, avec leur source.
          </p>
          <Link href="/chatbot" className="mt-8 inline-block rounded-xl bg-[#06B6D4] px-6 py-3 font-semibold text-slate-900 hover:bg-cyan-300">
            Commencer
          </Link>
        </div>
        <figure className="rounded-2xl bg-white p-5 text-sm text-slate-800">
          <figcaption className="mb-3 text-slate-500">Exemple de réponse (fictif)</figcaption>
          <p className="ml-auto w-fit rounded-xl bg-blue-50 px-4 py-2">Comment demander un stage ?</p>
          <p className="mt-3">La démarche est décrite dans le guide des stages de l’institut.</p>
          <p className="mt-3 w-fit rounded-md border border-cyan-500 px-2 py-1 text-xs">Guide_stages.pdf, page 2</p>
        </figure>
      </div>
    </section>
  );
}
