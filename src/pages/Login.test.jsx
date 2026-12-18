import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import App from "../App";

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <App />
    </MemoryRouter>,
  );
}

it("muestra errores de validación al enviar formulario vacío", async () => {
  const user = userEvent.setup();
  renderLogin();
  await user.click(await screen.findByRole("button", { name: "Iniciar sesión" }));
  expect(screen.getByText("Escribe un correo válido.")).toBeInTheDocument();
});

it("alterna visibilidad de contraseña con botones mostrar/ocultar", async () => {
  const user = userEvent.setup();
  renderLogin();
  const passwordInput = await screen.findByLabelText("Contraseña", { exact: true });
  expect(passwordInput).toHaveAttribute("type", "password");
  await user.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
  expect(passwordInput).toHaveAttribute("type", "text");
  await user.click(screen.getByRole("button", { name: "Ocultar contraseña" }));
  expect(passwordInput).toHaveAttribute("type", "password");
});

it("rechaza credenciales incorrectas", async () => {
  const user = userEvent.setup();
  renderLogin();
  await user.type(await screen.findByLabelText("Correo electrónico"), "otro@example.com");
  await user.type(await screen.findByLabelText("Contraseña", { exact: true }), "Incorrecta123");
  await user.click(await screen.findByRole("button", { name: "Iniciar sesión" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Correo o contraseña incorrectos");
});

it("inicia sesión como administrador y redirige a admin", async () => {
  const user = userEvent.setup();
  renderLogin();
  await user.type(await screen.findByLabelText("Correo electrónico"), "admin@gasvolcan.local");
  await user.type(await screen.findByLabelText("Contraseña", { exact: true }), "Admin730c642d40b9253e6b07741bfa0d46ca406d");
  await user.click(await screen.findByRole("button", { name: "Iniciar sesión" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Panel de administración" })).toBeInTheDocument();
  expect(screen.getByText("Sesión iniciada como Administrador.")).toBeInTheDocument();
});

it("inicia sesión como cliente sin mostrar controles admin", async () => {
  const user = userEvent.setup();
  renderLogin();
  await user.type(await screen.findByLabelText("Correo electrónico"), "cliente@gasvolcan.cl");
  await user.type(await screen.findByLabelText("Contraseña", { exact: true }), "Clientef195aa1bd91e12c8a6c938e196d9abc4cfc0");
  await user.click(await screen.findByRole("button", { name: "Iniciar sesión" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Catálogo de productos" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cliente Demo" }));
  expect(screen.getByRole("link", { name: "Historial de pedidos" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Administración" })).not.toBeInTheDocument();
});

it("cierra sesión correctamente", async () => {
  const user = userEvent.setup();
  renderLogin();
  await user.type(await screen.findByLabelText("Correo electrónico"), "admin@gasvolcan.local");
  await user.type(await screen.findByLabelText("Contraseña", { exact: true }), "Admin730c642d40b9253e6b07741bfa0d46ca406d");
  await user.click(await screen.findByRole("button", { name: "Iniciar sesión" }));
  await user.click(await screen.findByRole("button", { name: "Administrador", exact: true }));
  await user.click(screen.getByRole("button", { name: "Cerrar sesión" }));
  expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  expect(screen.getByText("Sesión cerrada. Ahora estás fuera de tu cuenta.")).toBeInTheDocument();
});
