import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import App from "../../App";

function base64url(valor) {
  return btoa(JSON.stringify(valor))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function abrir(ruta) {
  const token = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({
    sub: "usuario-admin",
    rol: "ADMIN",
    exp: Math.floor(Date.now() / 1000) + 300,
  })}.firma`;
  sessionStorage.setItem("gas-volcan-token", token);
  sessionStorage.setItem("gas-volcan-sesion", JSON.stringify({
    token,
    rolReal: "ADMIN",
    rol: "administrador",
    nombre: "Administrador",
    correo: "admin@gasvolcan.local",
    id: "usuario-admin",
    activo: true,
    vence: Date.now() + 300000,
  }));
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

function filaDe(nombre) {
  return screen.getByText(nombre).closest("tr");
}

it("crea categorías sin duplicados y las ofrece en el formulario de productos", async () => {
  const user = userEvent.setup();
  abrir("/admin/categorias");
  await user.click(await screen.findByRole("button", { name: "Guardar categoría" }));
  expect(screen.getByText(/Escribe una categoría/)).toBeInTheDocument();
  await user.type(
    screen.getByLabelText("Nombre de la categoría"),
    "Accesorios",
  );
  await user.click(screen.getByRole("button", { name: "Guardar categoría" }));
  expect(screen.getByText("La categoría ya existe.")).toBeInTheDocument();
  await user.clear(screen.getByLabelText("Nombre de la categoría"));
  await user.type(screen.getByLabelText("Nombre de la categoría"), "Pruebas");
  await user.click(screen.getByRole("button", { name: "Guardar categoría" }));
  await screen.findByText("Pruebas");
  await user.click(
    within(
      screen.getByRole("navigation", { name: "Menú administrativo" }),
    ).getByRole("link", { name: "Productos", exact: true }),
  );
  expect(await screen.findByRole("option", { name: "Pruebas" })).toBeInTheDocument();
});

it("renombra una categoría y actualiza los productos y el filtro público", async () => {
  const user = userEvent.setup();
  const vista = abrir("/admin/categorias");
  const fila = await screen.findByText("Reguladores").then(() => filaDe("Reguladores"));
  await user.click(within(fila).getByRole("button", { name: "Editar" }));
  await user.clear(screen.getByLabelText("Nombre de la categoría"));
  await user.type(
    screen.getByLabelText("Nombre de la categoría"),
    "Reguladores de prueba",
  );
  await user.click(screen.getByRole("button", { name: "Guardar categoría" }));
  await screen.findByText("Categoría actualizada.");
  vista.unmount();
  abrir("/catalogo");
  await user.selectOptions(
    await screen.findByRole("combobox"),
    "Reguladores de prueba",
  );
  expect(screen.getAllByRole("article")).toHaveLength(3);
  const estado = JSON.parse(localStorage.getItem("gas-volcan-catalogo-v2"));
  expect(
    estado.productos.filter(
      (producto) => producto.categoria === "Reguladores de prueba",
    ),
  ).toHaveLength(3);
  expect(localStorage.getItem("gas-el-volcan-catalogo-v1")).toBeNull();
});

it("impide eliminar categorías usadas y permite eliminar las vacías con confirmación", async () => {
  const user = userEvent.setup();
  abrir("/admin/categorias");
  const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
  try {
    const filaAccesorios = await screen.findByText("Accesorios").then(() => filaDe("Accesorios"));
    await user.click(within(filaAccesorios).getByRole("button", { name: "Eliminar" }));
    expect(screen.getByText(/tiene productos asignados/)).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("Nombre de la categoría"),
      "Temporal",
    );
    await user.click(screen.getByRole("button", { name: "Guardar categoría" }));
    await screen.findByText("Temporal");
    confirmar.mockReturnValue(false);
    await user.click(within(filaDe("Temporal")).getByRole("button", { name: "Eliminar" }));
    expect(
      within(filaDe("Temporal")).getByRole("button", { name: "Editar" }),
    ).toBeInTheDocument();
    confirmar.mockReturnValue(true);
    await user.click(within(filaDe("Temporal")).getByRole("button", { name: "Eliminar" }));
    expect(screen.queryByText("Temporal")).not.toBeInTheDocument();
  } finally {
    confirmar.mockRestore();
  }
});

it("crea, edita, asigna roles, desactiva y reactiva usuarios ficticios", async () => {
  const user = userEvent.setup();
  abrir("/admin/usuarios");
  await user.click(await screen.findByRole("button", { name: "Guardar usuario" }));
  expect(screen.getByText(/nombre válido/)).toBeInTheDocument();
  await user.type(
    screen.getByLabelText("Nombre"),
    "Operadora de prueba",
  );
  await user.type(
    screen.getByLabelText("Correo"),
    "operadora@example.com",
  );
  await user.type(screen.getByLabelText("Contraseña", { exact: true }), "Prueba123");
  await user.selectOptions(screen.getByLabelText("Rol"), "OPERADORA");
  await user.click(screen.getByRole("button", { name: "Guardar usuario" }));
  await screen.findByText("Usuario creado.");
  await user.click(within(filaDe("Operadora de prueba")).getByRole("button", { name: "Editar" }));
  await user.selectOptions(screen.getByLabelText("Rol"), "REPARTIDOR");
  await user.click(screen.getByRole("button", { name: "Guardar usuario" }));
  expect(await screen.findByText("Usuario actualizado.")).toBeInTheDocument();
  let fila = filaDe("Operadora de prueba");
  expect(within(fila).getByText("REPARTIDOR")).toBeInTheDocument();
  await user.click(within(fila).getByRole("button", { name: "Desactivar" }));
  await screen.findByText("Usuario desactivado.");
  fila = filaDe("Operadora de prueba");
  expect(within(fila).getByText("Inactivo")).toBeInTheDocument();
  await user.click(within(fila).getByRole("button", { name: "Activar" }));
  await screen.findByText("Usuario activado.");
  fila = filaDe("Operadora de prueba");
  expect(within(fila).getByText("Activo")).toBeInTheDocument();
});
