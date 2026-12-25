import { Outlet, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import SearchBar from "./components/SearchBar.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { AppToastContainer } from "./components/ui/Toast.jsx";
import { PageTransition } from "./components/animations";
import { fetchProducts } from "./features/collections/collectionSlice.js";
import { fetchCartAsync } from "./features/cart/cartSlice.js";

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      dispatch(fetchCartAsync());
    }
  }, [dispatch, token]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <AppToastContainer />
        <ScrollToTop />
        <Navbar />
        <SearchBar />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
