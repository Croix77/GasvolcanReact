import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CampoFormulario from "../components/CampoFormulario";
import { validarRegistro, enfocarPrimerError } from "../utils/validacion";
import { registrarCliente } from "../services/auth";

const inicial = { nombre: "", correo: "", password: "", confirmarPassword: "" };

function Registro() {
  const navegar = useNavigate();
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [estado, setEstado] = useState({ tipo: "", mensaje: "" });
  const [enviando, setEnviando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  function cambiar(evento) {
    const nuevosDatos = { ...datos, [evento.target.name]: evento.target.value };
    setDatos(nuevosDatos);
    if (Object.keys(errores).length > 0) setErrores(validarRegistro(nuevosDatos));
    setEstado({ tipo: "", mensaje: "" });
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const resultado = validarRegistro(datos);
    setErrores(resultado);
    setEstado({ tipo: "", mensaje: "" });
    if (Object.keys(resultado).length) {
      enfocarPrimerError(resultado);
      return;
    }
    setEnviando(true);
    try {
      await registrarCliente(datos.nombre.trim(), datos.correo.trim(), datos.password);
      setEstado({ tipo: "success", mensaje: "Cuenta creada correctamente. Redirigiendo al inicio de sesión..." });
      setTimeout(() => navegar("/login", { replace: true }), 1500);
    } catch (error) {
      setEstado({ tipo: "danger", mensaje: error.message || "No se pudo completar el registro." });
      setEnviando(false);
    }
  }

  return (
    <section className="formulario-pagina formulario-tarjeta">
      <p className="sobre-titulo">CREA TU CUENTA</p>
      <h1>Registro</h1>
      <p className="texto-introduccion">
        Completa tus datos para crear una cuenta de cliente en Gas El Volcán.
      </p>
      <form noValidate onSubmit={enviar}>
        <CampoFormulario
          nombre="nombre"
          etiqueta="Nombre"
          valor={datos.nombre}
          onChange={cambiar}
          error={errores.nombre}
          required
          maxLength={100}
          autoComplete="name"
        />
        <CampoFormulario
          nombre="correo"
          etiqueta="Correo electrónico"
          tipo="email"
          valor={datos.correo}
          onChange={cambiar}
          error={errores.correo}
          required
          maxLength={150}
          autoComplete="email"
        />
        <CampoFormulario
          nombre="password"
          etiqueta="Contraseña"
          tipo={mostrarPassword ? "text" : "password"}
          valor={datos.password}
          onChange={cambiar}
          error={errores.password}
          required
          maxLength={72}
          autoComplete="new-password"
        />
        <button
          type="button"
          className="btn btn-outline-secondary mb-3"
          onClick={() => setMostrarPassword((valor) => !valor)}
          aria-pressed={mostrarPassword}
        >
          {mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
        </button>
        <CampoFormulario
          nombre="confirmarPassword"
          etiqueta="Confirmar contraseña"
          tipo={mostrarConfirmacion ? "text" : "password"}
          valor={datos.confirmarPassword}
          onChange={cambiar}
          error={errores.confirmarPassword}
          required
          maxLength={72}
          autoComplete="new-password"
        />
        <button
          type="button"
          className="btn btn-outline-secondary mb-3"
          onClick={() => setMostrarConfirmacion((valor) => !valor)}
          aria-pressed={mostrarConfirmacion}
        >
          {mostrarConfirmacion ? "Ocultar confirmación" : "Mostrar confirmación"}
        </button>
        {estado.mensaje && <p role="status" className={`alert alert-${estado.tipo}`}>{estado.mensaje}</p>}
        <div>
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </div>
      </form>
      <p className="mt-3 mb-0">
        ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </section>
  );
}

export default Registro;
