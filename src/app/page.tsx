import { Contacts } from "@/components/contacts/contacts";
import { Header } from "@/components/header/header";
import { Loader } from "@/components/loader/loader";
import { Projects } from "@/components/projects/projects";
import { Skills } from "@/components/skills/skills";

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Projects />
        <Skills />
        <Contacts />
      </main>
    </>
  );
}
