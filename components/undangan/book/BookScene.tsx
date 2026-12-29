"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { THEMES } from "@/lib/undangan/theme";
import type { InvitationData } from "@/lib/undangan/types";
import Book, { type BookProgress } from "./Book";
import { BOOK } from "./geometry";
import type { Fonts } from "./textures";

/** Kamera: tiga-perempat saat tertutup, mendekati tegak lurus saat terbuka; menyesuaikan layar. */
function CameraRig({ progress }: { progress: RefObject<BookProgress> }) {
  const size = useThree((s) => s.size);
  const look = useRef(new THREE.Vector3());
  const drift = useRef(0);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const lookGoal = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, pointer, clock }, delta) => {
    const open = THREE.MathUtils.smoothstep(progress.current.cover, 0, 1);
    const aspect = size.width / size.height;
    const tan = Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2));
    const landscape = aspect > 1.05;
    // Di HP hanya halaman kanan yang diisi penuh; di layar lebar tampil satu bentang.
    const needW = THREE.MathUtils.lerp(BOOK.width * 1.4, landscape ? BOOK.width * 2.25 : BOOK.width * 1.12, open);
    const needH = BOOK.height * 1.45;
    const dist = Math.max(needW / (2 * tan * aspect), needH / (2 * tan));
    const centerX = THREE.MathUtils.lerp(0, landscape ? -BOOK.width / 2 : 0, open);
    const azimuth = THREE.MathUtils.lerp(0.42, 0, open) + Math.sin(clock.elapsedTime * 0.25) * 0.035 * (1 - open) + pointer.x * 0.07;
    const polar = THREE.MathUtils.lerp(0.66, 0.2, open) - pointer.y * 0.05; // sudut dari tegak lurus
    drift.current = Math.min(1, drift.current + delta / 3);
    const pull = 1 + (1 - THREE.MathUtils.smootherstep(drift.current, 0, 1)) * 0.22;

    lookGoal.set(centerX, BOOK.cover + BOOK.pages / 2, 0.08);
    goal.set(Math.sin(azimuth) * Math.sin(polar), Math.cos(polar), Math.cos(azimuth) * Math.sin(polar)).multiplyScalar(dist * pull).add(lookGoal);
    const k = 1 - Math.exp(-delta * 4);
    camera.position.lerp(goal, k);
    look.current.lerp(lookGoal, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

interface Props { data: InvitationData; progress: RefObject<BookProgress>; onOpen: () => void; onReady: () => void; onLost: () => void }

export default function BookScene({ data, progress, onOpen, onReady, onLost }: Props) {
  const theme = THEMES[data.templateId];
  const [fonts, setFonts] = useState<Fonts | null>(null);

  // R3F sengaja melepas konteks WebGL saat unmount; itu bukan kerusakan.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // Tekstur canvas harus menunggu font selesai dimuat.
  useEffect(() => {
    let alive = true;
    const css = getComputedStyle(document.body);
    const family = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const next: Fonts = { serif: family("--font-cormorant", "Georgia, serif"), sans: family("--font-jakarta", "system-ui, sans-serif"), arabic: family("--font-amiri", "serif") };
    Promise.all([
      document.fonts.load(`500 40px ${next.serif}`),
      document.fonts.load(`italic 500 40px ${next.serif}`),
      document.fonts.load(`500 40px ${next.sans}`),
      document.fonts.load(`400 40px ${next.arabic}`, "بسم"),
    ]).catch(() => {}).then(() => alive && setFonts(next));
    return () => { alive = false; document.body.style.cursor = ""; };
  }, []);

  if (!fonts) return null;

  return (
    <Canvas
      shadows="percentage"
      flat
      dpr={[1, 1.75]}
      camera={{ fov: 32, position: [3, 8, 8] }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => mounted.current && onLost())}
      aria-label="Buku undangan tiga dimensi"
      role="img"
    >
      <color attach="background" args={[theme.background]} />
      <ambientLight intensity={theme.ambient} />
      <directionalLight position={[-4, 6, 2.5]} intensity={theme.sun} color={theme.sunColor} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-5} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.012} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={theme.table} roughness={1} />
      </mesh>
      <ContactShadows position={[0, -0.008, 0]} scale={11} far={1.2} blur={2.4} opacity={0.4} resolution={512} color="#4c3a28" />
      <Book data={data} fonts={fonts} progress={progress} onOpen={onOpen} />
      <CameraRig progress={progress} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
