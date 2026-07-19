import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { ScrollToTopButton, RouteScrollReset } from "../components/ScrollToTop.jsx";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteScrollReset />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}
