const features = [
  { title: "Réponses avec sources", text: "Chaque réponse indique le document utilisé." },
  { title: "Français et arabe", text: "Posez votre question dans la langue de votre choix." },
  { title: "Historique", text: "Retrouvez vos conversations précédentes." },
  { title: "Mode sombre", text: "Un affichage confortable pour réviser le soir." },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <h2 className="text-2xl font-bold">Ce que fait l’assistant</h2>
      <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {features.map((f) => (
          <li key={f.title} className="border-l-4 border-[#06B6D4] pl-4">
            <h3 className="font-semibold text-[#1E3A8A]">{f.title}</h3>
            <p className="mt-1 text-slate-600">{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
