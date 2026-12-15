import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Producto from "./Producto";
import LibroDetalle from "../LibroDetalle/LibroDetalle";
import Home from "../Home/Home";

const productos = [
  {
    _id: "util-uno",
    id: 11,
    nombre: "Cuaderno uno",
    categoria: "Útiles",
    precio: 100,
  },
  {
    _id: "util-dos",
    id: 11,
    nombre: "Cuaderno dos",
    categoria: "utiles",
    precio: 200,
  },
  {
    _id: "biblia-nvi",
    id: 12,
    nombre: "Biblia NVI",
    categoria: "Libros",
    precio: 300,
  },
  {
    _id: "remera-misiones",
    id: 13,
    nombre: "Remera Misiones",
    categoria: "Otros",
    precio: 400,
  },
  {
    _id: "sin-categoria",
    id: 14,
    nombre: "Producto sin categoría",
    precio: 500,
  },
  {
    _id: "sin-id",
    nombre: "Producto sin id",
    categoria: "Libros",
    precio: 600,
  },
  {
    nombre: "",
    categoria: "Libros",
    precio: 700,
  },
];

const respuesta = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
});

const renderCatalogo = (ruta = "/producto") => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/producto/:categoria?" element={<Producto />} />
      <Route path="/libros/:id" element={<LibroDetalle />} />
      <Route path="/" element={<Home />} />
    </Routes>
  </MemoryRouter>,
);

describe("Catálogo público", () => {
  it("1. Muestra los siete productos, mantiene los sin nombre o ID y filtra/borrra búsqueda", async () => {
    fetch.mockResolvedValue(respuesta(productos));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = renderCatalogo();

    await waitFor(() => {
      expect(container.querySelectorAll(".tarjeta-libro")).toHaveLength(7);
    });
    expect(screen.getByText("Producto sin id")).toBeInTheDocument();
    expect(container.querySelector('a[href="/libros/sin-id"]')).toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: "Buscar productos" }), {
      target: { value: "Remera" },
    });
    expect(container.querySelectorAll(".tarjeta-libro")).toHaveLength(1);
    expect(screen.getByText("Remera Misiones")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: "Buscar productos" }), {
      target: { value: "" },
    });
    expect(container.querySelectorAll(".tarjeta-libro")).toHaveLength(7);

    const messages = [...error.mock.calls, ...warn.mock.calls].flat().join(" ");
    expect(messages).not.toMatch(/same key|samekey|unique key/i);
  });

  it("2. Filtra por categoría normalizada y clasifica por nombre", async () => {
    fetch.mockResolvedValue(respuesta(productos));

    const utiles = renderCatalogo("/producto/utiles");
    expect(await screen.findByText("Cuaderno uno")).toBeInTheDocument();
    expect(screen.getByText("Cuaderno dos")).toBeInTheDocument();
    expect(utiles.container.querySelectorAll(".tarjeta-libro")).toHaveLength(2);
    utiles.unmount();

    fetch.mockResolvedValue(respuesta(productos));
    const biblias = renderCatalogo("/producto/biblias");
    expect(await screen.findByText("Biblia NVI")).toBeInTheDocument();
    expect(biblias.container.querySelectorAll(".tarjeta-libro")).toHaveLength(1);
    biblias.unmount();

    fetch.mockResolvedValue(respuesta(productos));
    const remeras = renderCatalogo("/producto/remeras");
    expect(await screen.findByText("Remera Misiones")).toBeInTheDocument();
    expect(remeras.container.querySelectorAll(".tarjeta-libro")).toHaveLength(1);
    remeras.unmount();

    fetch.mockResolvedValue(respuesta(productos));
    const otros = renderCatalogo("/producto/otros");
    expect(await screen.findByText("Producto sin categoría")).toBeInTheDocument();
    expect(otros.container.querySelectorAll(".tarjeta-libro")).toHaveLength(1);
  });

  it("3. Respuesta no-array y error de red muestran error y permiten reintentar", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    fetch
      .mockResolvedValueOnce(respuesta({ error: "x" }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(respuesta(productos));

    const { container } = renderCatalogo();
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudieron cargar los productos");
    expect(screen.queryByText("Cargando productos...")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudieron cargar los productos");
    expect(screen.queryByText("Cargando productos...")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(container.querySelectorAll(".tarjeta-libro")).toHaveLength(7));
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(consoleError).toHaveBeenCalledTimes(2);
  });

  it("4. La categoría sin resultados muestra un estado vacío", async () => {
    fetch.mockResolvedValue(respuesta([]));
    renderCatalogo("/producto/utiles");
    expect(await screen.findByText("No hay productos en esta categoría")).toBeInTheDocument();
    expect(screen.queryByText("Cargando productos...")).not.toBeInTheDocument();
  });

  it("5. Un 404 del detalle muestra un enlace para volver al catálogo", async () => {
    fetch
      .mockResolvedValueOnce(respuesta({ error: "No encontrado" }, 404))
      .mockResolvedValue(respuesta(productos));
    renderCatalogo("/libros/sin-id");
    expect(await screen.findByText("Libro no encontrado")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Volver al catálogo" }));
    expect(await screen.findByText("Tienda Misiones")).toBeInTheDocument();
  });

  it("6. El menú incluye enlaces a Biblias y Otros", async () => {
    renderCatalogo("/");
    fireEvent.click(screen.getByRole("button", { name: "Categorías" }));
    expect(screen.getByRole("link", { name: "Biblias" })).toHaveAttribute(
      "href",
      "/producto/biblias",
    );
    expect(screen.getByRole("link", { name: "Otros" })).toHaveAttribute(
      "href",
      "/producto/otros",
    );
  });
});
