import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import "./Home.css";

const columnasCategorias = [
  [
    { nombre: "Libros", enlace: "/producto/libros" },
    { nombre: "Remeras", enlace: "/producto/remeras" },
    { nombre: "Biblias", enlace: "/producto/biblias" },
  ],
  [
    { nombre: "Útiles", enlace: "/producto/utiles" },
    { nombre: "Otros", enlace: "/producto/otros" },
    { nombre: "Ver mas...", enlace: "/producto" },
  ],
];

const columnasMisioneros = [
  [
    { nombre: "Familia Rinaldi", enlace: "/misioneros/familiarinaldi" },
    { nombre: "Martita De Teri", enlace: "/misioneros/martitadeteri" },
    { nombre: "Elvira Corbalan", enlace: "/misioneros/elviracorbalan" },
  ],
];

const Home = () => {
  const [mostrarProductos, setMostrarProductos] = useState(false);
  const [mostrarMisioneros, setMostrarMisioneros] = useState(false);
  const [menuMobileAbierto, setMenuMobileAbierto] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const cerrarMenuMobile = () => {
    setMenuMobileAbierto(false);
  };

  const esRutaActiva = (ruta) =>
    ruta === "/"
      ? location.pathname === ruta
      : location.pathname.startsWith(ruta);

  useEffect(() => {
    setMenuMobileAbierto(false);
    setMostrarProductos(false);
    setMostrarMisioneros(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle(
      "body-menu-mobile-abierto",
      menuMobileAbierto
    );

    return () => {
      document.body.classList.remove("body-menu-mobile-abierto");
    };
  }, [menuMobileAbierto]);

  return (
    <header className="home-navbar">
      <Link className="home-brand" to="/" onClick={cerrarMenuMobile}>
        Misiones
      </Link>

      <button
        className="home-menu-toggle"
        type="button"
        aria-label={menuMobileAbierto ? "Cerrar menú" : "Abrir menú"}
        aria-controls="home-navigation"
        aria-expanded={menuMobileAbierto}
        onClick={() => setMenuMobileAbierto((abierto) => !abierto)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        id="home-navigation"
        className={`home-nav ${
          menuMobileAbierto ? "home-nav--abierto" : ""
        }`}
        aria-label="Navegación principal"
      >
        <div className="home-nav-header-mobile">
          <span>Menú</span>

          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={cerrarMenuMobile}
          >
            ×
          </button>
        </div>

        <ul className="home-menu">
          {/* ── INICIO ── */}
          <li>
            <Link
              className={esRutaActiva("/") ? "home-link-activo" : undefined}
              to="/"
              onClick={cerrarMenuMobile}
            >
              Inicio
            </Link>
          </li>

          {/* ── PRODUCTOS ── */}
          <li
            className="home-menu-item-con-submenu"
            onMouseEnter={() => {
              if (window.innerWidth > 768) setMostrarProductos(true);
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 768) setMostrarProductos(false);
            }}
            onFocus={() => {
              if (window.innerWidth > 768) setMostrarProductos(true);
            }}
            onBlur={(event) => {
              if (
                window.innerWidth > 768 &&
                !event.currentTarget.contains(event.relatedTarget)
              ) {
                setMostrarProductos(false);
              }
            }}
          >
            <Link
              className={
                esRutaActiva("/producto")
                  ? "home-link-activo"
                  : undefined
              }
              to="/producto"
              onClick={cerrarMenuMobile}
            >
              Productos
            </Link>

            <button
              className="home-submenu-toggle"
              type="button"
              aria-expanded={mostrarProductos}
              onClick={() =>
                setMostrarProductos((mostrar) => !mostrar)
              }
            >
              Categorías
            </button>

            {mostrarProductos && (
              <div className="home-mega-menu">
                {columnasCategorias.map((columna, idx) => (
                  <div className="home-mega-columna" key={idx}>
                    {columna.map((item) => (
                      <Link
                        key={item.nombre}
                        to={item.enlace}
                        onClick={cerrarMenuMobile}
                      >
                        {item.nombre}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </li>

          {/* ── MISIONEROS ── */}
          <li
            className="home-menu-item-con-submenu"
            onMouseEnter={() => {
              if (window.innerWidth > 768) setMostrarMisioneros(true);
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 768) setMostrarMisioneros(false);
            }}
            onFocus={() => {
              if (window.innerWidth > 768) setMostrarMisioneros(true);
            }}
            onBlur={(event) => {
              if (
                window.innerWidth > 768 &&
                !event.currentTarget.contains(event.relatedTarget)
              ) {
                setMostrarMisioneros(false);
              }
            }}
          >
            <Link
              className={
                esRutaActiva("/misioneros")
                  ? "home-link-activo"
                  : undefined
              }
              to="/misioneros"
              onClick={cerrarMenuMobile}
            >
              Misioneros
            </Link>

            <button
              className="home-submenu-toggle"
              type="button"
              aria-expanded={mostrarMisioneros}
              onClick={() =>
                setMostrarMisioneros((mostrar) => !mostrar)
              }
            >
              Ver misioneros
            </button>

            {mostrarMisioneros && (
              <div className="home-mega-menu">
                {columnasMisioneros.map((columna, idx) => (
                  <div className="home-mega-columna" key={idx}>
                    {columna.map((item) => (
                      <Link
                        key={item.nombre}
                        to={item.enlace}
                        onClick={cerrarMenuMobile}
                      >
                        {item.nombre}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </li>

          {/* ── LOGIN ── */}
          <li>
            {user ? (
              <button
                className="home-link-button"
                type="button"
                onClick={async () => {
                  cerrarMenuMobile();
                  await logout();
                  navigate("/login", { replace: true });
                }}
              >
                Cerrar sesión
              </button>
            ) : (
              <Link
                className={
                  esRutaActiva("/login")
                    ? "home-link-activo"
                    : undefined
                }
                to="/login"
                onClick={cerrarMenuMobile}
              >
                Iniciar sesión
              </Link>
            )}
          </li>
        </ul>
      </nav>

      {menuMobileAbierto && (
        <button
          className="home-nav-overlay"
          type="button"
          aria-label="Cerrar menú"
          onClick={cerrarMenuMobile}
        />
      )}
    </header>
  );
};

export default Home;

