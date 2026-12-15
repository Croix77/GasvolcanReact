import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { productos as productosIniciales } from "../data/productos";
import { zonas } from "../data/zonas";

vi.mock("../hooks/useCatalogo", async (importOriginal) => {
  const original = await importOriginal();
  return {
    useCatalogo: () => {
      const resultado = original.useCatalogo();
      if (resultado.productos.length > 0) return resultado;
      const inicial = obtenerEstado();
      return {
        ...resultado,
        productos: inicial.productos,
        categorias: inicial.categorias,
        cargando: false,
      };
    },
  };
});

const CLAVE_CATALOGO = "gas-volcan-catalogo-v2";
const CLAVE_ANTERIOR = "gas-el-volcan-catalogo-v1";
const CLAVE_TOKEN = "gas-volcan-token";
const CLAVE_RESULTADO = "gas-volcan-resultado-compra";
const ROLES_USUARIO = ["ADMIN", "CLIENTE", "VENDEDOR", "OPERADORA", "REPARTIDOR"];

const usuariosBase = [
  {
    id: "usuario-admin",
    nombre: "Administrador",
    correo: "admin@gasvolcan.local",
    rol: "ADMIN",
    clave: "Admin730c642d40b9253e6b07741bfa0d46ca406d",
    activo: true,
  },
  {
    id: "usuario-cliente",
    nombre: "Cliente Demo",
    correo: "cliente@gasvolcan.cl",
    rol: "CLIENTE",
    clave: "Clientef195aa1bd91e12c8a6c938e196d9abc4cfc0",
    activo: true,
  },
  {
    id: "usuario-vendedor",
    nombre: "Vendedor",
    correo: "vendedor@gasvolcan.cl",
    rol: "VENDEDOR",
    clave: "Vendedorc941f60dcfc1c58120078dd5a48b2703493a",
    activo: true,
  },
  {
    id: "usuario-operadora",
    nombre: "Operadora",
    correo: "operadora@gasvolcan.cl",
    rol: "OPERADORA",
    clave: "Operadorafcace165f09522887257dbc41aa6d988219b",
    activo: true,
  },
  {
    id: "usuario-repartidor",
    nombre: "Repartidor",
    correo: "repartidor@gasvolcan.cl",
    rol: "REPARTIDOR",
    clave: "Repartidorc4821344e6fac4085dd1f12ffbd3916db82f",
    activo: true,
  },
];

let estado = null;

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
  }),
});

