import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import App from "../App";

it("oculta el historial y redirige al login si un visitante solicita la ruta", async () => {
  render(<MemoryRouter initialEntries={["/mis-pedidos"]}><App /></MemoryRouter>);
  expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Historial de pedidos" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Historial de pedidos" })).not.toBeInTheDocument();
});

it("regresa al historial al ingresar como cliente y lo protege al cerrar sesion", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/mis-pedidos"]}><App /></MemoryRouter>);
  await user.type(await screen.findByLabelText("Correo electrónico"), "cliente@gasvolcan.cl");
  await user.type(screen.getByLabelText("Contraseña", { exact: true }), "Clientef195aa1bd91e12c8a6c938e196d9abc4cfc0");
  await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Historial de pedidos" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cliente Demo" }));
  expect(screen.getByRole("link", { name: "Historial de pedidos" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cerrar sesión" }));
  expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Historial de pedidos" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Historial de pedidos" })).not.toBeInTheDocument();
});
