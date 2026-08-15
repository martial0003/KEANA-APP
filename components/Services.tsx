import RevealWrapper from "./RevealWrapper";

const soins = [
  {
    icon: "✨",
    title: "Soins du visage",
    desc: "Nettoyage, hydratation profonde, soins anti-âge sur-mesure selon votre type de peau.",
    prix: "Dès 5 000 FCFA",
  },
  {
    icon: "🪷",
    title: "Épilation",
    desc: "À la cire, précise et douce, pour une peau lisse qui dure.",
    prix: "Dès 2 000 FCFA",
  },
  {
    icon: "💅",
    title: "Onglerie",
    desc: "Manucure classique, pose gel et nail art selon vos envies.",
    prix: "Dès 3 000 FCFA",
  },
  {
    icon: "🌿",
    title: "Soins du corps",
    desc: "Gommage, enveloppement et massage relaxant pour un corps apaisé.",
    prix: "Dès 7 000 FCFA",
  },
  {
    icon: "👁️",
    title: "Regard",
    desc: "Extension de cils, rehaussement et teinture pour un regard intense.",
    prix: "Dès 8 000 FCFA",
  },
  {
    icon: "💄",
    title: "Maquillage",
    desc: "Jour, soirée ou événement : un maquillage qui vous ressemble.",
    prix: "Dès 5 000 FCFA",
  },
];

export default function Services() {
  return (
    <section id="soins" className="max-w-6xl mx-auto px-8 py-20">
      <RevealWrapper className="mb-14">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
          Nos soins
        </span>
        <h2 className="text-3xl mt-3 text-[#14301F]">
          Des rituels pensés pour chaque besoin
        </h2>
        <p className="text-[#41594B] mt-3 max-w-lg">
          De l&apos;entretien mensuel au soin d&apos;exception, chaque prestation est
          adaptée à votre peau et à votre rythme.
        </p>
      </RevealWrapper>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {soins.map((s) => (
          <RevealWrapper
            key={s.title}
            className="bg-white rounded-2xl p-8 hover:-translate-y-1 transition-transform duration-300 shadow-sm hover:shadow-md"
          >
            <div
              className="w-14 h-14 flex items-center justify-center text-2xl rounded-t-full rounded-b-sm border mb-5"
              style={{ background: "#FBF6EE", borderColor: "#D4AF6A" }}
            >
              {s.icon}
            </div>
            <h3 className="text-lg mb-2 text-[#14301F]">{s.title}</h3>
            <p className="text-sm text-[#41594B] mb-4">{s.desc}</p>
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#1B5E3C]">{s.prix}</span>
              <a
                href="#contact"
                className="text-sm font-semibold text-[#14301F] hover:text-[#1B5E3C]"
              >
                Réserver →
              </a>
            </div>
          </RevealWrapper>
        ))}
      </div>
    </section>
  );
}
