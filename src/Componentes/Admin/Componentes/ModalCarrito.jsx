const ModalCarrito = ({
  carrito,
  productos,
  totalCarrito,
  cantidadTotalCarrito,
  metodoPago,
  setMetodoPago,
  nombreComprador,
  setNombreComprador,
  comentario,
  setComentario,
  fechaCompra,
  setFechaCompra,
  error,
  cargando,
  agregarAlCarrito,
  quitarDelCarrito,
  actualizarCantidadCarrito,
  eliminarDelCarrito,
  cerrarModalCarrito,
  confirmarVenta,
}) => (
  <div className="overlay">
    <div className="modal" style={{ maxWidth: "480px", width: "100%" }}>
      <h3 style={{ marginBottom: "1rem" }}>🛒 Confirmar venta</h3>

      <div
        style={{
          marginBottom: "1rem",
          borderRadius: "8px",
          overflow: "hidden",
          border: "1px solid #eee",
        }}
      >
        {carrito.map((item) => (
          <div
            key={item.id}
            className="carrito-item"
          >
            <div className="carrito-item-info">
              <div style={{ fontWeight: "500" }}>{item.nombre}</div>
              {item.codigo && (
                <div style={{ fontSize: "12px", color: "#0066cc" }}>
                  {item.codigo}
                </div>
              )}
              <div style={{ fontSize: "12px", color: "#888" }}>
                ${Number(item.precio).toLocaleString("es-AR")} c/u
              </div>
            </div>

            <div className="carrito-item-controles">
              <button
                className="btn sm"
                onClick={() => quitarDelCarrito(item.id)}
                style={{ padding: "0 8px" }}
                aria-label={`Quitar una unidad de ${item.nombre}`}
              >
                −
              </button>
              <label className="carrito-cantidad-control">
                <span>Cantidad</span>
                <input
                  className="carrito-cantidad-input"
                  type="number"
                  min="1"
                  max={Number(productos.find((p) => p.id === item.id)?.stock ?? item.stock ?? 0)}
                  step="1"
                  value={item.cantidad}
                  onChange={(e) => {
                    if (e.target.value !== "") {
                      actualizarCantidadCarrito(item.id, e.target.value);
                    }
                  }}
                  aria-label={`Cantidad de ${item.nombre}`}
                />
              </label>
              <button
                className="btn sm"
                onClick={() => agregarAlCarrito(item)}
                disabled={
                  item.cantidad >=
                  Number(productos.find((p) => p.id === item.id)?.stock || 0)
                }
                style={{ padding: "0 8px" }}
                aria-label={`Agregar una unidad de ${item.nombre}`}
              >
                +
              </button>

              <div className="carrito-item-subtotal">
                ${(Number(item.precio) * item.cantidad).toLocaleString("es-AR")}
              </div>
            </div>

            <button
              className="carrito-item-eliminar"
              onClick={() => eliminarDelCarrito(item.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#bbb",
                fontSize: "16px",
                padding: "0 4px",
              }}
              aria-label={`Eliminar ${item.nombre} del carrito`}
            >
              ✕
            </button>
          </div>
        ))}

        <div
          style={{
            padding: "10px 12px",
            display: "flex",
            justifyContent: "space-between",
            fontWeight: "700",
            fontSize: "15px",
            background: "#fafafa",
          }}
        >
          <span>
            Total ({cantidadTotalCarrito} producto
            {cantidadTotalCarrito !== 1 ? "s" : ""})
          </span>
          <span>${totalCarrito.toLocaleString("es-AR")}</span>
        </div>
      </div>

      <div className="field" style={{ marginTop: "1rem" }}>
        <label htmlFor="fecha-compra">Fecha de la compra</label>
        <input
          id="fecha-compra"
          type="date"
          value={fechaCompra}
          onChange={(e) => setFechaCompra(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label>Método de pago</label>
        <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
          <button
            className={`btn ${metodoPago === "efectivo" ? "primary" : ""}`}
            onClick={() => setMetodoPago("efectivo")}
          >
            💵 Efectivo
          </button>
          <button
            className={`btn ${metodoPago === "transferencia" ? "primary" : ""}`}
            onClick={() => setMetodoPago("transferencia")}
          >
            🏦 Transferencia
          </button>
        </div>
      </div>

      {metodoPago === "transferencia" && (
        <div className="field" style={{ marginTop: "1rem" }}>
          <label>Nombre del comprador</label>
          <input
            value={nombreComprador}
            onChange={(e) => setNombreComprador(e.target.value)}
            placeholder="Ej: Juan Pérez"
          />
        </div>
      )}

      <div className="field" style={{ marginTop: "1rem" }}>
        <label>Comentario (opcional)</label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Ej: entrega a domicilio, factura..."
        />
      </div>

      {error && <p className="err">{error}</p>}

      <div className="modal-foot">
        <button
          className="btn"
          onClick={cerrarModalCarrito}
          disabled={cargando}
        >
          Cancelar
        </button>
        <button
          className="btn primary"
          onClick={confirmarVenta}
          disabled={cargando}
        >
          {cargando
            ? "Registrando..."
            : `Confirmar ${cantidadTotalCarrito} venta${cantidadTotalCarrito !== 1 ? "s" : ""}`}
        </button>
      </div>
    </div>
  </div>
);

export default ModalCarrito;
