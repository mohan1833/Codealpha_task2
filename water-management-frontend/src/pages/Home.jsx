import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import About from "../components/About/About";
import Features from "../components/Features/Features";
import Communities from "../components/Communities/Communities";
import Residents from "../components/Residents/Residents";
import Contact from "../components/Contact/Contact";
import Footer from "../components/Footer/Footer";

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Features />
      <Communities />
      <Residents />
      <Contact />
      <Footer />
    </>
  );
}

export default Home;