import { Carousel, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useHomeHero } from "../hooks/useHomeHero";

const reducirMovimiento =
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Hero() {
  const { slides } = useHomeHero();
  const variosSlides = slides.length > 1;

  return (
    <section className="hero-full" aria-label="Presentación de Gas El Volcán">
      <Carousel
        className="hero"
        interval={reducirMovimiento ? null : 7000}
        pause="hover"
        indicators={variosSlides}
        controls={variosSlides}
        prevLabel="Anterior"
        nextLabel="Siguiente"
        prevIcon={<span className="hero__flecha"><i className="bi bi-chevron-left" aria-hidden="true"></i></span>}
        nextIcon={<span className="hero__flecha"><i className="bi bi-chevron-right" aria-hidden="true"></i></span>}
      >
        {slides.map((s, i) => {
          const Titulo = i === 0 ? "h1" : "h2";
          return (
            <Carousel.Item key={s.id ?? i}>
              <div className="hero__slide">
                <Container>
                  <div className="hero__grid">
                    <div className="hero__contenido">
                      <span className="hero__etiqueta">{s.etiqueta}</span>
                      <Titulo className="hero__titulo">
                        {s.titulo}{" "}
                        <span className="hero__destacado">{s.destacado}</span>
                      </Titulo>
                      <p className="hero__texto">{s.texto}</p>
                      <div className="hero__acciones">
                        <Link to={s.primario.to} className="btn btn-gv">
                          <i className="bi bi-cart3 me-2" aria-hidden="true"></i>
                          {s.primario.texto} <span aria-hidden="true">&rarr;</span>
                        </Link>
                        <Link to={s.secundario.to} className="btn btn-gv-borde">
                          <i className="bi bi-geo-alt me-2" aria-hidden="true"></i>
                          {s.secundario.texto}
                        </Link>
                      </div>
                    </div>

                    <div className="hero__visual">
                      {s.imagen ? (
                        <img
                          className="hero__imagen"
                          src={s.imagen}
                          alt={s.alt || "Imagen del inicio"}
                          loading={i === 0 ? "eager" : "lazy"}
                        />
                      ) : (
                        <div className="hero__placeholder" aria-hidden="true">
                          <i className="bi bi-fire"></i>
                        </div>
                      )}
                    </div>
                  </div>
                </Container>
              </div>
            </Carousel.Item>
          );
        })}
      </Carousel>
    </section>
  );
}
export default Hero;
