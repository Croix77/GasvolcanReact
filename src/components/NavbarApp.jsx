import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { tieneRol } from "../services/auth";
import { useState } from "react";

// Reemplazar por los datos reales del negocio
const TELEFONO = "+56 9 1234 5678";
const TELEFONO_LINK = "+56912345678";
const WHATSAPP = "56912345678";
const REDES = [
  { href: "https://www.instagram.com/", icono: "bi-instagram", nombre: "Instagram" },
  { href: "https://www.facebook.com/", icono: "bi-facebook", nombre: "Facebook" },
  { href: "https://maps.google.com/", icono: "bi-geo-alt-fill", nombre: "Ubicación" },
];

function NavbarApp({ totalPedidos = 0 }) {
  const { sesion, salir } = useAuth();
  const [expandido, setExpandido] = useState(false);

  const enlaces = [
    ["/", "Inicio"],
    ["/catalogo", "Catálogo"],
    ["/categorias", "Categorías"],
    ["/ofertas", "Ofertas"],
    ["/carrito", "Carrito"],
    ["/nosotros", "Nosotros"],
    ...(tieneRol(sesion, ["CLIENTE", "ADMIN"]) ? [["/contacto", "Contacto"]] : []),
  ];

  return (
    <>
      <div className="barra-superior d-none d-md-block">
        <Container className="d-flex justify-content-between align-items-center">
          <ul className="barra-superior__datos list-unstyled mb-0">
            <li><i className="bi bi-truck" aria-hidden="true"></i> Despacho a todo Chillán y comunas cercanas</li>
            <li className="d-none d-lg-flex"><i className="bi bi-shield-check" aria-hidden="true"></i> Compra segura</li>
            <li>
              <a href={`tel:${TELEFONO_LINK}`}>
                <i className="bi bi-telephone-fill" aria-hidden="true"></i> Contáctanos: {TELEFONO}
              </a>
            </li>
          </ul>
          <div className="barra-superior__redes">
            {REDES.map((r) => (
              <a key={r.nombre} href={r.href} target="_blank" rel="noopener noreferrer" aria-label={r.nombre}>
                <i className={`bi ${r.icono}`} aria-hidden="true"></i>
              </a>
            ))}
          </div>
        </Container>
      </div>

      <Navbar collapseOnSelect expand="xl" className="navegacion" sticky="top" expanded={expandido} onToggle={setExpandido}>
        <Container>
          <Navbar.Brand as={Link} to="/" aria-label="Gas El Volcán - Inicio">
            <img className="marca-banner" src="/img/banner-gas-el-volcan.png" alt="Gas El Volcán, distribución de gas a domicilio" width="320" height="120" />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="menu-principal" label="Abrir menú" aria-expanded={expandido} />
          <Navbar.Collapse id="menu-principal">
            <Nav className="ms-auto align-items-xl-center">
              {enlaces.map(([ruta, nombre]) => (
                <Nav.Link key={ruta} as={NavLink} to={ruta} end={ruta === "/"} eventKey={ruta} aria-label={ruta === "/carrito" ? "Carrito" : undefined}>
                  {ruta === "/carrito" && <i className="bi bi-cart3 me-1" aria-hidden="true"></i>}
                  {nombre}
                  {ruta === "/carrito" && totalPedidos > 0 && (
                    <span className="badge rounded-pill bg-warning text-dark ms-1" aria-label={`${totalPedidos} unidades en el carrito`}>{totalPedidos}</span>
                  )}
                </Nav.Link>
              ))}

              {sesion ? (
                <NavDropdown
                  align="end"
                  id="menu-usuario"
                  title={<><i className="bi bi-person-circle me-1" aria-hidden="true"></i>{sesion.nombre}</>}
                >
                  <NavDropdown.Item as={Link} to="/mis-pedidos" eventKey="/mis-pedidos">Historial de pedidos</NavDropdown.Item>
                  {tieneRol(sesion, ["CLIENTE"]) && (
                    <NavDropdown.Item as={Link} to="/checkout" eventKey="/checkout">Checkout</NavDropdown.Item>
                  )}
                  {tieneRol(sesion, ["ADMIN"]) && (
                    <NavDropdown.Item as={Link} to="/admin" eventKey="/admin">Administración</NavDropdown.Item>
                  )}
                  <NavDropdown.Divider />
                  <NavDropdown.Item as="button" onClick={() => { salir(); setExpandido(false); }}>Cerrar sesión</NavDropdown.Item>
                </NavDropdown>
              ) : (
                <Nav.Link as={NavLink} to="/login" eventKey="/login">
                  <i className="bi bi-person me-1" aria-hidden="true"></i>Iniciar sesión
                </Nav.Link>
              )}

              <a
                className="btn btn-whatsapp ms-xl-3"
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola, quiero cotizar un pedido de gas")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-whatsapp me-2" aria-hidden="true"></i>Cotiza por WhatsApp
              </a>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
}
export default NavbarApp;