import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "./components/layout/Navbar";
import ViewSwitcher from "./components/layout/ViewSwitcher";
import BottomBar from "./components/layout/BottomBar";
import FlowView from "./components/flow/FlowView";
import GridView from "./components/grid/GridView";
import LightboxModal from "./components/common/LightboxModal";
import AboutView from "./components/pages/AboutView";
import ContactView from "./components/pages/ContactView";
import { usePhotos } from "./api/client";

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

export default function App() {
  const [currentPage, setCurrentPage] = useState("portfolio");
  const [activeView, setActiveView] = useState("flow");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Fetch photos from the backend API
  const { data: apiPhotos } = usePhotos();
  const allPhotos = apiPhotos || [];

  const handlePhotoClick = useCallback((index) => {
    setLightboxIndex(index);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const handleNavigateLightbox = useCallback((index) => {
    setLightboxIndex(index);
  }, []);

  return (
    <>
      <Navbar currentPage={currentPage} onPageChange={setCurrentPage} />
      {currentPage === "portfolio" && (
        <ViewSwitcher activeView={activeView} onViewChange={setActiveView} />
      )}

      <main>
        <AnimatePresence mode="wait">
          {currentPage === "portfolio" ? (
            activeView === "flow" ? (
            <motion.div
              key="flow"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <FlowView photos={allPhotos} onPhotoClick={handlePhotoClick} />
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <GridView photos={allPhotos} onPhotoClick={handlePhotoClick} />
            </motion.div>
          )) : currentPage === "about" ? (
            <motion.div
              key="about"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <AboutView />
            </motion.div>
          ) : (
            <motion.div
              key="contact"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <ContactView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomBar />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <LightboxModal
            photos={allPhotos}
            activeIndex={lightboxIndex}
            onClose={handleCloseLightbox}
            onNavigate={handleNavigateLightbox}
          />
        )}
      </AnimatePresence>
    </>
  );
}

