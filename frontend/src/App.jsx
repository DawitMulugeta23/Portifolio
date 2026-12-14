import "./App.css";
import { useEffect } from "react";
import { useSelector } from "react-redux";

import SceneBackground from "./components/SceneBackground";
import ScrollProgress from "./components/ScrollProgress";
import About from "./components/dashboard/About";
import Certifications from "./components/dashboard/Certifications";
import Contact from "./components/dashboard/Contact";
import Experience from "./components/dashboard/Experience";
import Footer from "./components/dashboard/Footer";
import Hero from "./components/dashboard/Hero";
import Interests from "./components/dashboard/Interests";
import Projects from "./components/dashboard/Projects";
import Sidebar from "./components/dashboard/Sidebar";
import Skills from "./components/dashboard/Skills";

const MainApp = () => {
  const isDark = useSelector((state) => state.nav.darkMode);

  useEffect(() => {
    const theme = isDark ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("portfolio-theme", theme);
  }, [isDark]);

  return (
    <div className={`app-shell ${isDark ? "theme-dark" : "theme-light"}`}>
      <SceneBackground isDark={isDark} />
      <ScrollProgress />
      <Sidebar />
      <div className="dashboard-main">
        <Hero />
        <main className="portfolio-page" aria-label="Portfolio">
          <About />
          <Skills />
          <Projects />
          <div className="experience-certifications-grid">
            <Experience />
            <Certifications />
          </div>
          <Interests />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  );
};

function App() {
  return <MainApp />;
}

export default App;
