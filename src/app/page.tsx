import Image from "next/image";

// A page with nothing to paint gets no Lighthouse score, so the logo stands here until the
// header and the hero take its place.
export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <Image src="/piloo_white.svg" alt="Piloo" width={96} height={96} loading="eager" unoptimized />
    </main>
  );
}
