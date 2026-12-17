"use client";

import { useState } from "react";
import { fotoDeCandidato } from "@/lib/fotos-candidatos";

interface CandidatoAvatarProps {
  slug: string;
  nombre: string;
  size?: number;
  className?: string;
}

export function CandidatoAvatar({ slug, nombre, size = 160, className = "" }: CandidatoAvatarProps) {
  // El manifiesto se genera en el build a partir de public/candidatos, así que
  // los slugs sin foto van directo a las iniciales, sin disparar respuestas 404
  // que la CDN no cachea.
  const src = fotoDeCandidato(slug);
  const [slugRoto, setSlugRoto] = useState<string | null>(null);
  const mostrarFoto = src !== null && slugRoto !== slug;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-cedula ${className}`}
      style={{ width: size, height: size }}
    >
      {mostrarFoto ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          // Decorativo: el nombre va al lado.
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-top"
          onError={() => setSlugRoto(slug)}
        />
      ) : (
        <div
          className="flex size-full items-center justify-center font-extrabold text-tinta-2"
          style={{ fontSize: size * 0.34 }}
          aria-hidden="true"
        >
          {nombre.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </div>
      )}
    </div>
  );
}
