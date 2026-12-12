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
    iniciarMenu();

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

    const abrir = () => {
        menu.classList.add('is-open');
        boton.setAttribute('aria-expanded', 'true');
        boton.setAttribute('aria-label', 'Cerrar menú');
    };

    const cerrar = () => {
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
