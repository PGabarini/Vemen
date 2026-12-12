// Marca que hay JS disponible (permite el menú desplegable en mobile)
document.documentElement.classList.add('js');

const fondosHero = [
    "imagenes/autoelectrico.webp",
    "imagenes/autoelectrico2.webp",
    "imagenes/autoelectrico3.webp"
];
let i = 0;

const anchoMenuEscritorio = window.matchMedia('(min-width: 900px)');
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('DOMContentLoaded', () => {

    marcarHeader();
    iniciarHeader();
    iniciarMenu();
    iniciarReveal();
    iniciarSpotlight();
    iniciarCarga();

    const herobg = document.querySelector('.hero__bg');

    if (herobg) {
        const topHero = document.querySelector('.layer.top');
        const bottomHero = document.querySelector('.layer.bottom');
        bottomHero.style.backgroundImage = `url(${fondosHero[0]})`;

        // Con "reducir movimiento" activado, se deja la primera imagen fija
        if (reducirMovimiento.matches) return;

        const preload = fondosHero.map(src => {
            return new Promise(resolve => {
                const img = new Image();
                img.onload = resolve;
                img.onerror = resolve;
                img.src = src;
            });
        });

        Promise.all(preload).then(() => {
            cambiarImagen(fondosHero, bottomHero, topHero);
        });
    }
});


function cambiarImagen(lista, bottom, top) {

    bottom.style.backgroundImage = `url(${lista[0]})`;

    setInterval(() => {

        i = (i + 1) % lista.length;

        top.style.backgroundImage = `url(${lista[i]})`;
        top.style.opacity = 1;

        setTimeout(() => {
            bottom.style.backgroundImage = top.style.backgroundImage;
            top.style.opacity = 0;
            top.style.transform = 'scale(1)';
        }, 1200);

    }, 5000);
}


function marcarHeader() {
    const partes = window.location.pathname.split('/');
    const ventanaActual = partes[partes.length - 1];

    let id = null;
    let clase = 'enVentana';

    switch (ventanaActual) {
        case "":
        case "index.html":
            id = 'inicio';
            break;

        case "contacto.html":
            id = 'contacto';
            clase = 'dentro';
            break;

        case "productos.html":
        case "detalle30k.html":
        case "detalle60k.html":
            id = 'productos';
            break;
    }

    const link = id && document.getElementById(id);
    if (link) {
        link.classList.add(clase);
        link.setAttribute('aria-current', 'page');
    }
}


function iniciarMenu() {
    const boton = document.querySelector('.menu-toggle');
    const menu = document.getElementById('menu-principal');
    if (!boton || !menu) return;

    const header = document.querySelector('.main-header');

    const abrir = () => {
        header.classList.add('menu-open');
        menu.classList.add('is-open');
        boton.setAttribute('aria-expanded', 'true');
        boton.setAttribute('aria-label', 'Cerrar menú');
    };

    const cerrar = () => {
        header.classList.remove('menu-open');
        menu.classList.remove('is-open');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-label', 'Abrir menú');
    };

    boton.addEventListener('click', () => {
        boton.getAttribute('aria-expanded') === 'true' ? cerrar() : abrir();
    });

    // Cerrar al elegir una opción, al tocar fuera o con Escape
    menu.addEventListener('click', e => {
        if (e.target.closest('a')) cerrar();
    });

    document.addEventListener('click', e => {
        if (menu.classList.contains('is-open') && !e.target.closest('.nav-row')) cerrar();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
            cerrar();
            boton.focus();
        }
    });

    // Al pasar a escritorio el menú vuelve a su estado normal
    anchoMenuEscritorio.addEventListener('change', e => {
        if (e.matches) cerrar();
    });
}


// Header: transparente sobre el hero, vidrio oscuro al hacer scroll
function iniciarHeader() {
    const header = document.querySelector('.main-header');
    if (!header) return;

    const actualizar = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
}


// Aparición de elementos al entrar en pantalla
const SELECTORES_REVEAL = [
    '.section-title',
    '.catalogo-descripcion > *',
    '#img-compu',
    '.qualities',
    '.prodContainer',
    '.spec-title',
    '.model-pill',
    '.img-model',
    '.productIntroduction',
    '.spec-card',
    '.contact-form',
    '.footer-inner > .col',
    '.footer-bottom'
].join(',');

function iniciarReveal() {
    if (reducirMovimiento.matches || !('IntersectionObserver' in window)) return;

    const elementos = [...document.querySelectorAll(SELECTORES_REVEAL)];
    const pendientes = new Set(elementos);

    const revelar = el => {
        if (!pendientes.has(el)) return;
        pendientes.delete(el);
        observer.unobserve(el);
        el.classList.add('is-visible');

        // Al terminar, se quitan las marcas para que el elemento recupere sus propias transiciones
        const demora = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0;
        setTimeout(() => {
            el.removeAttribute('data-reveal');
            el.classList.remove('is-visible');
            el.style.removeProperty('--reveal-delay');
        }, 1000 + demora * 1000);
    };

    const observer = new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) revelar(entrada.target);
        });
    }, { rootMargin: '0px', threshold: 0.08 });

    // Red de seguridad: con un scroll muy rápido, revela lo que ya quedó por encima del borde inferior
    let programado = false;
    window.addEventListener('scroll', () => {
        if (programado || !pendientes.size) return;
        programado = true;
        requestAnimationFrame(() => {
            programado = false;
            pendientes.forEach(el => {
                if (el.offsetParent && el.getBoundingClientRect().top < window.innerHeight) revelar(el);
            });
        });
    }, { passive: true });

    elementos.forEach(el => {
        // Escalonado entre hermanos animados
        const hermanos = [...el.parentElement.children].filter(h => elementos.includes(h));
        const indice = hermanos.indexOf(el);
        el.style.setProperty('--reveal-delay', `${Math.min(indice * 0.08, 0.4)}s`);
        el.setAttribute('data-reveal', '');
        observer.observe(el);
    });
}


// Luz que sigue al cursor en las tarjetas (solo con mouse)
function iniciarSpotlight() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.querySelectorAll('.prodContainer, .spec-card').forEach(el => {
        el.addEventListener('pointermove', e => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', `${e.clientX - r.left}px`);
            el.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
        el.addEventListener('pointerleave', () => {
            el.style.removeProperty('--mx');
            el.style.removeProperty('--my');
        });
    });
}


// "Quiénes somos": el cable se carga a medida que se hace scroll
function iniciarCarga() {
    const lista = document.querySelector('.quienesSomos');
    if (!lista) return;
    const items = [...lista.querySelectorAll('.service-item')];

    if (reducirMovimiento.matches) {
        items.forEach(li => li.classList.add('is-cargado'));
        return;
    }

    let programado = false;
    const actualizar = () => {
        programado = false;
        const punto = window.innerHeight * 0.65;
        const r = lista.getBoundingClientRect();
        const progreso = Math.min(Math.max((punto - r.top) / r.height, 0), 1);
        lista.style.setProperty('--carga', progreso.toFixed(3));
        items.forEach(li => {
            li.classList.toggle('is-cargado', li.getBoundingClientRect().top + 16 < punto);
        });
    };

    actualizar();
    const programar = () => {
        if (!programado) {
            programado = true;
            requestAnimationFrame(actualizar);
        }
    };
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);
}
