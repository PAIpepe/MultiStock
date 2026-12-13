import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./Layout.module.css";

function temaInitiala() {
  const salvata = localStorage.getItem("tema");
  if (salvata === "dark" || salvata === "light") {
    return salvata;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const esteHarta = location.pathname === "/";

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    localStorage.setItem("tema", tema);
  }, [tema]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleTema() {
    setTema((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className={styles.root}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}>
        <div className={styles.inner}>
          <span className={styles.logo}>📦 MultiStock</span>

          <nav className={styles.nav} data-testid="nav">
            {user && (
              <>
                <NavLink to="/" end className={navClass}>
                  🗺️ Hartă
                </NavLink>
                <NavLink to="/inventar" className={navClass}>
                  📋 Inventar
                </NavLink>
              </>
            )}

            <NavLink to="/despre" className={navClass}>
              ℹ️ Despre
            </NavLink>

            {user ? (
              <>
                <span className={styles.user}>👤 {user.nume}</span>
                <button
                  type="button"
                  className={styles.logout}
                  onClick={handleLogout}
                  data-testid="logout"
                >
                  Ieșire
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>
                  Autentificare
                </NavLink>
                <NavLink to="/register" className={navClass}>
                  Cont nou
                </NavLink>
              </>
            )}
          </nav>

          <button
            type="button"
            className={styles.themeToggle}
            onClick={handleTema}
            aria-pressed={tema === "dark"}
          >
            {tema === "dark" ? "☀️ Luminos" : "🌙 Întunecat"}
          </button>
        </div>
      </header>

      <main className={`${styles.main} ${esteHarta ? styles.mainFull : ""}`}>
        <div key={location.pathname} className={styles.pageTransition}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <p>MultiStock — Proiect Tehnologii Web &bull; Gestionare Stocuri pe Harta României</p>
      </footer>
    </div>
  );
}