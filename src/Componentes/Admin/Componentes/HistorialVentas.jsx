import { useState } from "react";
import FiltrosVentas from "./FiltrosVentas";

const agruparItemsParaMostrar = (items = []) => {
  const agrupados = new Map();

  items.forEach((item) => {
    const producto = item?.producto || {};
    const proveedor = producto.provedor || producto.proveedor || producto.autor || "";
    const clave = producto._id ?? producto.id ?? [
      producto.nombre || "Producto",
      producto.codigo || "",
      producto.codigoBiblia || "",
      producto.precio || 0,
      proveedor,
    ].join("|");
    const existente = agrupados.get(String(clave));

    if (existente) {
      existente.cantidad += 1;
    } else {
      agrupados.set(String(clave), { item, cantidad: 1 });
    }
  });

  return Array.from(agrupados.entries()).map(([key, grupo]) => ({
    ...grupo,
    key,
  }));
};

const HistorialVentas = ({
  ventasAgrupadas,
  getVentaId,
  getProveedorVenta,
  eliminarGrupoVenta,
  marcarGrupoVenta,
  filtroDesde,
  setFiltroDesde,
  filtroHasta,
  setFiltroHasta,
  filtroCategoriaVentas,
  setFiltroCategoriaVentas,
  isAdmin,
  filtroVendedor,
  setFiltroVendedor,
  vendedoresUnicos,
  filtroMetodo,
  setFiltroMetodo,
  filtroProvedor,
  setFiltroProvedor,
  provedoresUnicos,
  limpiarFiltros,
  ventasFiltradas,
  getCodigoVenta,
}) => {
  const [menuMarcaAbierto, setMenuMarcaAbierto] = useState(null);

  const getMarcaVentaClass = (grupo) =>
    grupo.marcaColor ? `venta-marcada venta-marcada-${grupo.marcaColor}` : "";

  const elegirMarcaVenta = (grupo, marcaColor) => {
    marcarGrupoVenta(grupo, marcaColor);
    setMenuMarcaAbierto(null);
  };

  const obtenerCodigoVenta = (venta) =>
    (getCodigoVenta ? getCodigoVenta(venta) : venta?.producto?.codigo) || "";

  const renderBotonMarca = (grupo, ubicacion) => {
    if (!isAdmin) return null;

    const menuKey = `${ubicacion}-${grupo.key}`;

    return (
      <div className="marca-menu">
        <button
          className="btn sm marca-toggle"
          onClick={() =>
            setMenuMarcaAbierto((actual) =>
              actual === menuKey ? null : menuKey,
            )
          }
          type="button"
        >
          Marcar
        </button>

        {menuMarcaAbierto === menuKey && (
          <div className="marca-menu-opciones">
            <button
              className={`btn sm marca-btn marca-verde ${
                grupo.marcaColor === "verde" ? "active" : ""
              }`}
              onClick={() => elegirMarcaVenta(grupo, "verde")}
              type="button"
            >
              Verde
            </button>
            <button
              className={`btn sm marca-btn marca-amarillo ${
                grupo.marcaColor === "amarillo" ? "active" : ""
              }`}
              onClick={() => elegirMarcaVenta(grupo, "amarillo")}
              type="button"
            >
              Amarillo
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="ap-heading" style={{ marginBottom: "1rem" }}>
        {isAdmin ? "Historial de ventas" : "Mis ventas"}
      </div>

      <FiltrosVentas
        filtroDesde={filtroDesde}
        setFiltroDesde={setFiltroDesde}
        filtroHasta={filtroHasta}
        setFiltroHasta={setFiltroHasta}
        filtroCategoriaVentas={filtroCategoriaVentas}
        setFiltroCategoriaVentas={setFiltroCategoriaVentas}
        mostrarFiltroCategoria
        isAdmin={isAdmin}
        filtroVendedor={filtroVendedor}
        setFiltroVendedor={setFiltroVendedor}
        vendedoresUnicos={vendedoresUnicos}
        filtroMetodo={filtroMetodo}
        setFiltroMetodo={setFiltroMetodo}
        filtroProvedor={filtroProvedor}
        setFiltroProvedor={setFiltroProvedor}
        provedoresUnicos={provedoresUnicos}
        limpiarFiltros={limpiarFiltros}
        ventasFiltradas={ventasFiltradas}
      />

      <div className="card-list historial-card-list">
        {ventasAgrupadas.length === 0 && (
          <p className="empty">No hay ventas registradas</p>
        )}

        {ventasAgrupadas.map((grupo) => (
          <div
            className={`prod-card ${getMarcaVentaClass(grupo)}`}
            key={grupo.key}
          >
            <div className="prod-card-top">
              <div className="prod-card-nombre">
                Venta ({grupo.items.length} producto
                {grupo.items.length !== 1 ? "s" : ""})
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "6px",
                  alignItems: "center",
                }}
              >
                <span className="cat">{grupo.metodoPago}</span>
              </div>
            </div>

            <div className="prod-card-body">
              <span className="prod-card-precio">
                Total: ${grupo.total.toLocaleString("es-AR")}
              </span>
            </div>

            <div style={{ marginTop: "0.4rem" }}>
              {agruparItemsParaMostrar(grupo.items).map(
                ({ item, cantidad, key }) => (
                <div
                  key={`${grupo.key}-${key}`}
                  className="historial-item-card"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    fontSize: "0.88rem",
                    marginBottom: "0.2rem",
                  }}
                >
                  <span className="historial-item-nombre">
                    • {item.producto?.nombre}
                    {cantidad > 1 && (
                      <strong className="historial-cantidad">
                        × {cantidad}
                      </strong>
                    )}
                    {obtenerCodigoVenta(item) ? (
                      <>
                        {" "}
                        <span
                          className="cat"
                          style={{
                            background: "#e0f0ff",
                            color: "#0066cc",
                          }}
                        >
                          {obtenerCodigoVenta(item)}
                        </span>
                      </>
                    ) : null}
                    {getProveedorVenta(item)
                      ? ` (${getProveedorVenta(item)})`
                      : ""}
                  </span>

                  <span>
                    $
                    {Number(item.producto?.precio || 0).toLocaleString(
                      "es-AR",
                    )}
                  </span>
                </div>
                ),
              )}
            </div>

            <div
              style={{
                fontSize: "0.8rem",
                color: "#666",
                marginTop: "0.4rem",
              }}
            >
              {grupo.nombreComprador && (
                <span>📲 {grupo.nombreComprador} · </span>
              )}

              <span>🧑‍💼 {grupo.usuario} · </span>

              <span>
                🕐{" "}
                {new Date(grupo.fecha).toLocaleString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
                })}
              </span>

              {grupo.comentario && (
                <div style={{ marginTop: "4px" }}>
                  💬 {grupo.comentario}
                </div>
              )}
            </div>

            {grupo.items.every((item) => getVentaId(item)) && (
              <div className="prod-card-actions venta-card-actions">
                {renderBotonMarca(grupo, "card")}
                <button
                  className="btn sm danger"
                  onClick={() => eliminarGrupoVenta(grupo)}
                >
                  🗑️ Eliminar venta
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="tbl-wrap historial-tbl-wrap">
        <table className="historial-tabla">
          <thead>
            <tr>
              <th>Productos</th>
              <th>Detalle</th>
              <th>Total</th>
              <th>Método</th>
              <th>Comprador</th>
              <th>Vendedor</th>
              <th>Comentario</th>
              <th>Fecha</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {ventasAgrupadas.length === 0 && (
              <tr>
                <td colSpan="9" className="empty">
                  No hay ventas
                </td>
              </tr>
            )}

            {ventasAgrupadas.map((grupo) => (
              <tr className={getMarcaVentaClass(grupo)} key={grupo.key}>
                <td>{grupo.items.length}</td>

                <td>
                  <div className="historial-detalles">
                    {agruparItemsParaMostrar(grupo.items).map(
                      ({ item, cantidad, key }) => (
                        <div
                          className="historial-detalle-item"
                          key={`${grupo.key}-${key}`}
                        >
                          {obtenerCodigoVenta(item) ? (
                            <span
                              className="cat"
                              style={{
                                background: "#e0f0ff",
                                color: "#0066cc",
                              }}
                            >
                              {obtenerCodigoVenta(item)}
                            </span>
                          ) : null}{" "}
                          <span className="historial-detalle-nombre">
                            {item.producto?.nombre || "-"} · $
                            {Number(item.producto?.precio || 0).toLocaleString(
                              "es-AR",
                            )}
                            {cantidad > 1 && (
                              <strong className="historial-cantidad">
                                × {cantidad}
                              </strong>
                            )}
                          </span>
                          {getProveedorVenta(item)
                            ? ` · ${getProveedorVenta(item)}`
                            : ""}
                        </div>
                      ),
                    )}
                  </div>
                </td>

                <td>${grupo.total.toLocaleString("es-AR")}</td>

                <td>
                  <span className="cat">{grupo.metodoPago}</span>
                </td>

                <td>{grupo.nombreComprador || "-"}</td>

                <td>{grupo.usuario}</td>

                <td>{grupo.comentario || "-"}</td>

                <td>
                  {new Date(grupo.fecha).toLocaleString("es-AR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                  })}
                </td>

                <td>
                  {grupo.items.every((item) => getVentaId(item)) ? (
                    <div className="venta-row-actions">
                      {renderBotonMarca(grupo, "row")}
                      <button
                        className="btn sm danger"
                        onClick={() => eliminarGrupoVenta(grupo)}
                      >
                        🗑️
                      </button>
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default HistorialVentas;
