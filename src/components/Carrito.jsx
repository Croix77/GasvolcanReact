import { MAX_UNIDADES_POR_PRODUCTO } from "../utils/compra";
import { moneda } from "../utils/moneda";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { tieneRol } from "../services/auth";

function Carrito({
  items,
  cambiarCantidad,
  eliminar,
  vaciar,
  esPagina = false,
}) {
  const cantidad = items.reduce((suma, item) => suma + item.cantidad, 0);
  const total = items.reduce(
    (suma, item) => suma + (item.precio ?? 0) * item.cantidad,
    0,
  );
  const pendientes = items.some((item) => item.precio == null);

  const Titulo = esPagina ? "h1" : "h2";
  const TituloProducto = esPagina ? "h2" : "h3";
  return (
    <section
      id="carrito"
      aria-labelledby="titulo-carrito"
      className="carrito-panel"
    >
      <Titulo id="titulo-carrito">Carrito ({cantidad})</Titulo>
      <p className="small text-muted">Máximo {MAX_UNIDADES_POR_PRODUCTO} unidades por producto en cada compra.</p>
      {items.length === 0 ? (
        <div className="carrito-vacio">
          <span aria-hidden="true" className="carrito-vacio-icono">
            ＋
          </span>
          <p>Tu carrito está vacío.</p>
          <small>Elige un producto del catálogo para comenzar.</small>
        </div>
      ) : (
        <>
          <ul className="list-group mb-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="list-group-item d-flex flex-wrap align-items-center gap-3"
              >
                <div className="me-auto text-start">
                  <TituloProducto className="h5">{item.nombre}</TituloProducto>
                  <p>
                    Precio unitario:{" "}
                    {item.precio == null
                      ? "Por confirmar"
                      : moneda(item.precio)}
                  </p>
                  <p>
                    {item.precio == null
                      ? "Precio por confirmar"
                      : moneda(item.precio * item.cantidad)}
                  </p>
                </div>
                <label>
                  Cantidad de {item.nombre}
                  <select
                    className="form-select"
                    value={item.cantidad}
                    onChange={(evento) =>
                      cambiarCantidad(item.id, Number(evento.target.value))
                    }
                  >
                    {Array.from(
                      {
                        length: Math.max(
                          item.cantidad,
                          Math.min(MAX_UNIDADES_POR_PRODUCTO, item.stock ?? MAX_UNIDADES_POR_PRODUCTO),
                        ),
                      },
                      (_, indice) => indice + 1,
                    ).map((valor) => (
                      <option key={valor} value={valor}>
                        {valor}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => eliminar(item.id)}
                  aria-label={`Eliminar ${item.nombre}`}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
          <p className="fw-bold">
            {pendientes
              ? "Subtotal de productos con precio confirmado"
              : "Total"}
            : {moneda(total)}
          </p>
          {pendientes && (
            <p className="text-warning-emphasis">
              El importe final está pendiente de confirmar los precios de los
              productos seleccionados.
            </p>
          )}
          <button
            type="button"
            className="btn btn-outline-secondary mt-3"
            onClick={vaciar}
          >
            Vaciar carrito
          </button>
          <Link to="/checkout" className="btn btn-primary mt-3 ms-3">
            Continuar compra
          </Link>
        </>
      )}
    </section>
  );
}

export default Carrito;
