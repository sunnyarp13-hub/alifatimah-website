import Image from "next/image";

/** Lengkung mihrab; koordinat 0..1 supaya mengikuti ukuran bingkai. */
const ARCH = "M0 1V.34C0 .17 .28 .12 .5 0C.72 .12 1 .17 1 .34V1Z";

const PLACES = [
  { src: "/images/tanah-suci/kabah.jpg", city: "Makkah", name: "Ka’bah, Masjidil Haram", position: "50% 60%", zoom: "group-hover:scale-110" },
  { src: "/images/tanah-suci/nabawi.jpg", city: "Madinah", name: "Kubah Hijau, Masjid Nabawi", position: "60% 75%", zoom: "origin-bottom scale-[1.3] group-hover:scale-[1.38]" },
];

export default function TanahSuciArches() {
  return (
    <div className="relative mx-auto max-w-3xl">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d={ARCH} /></clipPath>
      </svg>
      <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(214,168,79,.28),transparent)]" />
      <div className="relative grid grid-cols-2 gap-4 sm:gap-8">
        {PLACES.map((p) => (
          <figure key={p.city} className="group">
            <div className="relative aspect-[3/5] sm:aspect-[2/3]">
              <div className="absolute inset-0 overflow-hidden [clip-path:url(#arch)]">
                <Image src={p.src} alt={p.name} fill priority sizes="(min-width: 768px) 55rem, 130vw"
                  style={{ objectPosition: p.position }} className={`object-cover transition duration-[1200ms] ${p.zoom}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-deep/30" />
              </div>
              {["inset-0", "-inset-2 opacity-40"].map((pos) => (
                <svg key={pos} aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none" className={`pointer-events-none absolute ${pos} h-[calc(100%)] w-full overflow-visible text-gold`}
                  style={pos === "inset-0" ? undefined : { width: "calc(100% + 1rem)", height: "calc(100% + 1rem)" }}>
                  <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </svg>
              ))}
              <figcaption className="absolute inset-x-2 bottom-4 text-center">
                <span className="block font-serif text-3xl italic text-gold sm:text-4xl">{p.city}</span>
                <span className="block text-xs text-white/80 sm:text-sm">{p.name}</span>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
      <span aria-hidden="true" className="absolute left-1/2 top-[30%] grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-gold bg-ink text-2xl text-gold sm:h-16 sm:w-16 sm:text-3xl">✦</span>
    </div>
  );
}