beforeEach(() => {
  estado = null;
  globalThis.fetch = fakeFetch;
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

function leerLocal(clave) {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function escribirLocal(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {}
}

function leerSesion(clave) {
  try {
    return sessionStorage.getItem(clave);
  } catch {
    return null;
  }
}

function categoriasDesde(productos) {
  const nombres = [...new Set(productos.map((producto) => producto.categoria).filter(Boolean))];
  return nombres.map((nombre, indice) => ({ id: `categoria-${indice}`, nombre }));
}

function conCategoriaId(productos, categorias) {
  return productos.map((producto) => {
    const categoria = categorias.find((item) => item.nombre === producto.categoria);
    return { ...producto, categoriaId: producto.categoriaId || categoria?.id || "" };
  });
}

function estadoConProductos(lista) {
  const productos = lista
    .filter((producto) => producto && typeof producto === "object")
    .map((producto) => {
      const original = productosIniciales.find((item) => item.id === producto.id);
      return { ...(original ? clonar(original) : {}), ...clonar(producto) };
    });
  const categorias = categoriasDesde(productos);
  return {
    productos: conCategoriaId(productos, categorias),
    categorias,
    pedidos: [],
    usuarios: clonar(usuariosBase),
    mensajes: [],
  };
}

function cargarEstado() {
  const guardado = leerLocal(CLAVE_CATALOGO);
  if (guardado !== null) {
    try {
      const datos = JSON.parse(guardado);
      if (Array.isArray(datos?.productos) && Array.isArray(datos?.categorias)) {
        const categorias = datos.categorias.map((categoria) => ({
          id: String(categoria.id),
          nombre: String(categoria.nombre),
        }));
        return {
          productos: conCategoriaId(clonar(datos.productos), categorias),
          categorias,
          pedidos: [],
          usuarios: clonar(usuariosBase),
          mensajes: [],
        };
      }
    } catch {}
  }
  const anterior = leerLocal(CLAVE_ANTERIOR);
  if (anterior !== null) {
    try {
      const datos = JSON.parse(anterior);
      if (Array.isArray(datos)) return estadoConProductos(datos);
    } catch {}
  }
  return estadoConProductos(clonar(productosIniciales));
}

function persistir() {
  if (!estado) return;
  escribirLocal(CLAVE_CATALOGO, JSON.stringify({
    productos: estado.productos,
    categorias: estado.categorias,
  }));
}

function obtenerEstado() {
  if (estado === null) {
    estado = cargarEstado();
    persistir();
  }
  return estado;
}

function siguienteId(prefijo, lista) {
  const patron = new RegExp(`^${prefijo}-(\\d+)$`);
  const maximo = lista.reduce((actual, item) => {
    const coincidencia = String(item?.id || "").match(patron);
    return coincidencia ? Math.max(actual, Number(coincidencia[1])) : actual;
  }, -1);
  return `${prefijo}-${maximo + 1}`;
}

function publico(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    activo: usuario.activo,
  };
}

function responder(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  };
}

function cuerpoDe(opciones) {
  try {
    if (typeof opciones?.body === "string") return JSON.parse(opciones.body);
    return opciones?.body || {};
  } catch {
    return {};
  }
}

function cabecera(headers, nombre) {
  if (!headers) return "";
  if (typeof headers.get === "function") return headers.get(nombre) || "";
  const clave = Object.keys(headers).find((item) => item.toLowerCase() === nombre.toLowerCase());
  return clave ? String(headers[clave]) : "";
}

function tokenDe(opciones) {
  const autorizacion = cabecera(opciones?.headers, "Authorization");
  return autorizacion.startsWith("Bearer ") ? autorizacion.slice(7) : "";
}

function base64url(datos) {
  return btoa(JSON.stringify(datos))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function crearToken(usuario) {
  const header = base64url({ alg: "HS256", typ: "JWT" });
  const payload = base64url({
    sub: usuario.id,
    rol: usuario.rol,
    exp: Math.floor(Date.now() / 1000) + 300,
  });
  return `${header}.${payload}.firma`;
}

function payloadDelToken(token) {
  try {
    const parte = String(token).split(".")[1];
    if (!parte) return null;
    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function usuarioDelToken(token) {
  const payload = payloadDelToken(token);
  if (!payload || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) return null;
  const { usuarios } = obtenerEstado();
  return usuarios.find((usuario) => usuario.id === payload.sub)
    || usuarios.find((usuario) => usuario.rol === payload.rol && usuario.activo)
    || null;
}

function resolverCategoria(actual, cuerpo, estado) {
  const categoriaId = cuerpo.categoriaId || actual?.categoriaId || "";
  const categoria = estado.categorias.find((item) => item.id === categoriaId);
  return {
    categoriaId: categoria?.id || "",
    categoria: categoria?.nombre || cuerpo.categoria || actual?.categoria || "",
  };
}

function fakeFetch(input, opciones = {}) {
  const url = new URL(String(input), "http://localhost");
  const ruta = url.pathname.replace(/\/+$/, "") || "/";
  const metodo = String(opciones.method || "GET").toUpperCase();
  const cuerpo = cuerpoDe(opciones);
  const estado = obtenerEstado();

  if (ruta === "/api/auth/login" && metodo === "POST") {
    const correo = String(cuerpo.correo || "").trim().toLowerCase();
    const usuario = estado.usuarios.find((item) =>
      item.correo.toLowerCase() === correo && item.clave === cuerpo.password && item.activo,
    );
    if (!usuario) return responder({ mensaje: "Correo o contraseña incorrectos" }, 401);
    return responder({
      token: crearToken(usuario),
      correo: usuario.correo,
      rol: usuario.rol,
      nombre: usuario.nombre,
    });
  }

  if (ruta === "/api/auth/me" && metodo === "GET") {
    const usuario = usuarioDelToken(tokenDe(opciones));
    if (!usuario) return responder({ mensaje: "Sesión inválida." }, 401);
    return responder(publico(usuario));
  }

  if (ruta === "/api/auth/refresh" && metodo === "POST") {
    const token = tokenDe(opciones);
    if (!token || !usuarioDelToken(token)) return responder({ mensaje: "Sesión inválida." }, 401);
    return responder({ token });
  }

  if (ruta === "/api/auth/usuarios" && metodo === "GET") {
    return responder(estado.usuarios.map(publico));
  }

  if (ruta === "/api/auth/usuarios" && metodo === "POST") {
    const correo = String(cuerpo.correo || "").trim().toLowerCase();
    if (!String(cuerpo.nombre || "").trim() || !correo || !ROLES_USUARIO.includes(cuerpo.rol))
      return responder({ mensaje: "Datos de usuario inválidos." }, 400);
    if (estado.usuarios.some((item) => item.correo.toLowerCase() === correo))
      return responder({ mensaje: "El correo ya está registrado." }, 400);
    const usuario = {
      id: siguienteId("usuario", estado.usuarios),
      nombre: String(cuerpo.nombre).trim(),
      correo,
      rol: cuerpo.rol,
      clave: String(cuerpo.password || ""),
      activo: true,
    };
    estado.usuarios.push(usuario);
    return responder(publico(usuario), 201);
  }

  let coincidencia = ruta.match(/^\/api\/auth\/usuarios\/([^/]+)\/estado$/);
  if (coincidencia && metodo === "PATCH") {
    const usuario = estado.usuarios.find((item) => item.id === decodeURIComponent(coincidencia[1]));
    if (!usuario) return responder({ mensaje: "Usuario inexistente." }, 404);
    usuario.activo = Boolean(cuerpo.activo);
    return responder(publico(usuario));
  }

  coincidencia = ruta.match(/^\/api\/auth\/usuarios\/([^/]+)$/);
  if (coincidencia && metodo === "PUT") {
    const usuario = estado.usuarios.find((item) => item.id === decodeURIComponent(coincidencia[1]));
    if (!usuario) return responder({ mensaje: "Usuario inexistente." }, 404);
    if (cuerpo.nombre) usuario.nombre = String(cuerpo.nombre).trim();
    if (cuerpo.rol && ROLES_USUARIO.includes(cuerpo.rol)) usuario.rol = cuerpo.rol;
    if (cuerpo.password) usuario.clave = String(cuerpo.password);
    if (typeof cuerpo.activo === "boolean") usuario.activo = cuerpo.activo;
    return responder(publico(usuario));
  }

  if (ruta === "/api/v1/categorias" && metodo === "GET") {
    return responder(estado.categorias);
  }

  if (ruta === "/api/v1/categorias" && metodo === "POST") {
    const nombre = String(cuerpo.nombre || "").trim();
    if (!nombre) return responder({ mensaje: "Escribe una categoría de 1 a 80 caracteres." }, 400);
    if (estado.categorias.some((item) => item.nombre.toLocaleLowerCase("es") === nombre.toLocaleLowerCase("es")))
      return responder({ mensaje: "La categoría ya existe." }, 400);
    const categoria = { id: siguienteId("categoria", estado.categorias), nombre };
    estado.categorias.push(categoria);
    persistir();
    return responder(categoria, 201);
  }

  coincidencia = ruta.match(/^\/api\/v1\/categorias\/([^/]+)$/);
  if (coincidencia && metodo === "PUT") {
    const id = decodeURIComponent(coincidencia[1]);
    const anterior = estado.categorias.find((item) => item.id === id);
    if (!anterior) return responder({ mensaje: "Categoría inexistente." }, 404);
    const nombre = String(cuerpo.nombre || "").trim();
    if (!nombre) return responder({ mensaje: "Escribe una categoría de 1 a 80 caracteres." }, 400);
    if (estado.categorias.some((item) => item.id !== id && item.nombre.toLocaleLowerCase("es") === nombre.toLocaleLowerCase("es")))
      return responder({ mensaje: "La categoría ya existe." }, 400);
    const actualizada = { ...anterior, nombre };
    estado.categorias = estado.categorias.map((item) => item.id === id ? actualizada : item);
    estado.productos = estado.productos.map((producto) =>
      producto.categoria === anterior.nombre || producto.categoriaId === id
        ? { ...producto, categoria: nombre, categoriaId: id }
        : producto,
    );
    persistir();
    return responder(actualizada);
  }

  if (coincidencia && metodo === "DELETE") {
    const id = decodeURIComponent(coincidencia[1]);
    const categoria = estado.categorias.find((item) => item.id === id);
    if (!categoria) return responder({ mensaje: "Categoría inexistente." }, 404);
    if (estado.productos.some((producto) => producto.categoria === categoria.nombre || producto.categoriaId === id))
      return responder({ mensaje: "La categoría tiene productos asignados. Reasígnalos antes de eliminarla." }, 400);
    estado.categorias = estado.categorias.filter((item) => item.id !== id);
    persistir();
    return responder({ ok: true });
  }

  if (ruta === "/api/v1/productos" && metodo === "GET") {
    return responder(estado.productos);
  }

  if (ruta === "/api/v1/productos" && metodo === "POST") {
    const categoria = resolverCategoria(null, cuerpo, estado);
    const producto = {
      id: cuerpo.id || siguienteId("producto", estado.productos),
      codigo: cuerpo.codigo || "",
      nombre: String(cuerpo.nombre || ""),
      descripcion: cuerpo.descripcion || "",
      descripcionLarga: cuerpo.descripcionLarga || cuerpo.descripcion || "",
      unidad: cuerpo.unidad || "unidad",
      ...categoria,
      precio: Number(cuerpo.precio ?? 0),
      precioAnterior: cuerpo.precioAnterior == null ? null : Number(cuerpo.precioAnterior),
      stockCritico: Number(cuerpo.stockCritico ?? 10),
      imagen: cuerpo.imagen || "",
      oferta: Boolean(cuerpo.oferta),
      stock: 0,
      version: 1,
    };
    estado.productos.push(producto);
    persistir();
    return responder(producto, 201);
  }

  coincidencia = ruta.match(/^\/api\/v1\/productos\/([^/]+)$/);
  if (coincidencia && metodo === "PUT") {
    const id = decodeURIComponent(coincidencia[1]);
    const anterior = estado.productos.find((item) => item.id === id);
    if (!anterior) return responder({ mensaje: "Producto inexistente." }, 404);
    const categoria = resolverCategoria(anterior, cuerpo, estado);
    const actualizado = {
      ...anterior,
      ...cuerpo,
      id,
      ...categoria,
      version: Number(cuerpo.version ?? anterior.version ?? 0) + 1,
    };
    estado.productos = estado.productos.map((item) => item.id === id ? actualizado : item);
    persistir();
    return responder(actualizado);
  }

  if (coincidencia && metodo === "DELETE") {
    const id = decodeURIComponent(coincidencia[1]);
    if (!estado.productos.some((item) => item.id === id))
      return responder({ mensaje: "Producto inexistente." }, 404);
    estado.productos = estado.productos.filter((item) => item.id !== id);
    persistir();
    return responder({ ok: true });
  }

  if (ruta === "/api/v1/stock" && metodo === "GET") {
    return responder(estado.productos.map((producto) => ({
      id: producto.id,
      stock: Number(producto.stock ?? 0),
      version: Number(producto.version ?? 1),
    })));
  }

  coincidencia = ruta.match(/^\/api\/v1\/stock\/([^/]+)$/);
  if (coincidencia && metodo === "PUT") {
    const id = decodeURIComponent(coincidencia[1]);
    const producto = estado.productos.find((item) => item.id === id);
    if (!producto) return responder({ mensaje: "Producto inexistente." }, 404);
    producto.stock = Number(cuerpo.stock ?? 0);
    producto.version = Number(cuerpo.version ?? producto.version ?? 0) + 1;
    persistir();
    return responder({ id, stock: producto.stock, version: producto.version });
  }

  if (ruta === "/api/v1/pedidos" && metodo === "GET") {
    return responder(estado.pedidos);
  }

  if (ruta === "/api/v1/pedidos" && metodo === "POST") {
    if (leerSesion(CLAVE_RESULTADO) === "error")
      return responder({ mensaje: "No se pudo completar la compra." }, 500);
    const items = (cuerpo.items || []).map((item) => {
      const producto = estado.productos.find((productoItem) => productoItem.id === item.id);
      return {
        id: item.id,
        nombre: producto?.nombre || String(item.id),
        precioUnitario: Number(item.precioEsperado ?? producto?.precio ?? 0),
        cantidad: Number(item.cantidad ?? 0),
      };
    });
    const pedido = {
      id: siguienteId("pedido", estado.pedidos),
      fechaCreacion: new Date().toISOString(),
      estado: "Confirmado",
      total: items.reduce((suma, item) => suma + item.precioUnitario * item.cantidad, 0),
      comuna: cuerpo.comuna || "",
      direccion: cuerpo.direccion || "",
      nombre: cuerpo.nombre || "",
      items,
    };
    estado.pedidos.push(pedido);
    return responder(pedido, 201);
  }

  if (ruta === "/api/v1/zonas" && metodo === "GET") {
    return responder(zonas);
  }

  if (ruta === "/api/v1/contacto/mensajes" && metodo === "POST") {
    const mensaje = { id: siguienteId("mensaje", estado.mensajes), ...cuerpo };
    estado.mensajes.push(mensaje);
    return responder({ ok: true, id: mensaje.id }, 201);
  }

  return responder({ mensaje: `Ruta no implementada: ${metodo} ${ruta}` }, 404);
}
