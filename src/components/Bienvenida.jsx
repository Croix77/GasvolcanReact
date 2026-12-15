import TarjetaProducto from "./TarjetaProducto";
import FormatosCilindros from "./FormatosCilindros";
import OfertasCarousel from "./OfertasCarousel";
import Hero from "./Hero";

function Bienvenida({ productos, onAgregar }) {
  const ofertas = productos.filter((p) => p.oferta);
  return (
    <>
      <Hero />

      <section className="container seccion-ofertas" aria-labelledby="titulo-ofertas">
        <h2 id="titulo-ofertas" className="seccion-titulo">Formatos y ofertas</h2>
        <OfertasCarousel
          productos={ofertas}
          onAgregar={onAgregar}
          portada={<FormatosCilindros />}
        />
      </section>

      <div className="servicios-franja">
        <div>
          <span className="servicio-numero" aria-hidden="true">01</span>
          <p>
            <strong>Elige tu producto</strong>
            <span>Cilindros, reguladores y accesorios.</span>
          </p>
        </div>
        <div>
          <span className="servicio-numero" aria-hidden="true">02</span>
          <p>
            <strong>Revisa tu despacho</strong>
            <span>Cobertura en Chillán y comunas cercanas.</span>
          </p>
        </div>
        <div>
          <span className="servicio-numero" aria-hidden="true">03</span>
          <p>
            <strong>Prepara tu pedido</strong>
            <span>Revisa cantidades y datos de entrega.</span>
          </p>
        </div>
      </div>

      <section className="cilindros-inicio" aria-label="Cilindros de 5, 11 y 15 kg">
        <div className="row g-4">
          {["gas-5kg", "gas-11kg", "gas-15kg"].map((id) => {
            const producto = productos.find((item) => item.id === id);
            return producto ? (
              <div className="col-12 col-md-6 col-lg-4" key={id}>
                <TarjetaProducto {...producto} nivelTitulo="h2" onAgregar={() => onAgregar(producto)} />
              </div>
            ) : null;
          })}
        </div>
      </section>
    </>
  );
}
export default Bienvenida;