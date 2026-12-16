import { Contacts } from "@/components/contacts/contacts";
import { Header } from "@/components/header/header";
import { Projects } from "@/components/projects/projects";
import { Skills } from "@/components/skills/skills";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Projects />
        <Skills />
        <Contacts />
      </main>
    </>
  );
}
