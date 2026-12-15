import { Carousel, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

const SLIDES = [
  {
    id: 1,
    etiqueta: "De Chillán, para tu hogar",
    titulo: "El calor de tu hogar,",
    destacado: "más cerca.",
    texto: "Cilindros de gas y accesorios para el día a día. Elige lo que necesitas y prepara tu pedido a domicilio con Gas El Volcán.",
    imagen: "/img/hero-1.jpg",
  },
];

function Hero() {
  return (
    <section aria-label="Presentación de Gas El Volcán">
      <Carousel interval={6000} pause="hover" indicators={SLIDES.length > 1} controls={SLIDES.length > 1} className="hero">
        {SLIDES.map((s) => (
          <Carousel.Item key={s.id}>
            <div className="hero__slide" style={{ "--hero-img": `url(${s.imagen})` }}>
              <Container>
                <div className="hero__contenido">
                  <span className="hero__etiqueta">{s.etiqueta}</span>
                  <h1 className="hero__titulo">
                    {s.titulo} <span className="hero__destacado">{s.destacado}</span>
                  </h1>
                  <p className="hero__texto">{s.texto}</p>
                  <div className="hero__acciones">
                    <Link to="/catalogo" className="btn btn-gv">
                      <i className="bi bi-cart3 me-2" aria-hidden="true"></i>Ver productos <span aria-hidden="true">→</span>
                    </Link>
                    <Link to="/nosotros" className="btn btn-gv-borde">
                      <i className="bi bi-geo-alt me-2" aria-hidden="true"></i>Consultar cobertura
                    </Link>
                  </div>
                </div>
              </Container>
            </div>
          </Carousel.Item>
        ))}
      </Carousel>
    </section>
  );
}
export default Hero;