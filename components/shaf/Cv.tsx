import { age, SECTIONS, type Participant } from "@/lib/shaf/fields";

/** Template CV ta'aruf. `hidden` = versi untuk ditukar: tanpa nama, kontak, tanggal lahir, dan wali. */
export default function Cv({ person, hidden }: { person: Participant; hidden: boolean }) {
  const { data, code } = person;
  return (
    <article className="rounded-2xl border border-gold/50 bg-white p-6 text-[#241a10] sm:p-10 print:border-0 print:p-0">
      <header className="border-b-2 border-gold pb-4 text-center">
        <p className="text-4xl text-gold-d">١</p>
        <h2 className="text-3xl tracking-[0.2em]">CV TA&apos;ARUF</h2>
        <p className="text-sm text-gold-d">1 SHAF by Alifatimah · {code}</p>
        <p className="mt-2 font-semibold">{hidden ? data.gender.split(" ")[0] : data.nama}, {age(data.lahir)} tahun · {data.domisili}</p>
      </header>
      {SECTIONS.map((section) => (
        <section key={section.title} className="mt-6 break-inside-avoid">
          <h3 className="mb-2 text-xl text-gold-d">{section.title}</h3>
          <dl>
            {section.fields.filter((f) => data[f.name] && !(hidden && f.secret)).map((f) => (
              <div key={f.name} className="grid gap-x-4 border-b border-black/10 py-1.5 text-sm sm:grid-cols-[14rem_1fr] print:grid-cols-[14rem_1fr]">
                <dt className="text-black/60">{f.label}</dt>
                <dd className="whitespace-pre-wrap break-words">{data[f.name]}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="mt-6 text-center text-xs text-black/50">Rahasia. Hanya untuk proses ta&apos;aruf, tidak untuk disebarkan.</p>
    </article>
  );
}
