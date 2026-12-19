import React, { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { CartProvider } from "./context/CartProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AppRoutes from "./routes/AppRoutes";
import ErrorBoundary from "./components/ErrorBoundary";

// Full-screen flows provide their own navigation and page layout.
const fullScreenPaths = [
  "/splash",
  "/welcome",
  "/delivery/navigation",
  "/delivery/live-map",
  "/delivery/agent-map",
  "/admin/fleet-live",
];

function AppLayout() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const updateTitle = () => {
      const heading = document.querySelector("main h1");
      document.title =
        pathname !== "/" && heading
          ? `${heading.textContent.trim()} | TrueHand`
          : "TrueHand — Handmade with intention";
    };
    updateTitle();
    const observer = new MutationObserver(updateTitle);
    observer.observe(document.getElementById("main-content"), {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [pathname, search]);
  const fullScreen = fullScreenPaths.some((routePath) =>
    pathname.startsWith(routePath),
  );
  return (
    <div className="app-shell flex flex-col min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {!fullScreen && <Navbar />}
      <div
        id="main-content"
        tabIndex={-1}
        className={`app-content flex-1 ${fullScreen ? "fullscreen-content" : ""} ${["/login", "/delivery/login", "/delivery/verify-otp", "/register", "/forgot-password", "/reset-password", "/verify-email", "/verify-otp"].includes(pathname) ? "auth-page" : ""}`}
      >
        <ErrorBoundary>
          <AppRoutes key={pathname + search} />
        </ErrorBoundary>
      </div>
      {!fullScreen && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
