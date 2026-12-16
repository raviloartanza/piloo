import { Contacts } from "@/components/contacts/contacts";
import { Header } from "@/components/header/header";
import { Loader } from "@/components/loader/loader";
import { PixelIconSprite } from "@/components/pixel-icon";
import { Projects } from "@/components/projects/projects";
import { Skills } from "@/components/skills/skills";

export default function Home() {
  return (
    <>
      <Loader />
      <PixelIconSprite />
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Projects />
        <Skills />
        <Contacts />
      </main>
    </>
  );
}
