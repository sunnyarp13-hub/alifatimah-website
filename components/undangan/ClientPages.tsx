"use client";

// Form dan halaman kelola memakai penyimpanan browser, jadi hanya dirender di klien.
import dynamic from "next/dynamic";

const loading = () => <p role="status" className="grid min-h-screen place-content-center font-serif text-2xl italic">Menyiapkan…</p>;
export const ClientLogin = dynamic(() => import("./ClientLogin"), { ssr: false, loading });
export const Wizard = dynamic(() => import("./scene/Wizard"), { ssr: false, loading });
export const Admin = dynamic(() => import("./Admin"), { ssr: false, loading });
export const CheckIn = dynamic(() => import("./CheckIn"), { ssr: false, loading });
export const Greeting = dynamic(() => import("./Greeting"), { ssr: false, loading });
export const AdminPhotos = dynamic(() => import("./AdminPhotos"), { ssr: false, loading });
export const SendList = dynamic(() => import("./SendList"), { ssr: false, loading });
export const Manage = dynamic(() => import("./Manage"), { ssr: false, loading });
