import Link from "next/link";

export default function Footer() {
  return (
    <footer id="contact" className="max-w-6xl mx-auto px-8 py-16">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        {/* Marque */}
        <div>
          <img src="/logo.png" alt="Keana Beauté" className="h-14 w-auto mb-4" />
          <p className="text-sm text-[#41594B]">
            Institut de beauté — bien-être &amp; cosmétique. Soins visage,
            corps, onglerie.
          </p>
          <p className="text-sm text-[#41594B] mt-2">
            Recevez nos promos en exclusivité par WhatsApp en vous inscrivant
            dans votre espace cliente.
          </p>
        </div>

        {/* Horaires */}
        <div>
          <h4 className="text-base mb-4 text-[#14301F]">Horaires</h4>
          <p className="text-sm text-[#41594B]">Mardi – Vendredi : 9h – 19h</p>
          <p className="text-sm text-[#41594B]">Samedi : 9h – 17h</p>
          <p className="text-sm text-[#41594B]">Dimanche &amp; Lundi : fermé</p>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-base mb-4 text-[#14301F]">Contact</h4>
          <a href="tel:0708114984" className="block text-sm text-[#41594B] hover:text-[#1B5E3C] mb-2">
            07 08 11 49 84
          </a>
          <a href="tel:0574882265" className="block text-sm text-[#41594B] hover:text-[#1B5E3C] mb-2">
            05 74 88 22 65
          </a>
          <p className="text-sm text-[#41594B]">Abidjan, Côte d&apos;Ivoire</p>
          <p className="text-xs text-[#41594B] mt-3">
            💳 Orange Money · Wave · MTN Money · Espèces
          </p>
        </div>

        {/* Liens */}
        <div>
          <h4 className="text-base mb-4 text-[#14301F]">Liens</h4>
          <a href="#" className="block text-sm text-[#41594B] hover:text-[#1B5E3C] mb-2">Instagram</a>
          <a href="#" className="block text-sm text-[#41594B] hover:text-[#1B5E3C] mb-2">Facebook</a>
          <a
            href="https://wa.me/2250708114984"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-[#41594B] hover:text-[#1B5E3C] mb-2"
          >
            WhatsApp
          </a>
          <Link
            href="/espace-client"
            className="block text-sm font-semibold text-[#1B5E3C] hover:underline"
          >
            Mon espace cliente
          </Link>
        </div>
      </div>

      <div className="border-t border-[#14301F]/10 pt-6 flex flex-wrap justify-between text-xs text-[#41594B] gap-2">
        <span>© {new Date().getFullYear()} Keana Beauté. Tous droits réservés.</span>
        <Link href="/admin" className="hover:text-[#1B5E3C] opacity-40 hover:opacity-100 transition-opacity">
          Administration
        </Link>
      </div>
    </footer>
  );
}
