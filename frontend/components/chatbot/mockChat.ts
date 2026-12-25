// Réponses SIMULÉES. Plus tard, seul ce fichier changera :
// askAssistant() appellera POST /api/chat et renverra la même forme.
import type { Source } from "./types";

export type Reply = { content: string; sources: Source[] };

type Topic = { keywords: string[]; fr: Reply; ar: Reply };

const note = {
  fr: "\n\n*Réponse simulée : informations fictives.*",
  ar: "\n\n*إجابة تجريبية: المعلومات وهمية.*",
};

const topics: Topic[] = [
  {
    keywords: ["stage", "تدريب", "تربص"],
    fr: {
      content:
        "Pour valider ton **stage de L2** :\n\n1. Trouver une structure d'accueil avant le **15 avril**.\n2. Faire signer la convention de stage.\n3. Déposer le rapport une semaine avant la soutenance.",
      sources: [{ file: "Règlement_intérieur.pdf", page: 12 }],
    },
    ar: {
      content:
        "للمصادقة على **تدريب L2**:\n\n1. إيجاد مؤسسة مستقبِلة قبل **15 أبريل**.\n2. توقيع اتفاقية التدريب.\n3. تسليم التقرير قبل المناقشة بأسبوع.",
      sources: [{ file: "Règlement_intérieur.pdf", page: 12 }],
    },
  },
  {
    keywords: ["sql", "quiz", "اختبرني", "قواعد البيانات"],
    fr: {
      content:
        "Mini quiz **SQL** :\n\n1. Quel mot-clé supprime les doublons d'un `SELECT` ?\n2. Quelle clause filtre les résultats **après** un `GROUP BY` ?\n\nEnvoie tes réponses !",
      sources: [{ file: "Syllabus_L2_Info.pdf", page: 7 }],
    },
    ar: {
      content:
        "اختبار قصير في **SQL**:\n\n1. ما الكلمة التي تحذف التكرار في `SELECT`؟\n2. ما الشرط الذي يصفّي النتائج **بعد** `GROUP BY`؟\n\nأرسل إجاباتك!",
      sources: [{ file: "Syllabus_L2_Info.pdf", page: 7 }],
    },
  },
  {
    keywords: ["récursivité", "python", "العودية", "التكرار الذاتي", "بايثون"],
    fr: {
      content:
        "La **récursivité** : une fonction qui s'appelle elle-même. Il faut toujours un *cas de base*.\n\n```python\ndef factorielle(n):\n    if n <= 1:  # cas de base\n        return 1\n    return n * factorielle(n - 1)\n\nprint(factorielle(5))  # 120\n```",
      sources: [{ file: "Syllabus_L2_Info.pdf", page: 4 }],
    },
    ar: {
      content:
        "**العودية** هي أن تستدعي الدالة نفسها، ويجب أن تكون لها دائماً *حالة توقف*.\n\n```python\ndef factorial(n):\n    if n <= 1:  # base case\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(5))  # 120\n```",
      sources: [{ file: "Syllabus_L2_Info.pdf", page: 4 }],
    },
  },
  {
    keywords: ["examen", "calendrier", "date", "امتحان", "التقويم", "موعد"],
    fr: {
      content:
        "Calendrier des examens :\n\n| Épreuve | Période |\n|---|---|\n| Contrôles continus | 18 – 22 janvier |\n| Examens finaux S3 | 1 – 10 février |\n| Rattrapage | début mars |",
      sources: [{ file: "Calendrier_2026.pdf", page: 2 }],
    },
    ar: {
      content:
        "تقويم الامتحانات:\n\n| الامتحان | الفترة |\n|---|---|\n| المراقبة المستمرة | 18 – 22 يناير |\n| الامتحانات النهائية S3 | 1 – 10 فبراير |\n| الدورة الاستدراكية | بداية مارس |",
      sources: [{ file: "Calendrier_2026.pdf", page: 2 }],
    },
  },
];

export async function askAssistant(question: string): Promise<Reply> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const lang = /[\u0600-\u06FF]/.test(question) ? "ar" : "fr";
  const q = question.toLowerCase();
  const topic = topics.find((t) => t.keywords.some((k) => q.includes(k)));

  if (!topic) {
    return {
      content:
        (lang === "ar"
          ? "لم أجد هذه المعلومة في المستندات المتاحة. جرّب سؤالاً عن التدريب أو الامتحانات."
          : "Je n'ai pas trouvé cette information dans les documents. Essaie une question sur le stage ou les examens.") +
        note[lang],
      sources: [],
    };
  }

  const reply = topic[lang];
  return { content: reply.content + note[lang], sources: reply.sources };
}
