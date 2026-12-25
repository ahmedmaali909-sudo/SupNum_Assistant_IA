const questions = [
  { q: "Qu’est-ce que SupNum AI ?", a: "Un assistant destiné aux étudiants de SupNum, en cours de développement." },
  { q: "D’où viennent les réponses ?", a: "Des documents officiels de l’institut. Dans cette version, les réponses sont simulées." },
  { q: "Quelles langues puis-je utiliser ?", a: "Le français et l’arabe." },
  { q: "L’assistant peut-il se tromper ?", a: "Oui. Vérifiez toujours les informations importantes dans le document source." },
];

export default function FAQ() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 pb-16">
      <h2 className="text-2xl font-bold">Questions fréquentes</h2>
      <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
        {questions.map((item) => (
          <details key={item.q} className="py-4">
            <summary className="cursor-pointer font-medium">{item.q}</summary>
            <p className="mt-2 text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
