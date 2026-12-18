import { Contacts } from "@/components/contacts/contacts";
import { Header } from "@/components/header/header";
import { Hero } from "@/components/hero/hero";
import { Loader } from "@/components/loader/loader";
import { Projects } from "@/components/projects/projects";

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Projects />
        <Contacts />
      </main>
    </>
  );
}
