"use client";

import { motion } from "framer-motion";
import { ArrowRight, GraduationCap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import MeshGradient from "@/components/animations/mesh-gradient";
import dynamic from "next/dynamic";

// Dynamic import with ssr:false to prevent hydration mismatch from Math.random()
const FloatingParticles = dynamic(
  () => import("@/components/animations/floating-particles"),
  { ssr: false }
);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.18 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative pt-14 pb-16 lg:pt-24 lg:pb-24 overflow-hidden"
    >
      {/* Background layers */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950" />
      <MeshGradient />
      <FloatingParticles />

      {/* Radial glow center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center"
      >
        <motion.div
          variants={itemVariants}
          className="mx-auto w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#ffffff] overflow-hidden shadow-2xl shadow-sky-500/10 mb-8"
        >
          <Image
            src="/logo22.webp"
            alt="Maths Pour BG"
            width={320}
            height={320}
            className="w-full h-full object-contain"
            priority
          />
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]"
        >
          <span className="text-white">Préparez</span>{" "}
          <span className="text-gradient">votre réussite</span>
          <br />
          <span className="text-white">en mathématiques.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto mt-6 leading-relaxed"
        >
          Un accompagnement structuré, exigeant et moderne pour les étudiants de BG,
          avec un suivi premium et une préparation optimisée vers la réussite.
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="text-sm uppercase tracking-[0.24em] text-sky-300/90 mt-4"
        >
          
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 max-w-xl mx-auto"
        >
          <Link
            href="/bg1"
            className="group flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-5 shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <span className="text-xs uppercase tracking-[0.22em] text-white/80">BG1</span>
            <span className="text-lg font-semibold text-white inline-flex items-center gap-1">
              Rejoins BG1
              <ArrowRight className="transition-transform group-hover:translate-x-1" size={16} />
            </span>
          </Link>

           <Link
            href="/bg2"
            className="group flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-5 shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <span className="text-xs uppercase tracking-[0.22em] text-white/80">BG2</span>
            <span className="text-lg font-semibold text-white inline-flex items-center gap-1">
              Rejoins BG2
              <ArrowRight className="transition-transform group-hover:translate-x-1" size={16} />
            </span>
          </Link>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="relative mt-10 max-w-xl mx-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 sm:p-8 text-left overflow-hidden"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6">
            <p className="text-white font-semibold text-sm sm:text-base mb-4">
              Les objectifs des cours :
            </p>
            <ul className="space-y-3 text-gray-300 text-sm sm:text-base">
              <li className="flex items-start gap-3">
                <span className="mt-1 text-sky-400 text-lg">✅</span>
                <span>Consolider les bases en Mathématiques (Cours et prérequis).</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-sky-400 text-lg">✅</span>
                <span>Développer des compétences en résolution des exercices et des problèmes.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-sky-400 text-lg">✅</span>
                <span>Renforcer la confiance en soi et surtout l&apos;autonomie.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-sky-400 text-lg">✅</span>
                <span>Préparer efficacement les examens et le concours.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-cyan-300 text-lg">👉</span>
                <span>
                  Une méthode d&apos;enseignement originale, efficace et dynamique permettra aux étudiants d&apos;acquérir la méthodologie adéquate et de reprendre confiance en eux-mêmes pour réussir avec BRIO leurs examens et enfin obtenir le visa qui leur permettra l&apos;accès aux Grandes Écoles comme ceux des années précédentes.
                </span>
              </li>
            </ul>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
