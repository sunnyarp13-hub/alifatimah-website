import type { Decor } from "@/lib/undangan/looks";

/** Hiasan gambar buatan sendiri (SVG); warnanya mengikuti tema. */
const leaf = "var(--look-leaf)", gold = "var(--color-gold)";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const f = (n: number) => Math.round(n * 10) / 10;

/** Pelepah palem: tulang melengkung dengan helai di kedua sisi. */
function Frond({ x = 0, y = 0, turn = 0, size = 1, color = leaf }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill={color} stroke={color}>
      <path d="M0 0Q70 -40 160 -6" fill="none" strokeWidth="2.5" />
      {range(13).map((i) => {
        const t = (i + 1) / 14, px = 2 * (1 - t) * t * 70 + t * t * 160, py = 2 * (1 - t) * t * -40 + t * t * -6, len = 62 * (1 - t * 0.6);
        return [1, -1].map((s) => <path key={`${i}${s}`} d={`M${f(px)} ${f(py)}q${f(len * 0.35)} ${f(s * len * 0.25)} ${f(len * 0.7)} ${f(s * len * 0.8)}q${f(-len * 0.55)} ${f(-s * len * 0.3)} ${f(-len * 0.7)} ${f(-s * len * 0.8)}z`} stroke="none" />);
      })}
    </g>
  );
}

/** Ranting berdaun bulat (eukaliptus). */
function Sprig({ x = 0, y = 0, turn = 0, size = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill={leaf}>
      <path d="M0 0Q60 -10 140 20" fill="none" stroke={leaf} strokeWidth="2" />
      {range(9).map((i) => <ellipse key={i} cx={14 + i * 15} cy={i % 2 ? 10 + i * 1.6 : -14 + i * 2.6} rx="10" ry="7" opacity={0.65 + (i % 3) * 0.15} transform={`rotate(${i % 2 ? 35 : -35} ${14 + i * 15} ${i % 2 ? 10 + i * 1.6 : -14 + i * 2.6})`} />)}
    </g>
  );
}

/** Rumput pampas: batang tipis berujung bulu. */
function Pampas({ x = 0, y = 0, turn = 0, size = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} stroke={gold} fill="none" strokeLinecap="round">
      <path d="M0 0Q6 -70 24 -130" strokeWidth="1.5" />
      {range(16).map((i) => { const px = 9 + i, py = -62 - i * 4.6, w = 26 - i * 1.2; return <path key={i} d={`M${px} ${py}q${f(-w * 0.7)} -4 ${-w} ${f(w * 0.5)}M${px} ${py}q${f(w * 0.6)} -8 ${w} ${f(w * 0.2)}`} strokeWidth="2.2" opacity=".75" />; })}
    </g>
  );
}

function Flower({ x = 0, y = 0, size = 1, color = leaf }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {range(6).map((i) => <ellipse key={i} cy="-15" rx="10" ry="16" fill={color} opacity=".8" transform={`rotate(${i * 60})`} />)}
      {range(5).map((i) => <ellipse key={i} cy="-8" rx="6" ry="9" fill="#fff" opacity=".55" transform={`rotate(${i * 72 + 30})`} />)}
      <circle r="6" fill={gold} />
    </g>
  );
}

