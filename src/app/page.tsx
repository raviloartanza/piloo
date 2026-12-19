import { Cat } from "@/components/cat/cat";
import { Contacts } from "@/components/contacts/contacts";
import { SectionDivider } from "@/components/divider/section-divider";
import { Footer } from "@/components/footer/footer";
import { Header } from "@/components/header/header";
import { Hero } from "@/components/hero/hero";
import { Loader } from "@/components/loader/loader";
import { PixelIconSprite } from "@/components/pixel-icon";
import { Projects } from "@/components/projects/projects";

export default function Home() {
  return (
    <>
      <PixelIconSprite />
      <Loader />
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Cat />
        <Projects />
        <SectionDivider />
        <Contacts />
      </main>
      <Footer />
    </>
  );
}
