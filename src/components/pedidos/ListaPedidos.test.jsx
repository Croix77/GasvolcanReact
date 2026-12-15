import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import ListaPedidos from "./ListaPedidos";

const pedidos = [
  { id: "ped-123", estado: "Confirmado", total: 16000, items: [{ id: "1", nombre: "Cilindro 15kg", cantidad: 1 }] },
  { id: "ped-456", estado: "Pendiente", total: 6500, items: [{ id: "2", nombre: "Cilindro 5kg", cantidad: 1 }] },
];

it("muestra 'No hay pedidos' si lista vacía", () => {
  render(<ListaPedidos pedidos={[]} />);
  expect(screen.getByText("No hay pedidos registrados.")).toBeInTheDocument();
});

it("renderiza lista de pedidos con datos", () => {
  render(<ListaPedidos pedidos={pedidos} />);
  expect(screen.getByText("Pedido ped-123")).toBeInTheDocument();
  expect(screen.getByText("Confirmado · $16.000")).toBeInTheDocument();
  expect(screen.getByText("Cilindro 15kg × 1")).toBeInTheDocument();
  expect(screen.getByText("Pedido ped-456")).toBeInTheDocument();
  expect(screen.getByText("Pendiente · $6.500")).toBeInTheDocument();
  expect(screen.getByText("Cilindro 5kg × 1")).toBeInTheDocument();
});

it("no expone acciones de eliminación", () => {
  render(<ListaPedidos pedidos={pedidos} />);
  expect(screen.queryByRole("button", { name: /Eliminar pedido/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("presenta la lista como solo lectura sin controles", () => {
  render(<ListaPedidos pedidos={pedidos} />);
  expect(screen.getByRole("heading", { name: "Pedido ped-123" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Pedido ped-456" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Editar|Eliminar/ })).not.toBeInTheDocument();
});

it("no muestra controles cuando no hay pedidos", () => {
  render(<ListaPedidos pedidos={[]} />);
  expect(screen.getByText("No hay pedidos registrados.")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
