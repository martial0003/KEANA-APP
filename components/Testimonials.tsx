import RevealWrapper from "./RevealWrapper";

const avis = [
  {
    stars: 5,
    text: "Un véritable moment de détente, le soin visage a transformé ma peau dès la première séance.",
    name: "S. M.",
  },
  {
    stars: 5,
    text: "L'accueil est chaleureux, le cadre est magnifique. Je recommande à toutes mes amies.",
    name: "L. D.",
  },
  {
    stars: 5,
    text: "Mes ongles n'ont jamais été aussi beaux. Une vraie attention aux détails.",
    name: "N. P.",
  },
];

export default function Testimonials() {
  return (
    <section id="avis" className="max-w-6xl mx-auto px-8 py-20">
      <RevealWrapper className="mb-12">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
          Avis
        </span>
        <h2 className="text-3xl mt-3 text-[#14301F]">
          Ce qu&apos;en disent nos clientes
        </h2>
      </RevealWrapper>

      <div className="grid sm:grid-cols-3 gap-7">
        {avis.map((a) => (
          <RevealWrapper
            key={a.name}
            className="bg-white rounded-2xl p-8 border-l-4"
            style={{ borderColor: "#B7893F" }}
          >
            <div className="text-[#B7893F] mb-3 text-lg">{"★".repeat(a.stars)}</div>
            <p className="text-sm text-[#41594B] mb-4">{a.text}</p>
            <div className="font-semibold text-sm text-[#14301F]">— {a.name}</div>
          </RevealWrapper>
        ))}
      </div>
    </section>
  );
}
