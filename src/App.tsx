import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./i18n";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const App = () => (
  <BrowserRouter>
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Home section="work" />} />
        <Route path="/skills" element={<Home section="skills" />} />
        <Route path="/about" element={<Home section="about" />} />
        <Route path="/contact" element={<Home section="contact" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </LanguageProvider>
  </BrowserRouter>
);

export default App;