const corners: Partial<Record<Decor, React.ReactNode>> = {
  daun: <><Sprig x={-8} y={24} turn={14} /><Sprig x={20} y={-8} turn={68} size={0.8} /></>,
  rustic: <><Frond x={-12} y={14} turn={24} size={0.95} /><Pampas x={-6} y={130} turn={28} /><Pampas x={6} y={150} turn={58} size={0.8} /></>,
  boho: <><Pampas x={-4} y={150} turn={32} size={1.1} /><Pampas x={4} y={140} turn={62} size={0.9} /><Frond x={-10} y={0} turn={38} size={0.6} /></>,
  pantai: <><Frond x={-10} y={10} turn={6} /><Frond x={-10} y={14} turn={42} size={0.85} /><Frond x={-6} y={6} turn={78} size={0.7} /></>,
  bunga: <><Sprig x={0} y={40} turn={10} size={0.8} /><Sprig x={30} y={0} turn={80} size={0.7} /><Flower x={30} y={30} size={1.3} /><Flower x={74} y={16} size={0.7} color={gold} /><Flower x={16} y={78} size={0.8} /></>,
  kisi: <g stroke={gold} fill="none" opacity=".8">{range(4).map((i) => <circle key={i} r={34 + i * 22} />)}{range(7).map((i) => <path key={i} d="M0 0H100" transform={`rotate(${i * 15})`} />)}<path d="M20 20h24v24H20z" /><path d="M20 20h24v24H20z" transform="rotate(45 32 32)" /></g>,
  deco: <g stroke={gold} fill="none">{range(13).map((i) => <path key={i} d={`M0 0H${i % 2 ? 92 : 128}`} transform={`rotate(${i * 7.5})`} strokeWidth={i % 2 ? 0.8 : 1.6} />)}<path d="M140 8H8v132" /><path d="M128 16H16v112" opacity=".6" /></g>,
  awan: <g fill="#fff">{[[24, 30, 1], [96, 78, 0.55]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 20a20 20 0 0 1 26-19a26 26 0 0 1 47-2a18 18 0 0 1 22 21z" opacity=".85" />)}<path d="M120 26l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill={gold} /></g>,
};

const bottoms: Partial<Record<Decor, React.ReactNode>> = {
  gunung: <><path d="M0 150L70 60l45 52 70-92 80 100 45-44 90 84v40H0z" fill={leaf} opacity=".35" /><path d="M0 180l90-78 60 50 68-66 92 92 40-32 50 40v14H0z" fill={leaf} opacity=".65" />{range(20).map((i) => <path key={i} d={`M${i * 21} ${178 + (i % 3) * 5}l9-${24 + (i % 4) * 8} 9 ${24 + (i % 4) * 8}z`} fill={leaf} />)}<rect y="178" width="400" height="22" fill={leaf} /></>,
  pantai: <><circle cx="200" cy="120" r="52" fill={gold} opacity=".55" />{[0, 1, 2].map((i) => <path key={i} d={`M0 ${132 + i * 22}${range(8).map(() => "q25 -14 50 0").join("")}V200H0z`} fill={leaf} opacity={0.45 + i * 0.25} />)}</>,
  rustic: <>{range(34).map((i) => <path key={i} d={`M${i * 12} 200q${(i % 5) - 2} -${30 + (i % 4) * 14} ${(i % 7) * 4 - 12} -${48 + (i % 5) * 13}`} fill="none" stroke={i % 3 ? leaf : gold} strokeWidth="2" strokeLinecap="round" />)}</>,
  boho: <><path d="M110 200v-60a90 90 0 0 1 180 0v60" fill="none" stroke={leaf} strokeWidth="10" opacity=".5" /><path d="M135 200v-60a65 65 0 0 1 130 0v60" fill="none" stroke={gold} strokeWidth="10" opacity=".7" /><path d="M0 200q90-46 200-8t200-12v20z" fill={leaf} opacity=".55" /></>,
  daun: <><Sprig x={-10} y={196} turn={-32} size={1.3} /><Sprig x={410} y={196} turn={212} size={1.3} /></>,
  bunga: <><Sprig x={0} y={196} turn={-30} /><Sprig x={400} y={196} turn={210} /><Flower x={22} y={180} size={1.5} /><Flower x={70} y={196} color={gold} /><Flower x={378} y={180} size={1.5} /><Flower x={330} y={196} color={gold} /></>,
  awan: <path d="M0 170a40 40 0 0 1 60-20a52 52 0 0 1 90 6a44 44 0 0 1 76 4a56 56 0 0 1 98-8a42 42 0 0 1 76 12v36H0z" fill="#fff" opacity=".75" />,
  kisi: <g stroke={gold} fill="none" opacity=".5">{range(10).map((i) => <path key={i} d={`M${i * 40 + 20} 160l20 20-20 20-20-20zM${i * 40 + 6} 166h28v28h-28z`} />)}</g>,
  deco: <g stroke={gold} fill="none" opacity=".8">{range(4).map((i) => <path key={i} d={`M${120 + i * 22} 200a${80 - i * 22} ${80 - i * 22} 0 0 1 ${160 - i * 44} 0`} />)}<path d="M0 199h400M0 192h110M290 192h110" /></g>,
};

/** Dua sudut atas (kanan dicerminkan). */
export function Corners({ decor, className = "" }: { decor: Decor; className?: string }) {
  if (!corners[decor]) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 ${className}`}>
      {["left-0", "right-0 -scale-x-100"].map((side) => <svg key={side} viewBox="0 0 160 160" className={`absolute top-0 size-32 ${side}`}>{corners[decor]}</svg>)}
    </div>
  );
}

/** Pemandangan di dasar sampul. */
export function Scenery({ decor, className = "" }: { decor: Decor; className?: string }) {
  if (!bottoms[decor]) return null;
  return <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none absolute inset-x-0 bottom-0 h-1/3 w-full ${className}`}>{bottoms[decor]}</svg>;
}
