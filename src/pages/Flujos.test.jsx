import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import App from "../App";

function base64url(valor) {
  return btoa(JSON.stringify(valor))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function sembrarSesionCliente() {
  const token = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({
    sub: "usuario-cliente",
    rol: "CLIENTE",
    exp: Math.floor(Date.now() / 1000) + 300,
  })}.firma`;
  sessionStorage.setItem("gas-volcan-token", token);
  sessionStorage.setItem("gas-volcan-sesion", JSON.stringify({
    token,
    rolReal: "CLIENTE",
    rol: "cliente",
    nombre: "Cliente Demo",
    correo: "cliente@gasvolcan.cl",
    id: "usuario-cliente",
    activo: true,
    vence: Date.now() + 300000,
  }));
}

function renderApp(ruta = "/catalogo", carrito = []) {
  if (carrito.length > 0) {
    localStorage.setItem("gas-el-volcan-carrito", JSON.stringify(carrito));
  }
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

it("bloquea checkout si stock cambió a 0", async () => {
  localStorage.setItem("gas-el-volcan-catalogo-v1", JSON.stringify([{
    id: "gas-15kg",
    nombre: "Cilindro de Gas 15 Kg",
    descripcion: "Cilindro",
    categoria: "Cilindros de Gas",
    precio: 16000,
    stock: 0,
  }]));
  sembrarSesionCliente();
  renderApp("/checkout", [{ id: "gas-15kg", cantidad: 1 }]);
  expect(await screen.findByRole("button", { name: "Confirmar compra" })).toBeDisabled();
  expect(screen.getByRole("alert")).toHaveTextContent("stock insuficiente");
});

it("filtra por categoría y búsqueda en página categorías", async () => {
  const user = userEvent.setup();
  renderApp("/categorias");
  await user.click(await screen.findByRole("link", { name: "Ver productos de Reguladores" }));
  expect(await screen.findByRole("combobox")).toHaveValue("Reguladores");
  expect(await screen.findAllByRole("article")).toHaveLength(3);
  await user.type(screen.getByLabelText("Buscar productos"), "inexistente");
  expect(screen.queryAllByRole("article")).toHaveLength(0);
  expect(screen.getByText(/No hay productos disponibles/)).toBeInTheDocument();
});

it("navega a detalle de producto desde tarjeta", async () => {
  const user = userEvent.setup();
  renderApp("/catalogo");
  const card = (await screen.findByRole("heading", { name: "Cilindro de Gas 5 Kg" })).closest("article");
  await user.click(within(card).getByRole("link", { name: "Ver detalle" }));
  expect(screen.getByRole("heading", { level: 1, name: "Cilindro de Gas 5 Kg" })).toBeInTheDocument();
});

it("envía una consulta de contacto con la sesión de cliente", async () => {
  const user = userEvent.setup();
  sembrarSesionCliente();
  renderApp("/contacto");
  const boton = await screen.findByRole("button", { name: "Enviar consulta" });
  await user.click(boton);
  expect(screen.getByText("Escribe un nombre de al menos 2 caracteres.")).toBeInTheDocument();
  expect(screen.getByText("Escribe un mensaje de al menos 10 caracteres.")).toBeInTheDocument();
  await user.type(screen.getByLabelText("Nombre"), "Cliente ficticio");
  await user.type(screen.getByLabelText("Mensaje"), "Consulta de demostración");
  await user.click(boton);
  expect(await screen.findByText("Mensaje enviado correctamente.")).toBeInTheDocument();
});

it("rechaza checkout vacío", async () => {
  sembrarSesionCliente();
  renderApp("/checkout");
  expect(await screen.findByText("Agrega productos antes de continuar.")).toBeInTheDocument();
});

it("rechaza checkout con datos de entrega inválidos", async () => {
  const user = userEvent.setup();
  sembrarSesionCliente();
  renderApp("/checkout", [{ id: "gas-15kg", cantidad: 1 }]);
  await user.click(await screen.findByRole("button", { name: "Confirmar compra" }));
  expect(screen.getByText("Escribe la dirección de entrega.")).toBeInTheDocument();
});

it("completa compra con datos de entrega explícitos", async () => {
  const user = userEvent.setup();
  sembrarSesionCliente();
  renderApp("/checkout", [{ id: "gas-15kg", cantidad: 1 }]);
  await user.clear(await screen.findByLabelText("Nombre de quien recibe"));
  await user.type(screen.getByLabelText("Nombre de quien recibe"), "Cliente ficticio");
  await user.type(screen.getByLabelText("Teléfono"), "912345678");
  await user.type(screen.getByLabelText("Dirección"), "Dirección ficticia 123");
  await user.selectOptions(screen.getByLabelText("Comuna"), "Chillán");
  await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
  expect(await screen.findByRole("heading", { name: "Compra confirmada" })).toBeInTheDocument();
  expect(localStorage.getItem("gas-el-volcan-carrito")).toBe("[]");
});

it("muestra error y conserva carrito si compra falla", async () => {
  const user = userEvent.setup();
  sembrarSesionCliente();
  sessionStorage.setItem("gas-volcan-resultado-compra", "error");
  renderApp("/checkout", [{ id: "gas-15kg", cantidad: 1 }]);
  await user.clear(await screen.findByLabelText("Nombre de quien recibe"));
  await user.type(screen.getByLabelText("Nombre de quien recibe"), "Cliente ficticio");
  await user.type(screen.getByLabelText("Teléfono"), "912345678");
  await user.type(screen.getByLabelText("Dirección"), "Dirección ficticia 123");
  await user.selectOptions(screen.getByLabelText("Comuna"), "Chillán");
  await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo completar la compra.");
  expect(JSON.parse(localStorage.getItem("gas-el-volcan-carrito"))).toHaveLength(1);
});

it("muestra 404 para producto inexistente y ruta inválida", () => {
  renderApp("/productos/no-existe");
  expect(screen.getByRole("heading", { level: 1, name: "Producto no encontrado" })).toBeInTheDocument();
  renderApp("/ruta-no-existe");
  expect(screen.getByRole("heading", { level: 1, name: "Página no encontrada" })).toBeInTheDocument();
});
