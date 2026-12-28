import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import imagen from "../../assets/fondo-blanco.png";
import { API } from "../../api";
import {
  normalizarSlugCategoria,
  normalizarTexto,
  obtenerCategoriaProducto,
} from "../../utils/normalizarCategoria";
import "./Producto.css";

const obtenerKeyProducto = (producto, indice) =>
  `${producto?._id ?? producto?.id ?? indice}-${indice}`;

const Items = () => {
  const [busqueda, setBusqueda] = useState("");
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [intento, setIntento] = useState(0);
  const { categoria } = useParams();

  useEffect(() => {
    let activo = true;
    let temporizadorMensaje;

    const cargarProductos = async () => {
      setCargando(true);
      setError("");
      setMensajeEstado("");

      try {
        const res = await fetch(`${API}/productos`);
        if (!res.ok) throw new Error("No se pudieron cargar los productos");

        const data = await res.json();
        if (!Array.isArray(data)) {
          throw new Error("La respuesta de productos no es una lista");
        }

        if (activo) {
          setProductos(data);
          const cantidad = data.length;
          setMensajeEstado(
            cantidad === 0
              ? "El catálogo está listo, pero todavía no hay productos."
              : `${cantidad} ${cantidad === 1 ? "producto cargado" : "productos cargados"}. El catálogo está listo.`,
          );
          temporizadorMensaje = window.setTimeout(() => {
            if (activo) setMensajeEstado("");
          }, 4000);
        }
      } catch (err) {
        console.error("Error al traer productos:", err);
        if (activo) {
          setProductos([]);
          setError("No se pudieron cargar los productos. Probá de nuevo.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarProductos();
    return () => {
      activo = false;
      if (temporizadorMensaje) window.clearTimeout(temporizadorMensaje);
    };
  }, [intento]);

  const categoriaSeleccionada = categoria
    ? normalizarSlugCategoria(categoria)
    : "";
  const busquedaNormalizada = normalizarTexto(busqueda);

  const resultados = productos.filter((item) => {
    const categoriaProducto = normalizarSlugCategoria(
      obtenerCategoriaProducto(item),
    );
    const coincideCategoria =
      !categoriaSeleccionada || categoriaProducto === categoriaSeleccionada;

    const coincideBusqueda =
      !busquedaNormalizada ||
      normalizarTexto(item?.nombre).includes(busquedaNormalizada) ||
      String(item?.id ?? item?._id ?? "")
        .toLowerCase()
        .includes(busquedaNormalizada);

    return coincideCategoria && coincideBusqueda;
  });

  if (cargando) {
    return (
      <div className="catalogo-estado catalogo-estado-carga" role="status" aria-live="polite">
        <span className="catalogo-spinner" aria-hidden="true" />
        <div>
          <h2>Cargando productos...</h2>
          <p>Estamos cargando el catálogo y preparando sus datos. Puede tardar unos segundos.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="catalogo-estado-error">
        <p role="alert">{error}</p>
        <button type="button" onClick={() => setIntento((valor) => valor + 1)}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <>
      {mensajeEstado && (
        <p className="catalogo-estado-listo" role="status" aria-live="polite">
          {mensajeEstado}
        </p>
      )}

      <header className="home-header">
        <img alt="" className="home-logo" />
        <h1 className="titulo">Tienda Misiones</h1>
      </header>

      <div className="buscador-contenedor">
        <input
          type="text"
          placeholder="Busca por nombre ..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="buscador"
          aria-label="Buscar productos"
        />
        <button className="boton-lupa" type="button" aria-label="Buscar">
          <svg
            className="icono-lupa"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <path
              d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {resultados.length === 0 ? (
        <p className="catalogo-vacio">No hay productos en esta categoría</p>
      ) : (
        <div className="contenedor-libros">
          {resultados.map((producto, indice) => {
            const idProducto = producto?.id ?? producto?._id;
            const key = obtenerKeyProducto(producto, indice);
            const tarjeta = (
              <div className="tarjeta-libro">
                {producto.imagen &&
                  (Array.isArray(producto.imagen) ? (
                    <img
                      src={producto.imagen[0]}
                      alt={producto.nombre || "Producto"}
                    />
                  ) : (
                    <img
                      src={producto.imagen}
                      alt={producto.nombre || "Producto"}
                    />
                  ))}

                <h3 className="titulo-libro">{producto.nombre?.trim()}</h3>

                <p className="precio">
                  ${producto.precio?.toLocaleString("es-AR")}
                </p>

                {producto.stock === 0 && (
                  <p className="sin-stock">Sin stock</p>
                )}
              </div>
            );

            return idProducto !== undefined && idProducto !== null ? (
              <Link
                to={`/libros/${idProducto}`}
                key={key}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                {tarjeta}
              </Link>
            ) : (
              <div key={key}>{tarjeta}</div>
            );
          })}
        </div>
      )}

      <img className="logo" src={imagen} alt="Logo de misiones" />
    </>
  );
};

export default Items;

