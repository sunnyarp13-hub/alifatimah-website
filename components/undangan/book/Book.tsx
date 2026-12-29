"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { THEMES } from "@/lib/undangan/theme";
import type { InvitationData } from "@/lib/undangan/types";
import { BOOK, PAGE_TOP, bendPage, createPageGeometry } from "./geometry";
import { coverTextures, firstPage, halfTitlePage, linenTexture, pageEdgeTexture, patternPage, type Fonts } from "./textures";

/** Nilai 0..1 yang dianimasikan GSAP dan dibaca setiap frame. */
export interface BookProgress { personal: number; cover: number; page: number }

const { width: W, height: H, pages: T, cover: C } = BOOK;
const HINGE_Y = C + T / 2;

export default function Book({ data, fonts, progress, onOpen }: { data: InvitationData; fonts: Fonts; progress: RefObject<BookProgress>; onOpen: () => void }) {
  const theme = THEMES[data.templateId];
  const assets = useMemo(() => {
    const title = coverTextures(data, theme, fonts, "title");
    const personal = coverTextures(data, theme, fonts, "personal");
    const back = patternPage(theme);
    // Sisi belakang lembar harus dicerminkan agar terbaca benar.
    back.wrapS = THREE.RepeatWrapping;
    back.repeat.x = -1;
    return {
      title, personal, back,
      front: halfTitlePage(data, theme, fonts),
      first: firstPage(data, theme, fonts),
      endpaper: patternPage(theme),
      linen: linenTexture(theme.cover),
      edge: pageEdgeTexture(theme),
      pageGeometry: createPageGeometry(),
    };
  }, [data, theme, fonts]);

  useEffect(() => () => {
    const { title, personal, pageGeometry, ...rest } = assets;
    [title.map, title.bump, personal.map, personal.bump, ...Object.values(rest)].forEach((t) => t.dispose());
    pageGeometry.dispose();
  }, [assets]);

  const hinge = useRef<THREE.Group>(null);
  const spine = useRef<THREE.Group>(null);
  const sheet = useRef<THREE.Group>(null);
  const personalMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const bent = useRef(-1);

  useFrame(() => {
    const p = progress.current;
    if (hinge.current) hinge.current.rotation.z = p.cover * Math.PI;
    // Punggung buku rebah saat sampul terbuka.
    if (spine.current) spine.current.scale.y = THREE.MathUtils.lerp(1, C / (2 * C + T), p.cover);
    if (personalMaterial.current) personalMaterial.current.opacity = p.personal;
    if (bent.current !== p.page) {
      bent.current = p.page;
      bendPage(assets.pageGeometry, p.page);
    }
    if (sheet.current) sheet.current.visible = p.cover > 0.001;
  });

  const linen = <meshStandardMaterial map={assets.linen} roughness={0.95} />;

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onOpen(); }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {/* Sampul belakang */}
      <RoundedBox args={[W + 0.08, C, H + 0.1]} radius={0.02} position={[0.04, C / 2, 0]} castShadow receiveShadow>{linen}</RoundedBox>

      {/* Tumpukan halaman: enam sisi, tepi bergaris dan halaman pertama di atas */}
      <mesh position={[0, C + T / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, T, H]} />
        <meshStandardMaterial attach="material-0" map={assets.edge} roughness={0.9} />
        <meshStandardMaterial attach="material-1" color={theme.paper} roughness={0.9} />
        <meshStandardMaterial attach="material-2" map={assets.first} roughness={0.92} />
        <meshStandardMaterial attach="material-3" color={theme.paper} roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={assets.edge} roughness={0.9} />
        <meshStandardMaterial attach="material-5" map={assets.edge} roughness={0.9} />
      </mesh>

      {/* Lembar yang dibalik (dua sisi, geometri melengkung bersama) */}
      <group ref={sheet} position={[-W / 2, PAGE_TOP + 0.006, 0]}>
        <mesh geometry={assets.pageGeometry} castShadow receiveShadow>
          <meshStandardMaterial map={assets.front} roughness={0.92} side={THREE.FrontSide} />
        </mesh>
        <mesh geometry={assets.pageGeometry}>
          <meshStandardMaterial map={assets.back} roughness={0.92} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Sampul depan berputar pada engsel di punggung */}
      <group ref={hinge} position={[-W / 2, HINGE_Y, 0]}>
        <group position={[W / 2 + 0.04, C + T + C / 2 - HINGE_Y, 0]}>
          <RoundedBox args={[W + 0.08, C, H + 0.1]} radius={0.02} castShadow receiveShadow>{linen}</RoundedBox>
          <mesh position={[0, C / 2 + 0.002, 0]} rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={assets.title.map} bumpMap={assets.title.bump} bumpScale={1.6} roughness={0.8} metalness={0.08} />
          </mesh>
          <mesh position={[0, C / 2 + 0.004, 0]} rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial ref={personalMaterial} map={assets.personal.map} bumpMap={assets.personal.bump} bumpScale={1.6} roughness={0.8} metalness={0.08} transparent opacity={0} />
          </mesh>
          {/* Endpaper di sisi dalam sampul */}
          <mesh position={[-0.02, -C / 2 - 0.002, 0]} rotation-x={Math.PI / 2} receiveShadow>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={assets.endpaper} roughness={0.92} />
          </mesh>
        </group>
      </group>

      {/* Punggung buku: kain, jahitan, dan pita emas */}
      <group ref={spine} position={[-W / 2 - 0.035, 0, 0]}>
        <RoundedBox args={[0.09, 2 * C + T, H + 0.1]} radius={0.035} position={[0, C + T / 2, 0]} castShadow receiveShadow>{linen}</RoundedBox>
        {[-1.1, -0.94, 0.94, 1.1].map((z) => (
          <mesh key={z} position={[-0.048, C + T / 2, z]}>
            <boxGeometry args={[0.008, 2 * C + T - 0.04, 0.018]} />
            <meshStandardMaterial color={theme.foil[1]} metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[-0.047, C + T / 2, -0.65 + i * 0.1]}>
            <boxGeometry args={[0.006, 0.02, 0.045]} />
            <meshStandardMaterial color={theme.foil[0]} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
