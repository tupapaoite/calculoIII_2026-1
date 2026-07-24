let currentSlide = 0;

// Construir el menú binario dinámicamente según las diapositivas existentes
function buildBinaryMenu() {
    const menuContainer = document.getElementById('binaryMenu');
    const slides = document.querySelectorAll('.slide');
    if (!menuContainer || slides.length === 0) return;

    menuContainer.innerHTML = ''; // Limpiar previo

    slides.forEach((_, index) => {
        const btn = document.createElement('button');
        btn.className = 'binary-btn';
        
        // Genera el código binario correspondiente al índice exacto
        const binaryCode = '#' + index.toString(2).padStart(4, '0');
        btn.textContent = binaryCode;
        
        // Asignación directa y limpia del índice
        btn.onclick = () => { 
            showSlide(index);
        };
        
        menuContainer.appendChild(btn);
    });
}

function showSlide(index) {
    const slides = document.querySelectorAll('.slide');
    if (!slides || slides.length === 0) return;

    // Ajuste estricto de límites
    if (index >= slides.length) {
        currentSlide = slides.length - 1;
    } else if (index < 0) {
        currentSlide = 0;
    } else {
        currentSlide = index;
    }

    // Activar la diapositiva correcta
    slides.forEach((slide, i) => {
        if (i === currentSlide) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });

    // SELECCIONAR LOS BOTONES AQUÍ MISMO PARA EVITAR DESFASES
    const binaryBtns = document.querySelectorAll('.binary-btn');
    binaryBtns.forEach((btn, i) => {
        if (i === currentSlide) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Renderizado de simulador y MathJax
    try {
        renderSimulatorIfPresent();
    } catch (e) {}

    try {
        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise();
        }
    } catch (e) {}
}

function changeSlide(direction) {
    showSlide(currentSlide + direction);
}

function renderSimulatorIfPresent() {
    const canvas = document.getElementById('fourierCanvas');
    const range = document.getElementById('harmonicsRange');
    if (canvas && range) {
        drawFourierSignal(parseInt(range.value));
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    buildBinaryMenu();
    showSlide(0);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') changeSlide(1);
        if (event.key === 'ArrowLeft') changeSlide(-1);
    });
});

// --- DIBUJO DEL SIMULADOR ---
function updateSimulator(value) {
    const valElem = document.getElementById('harmonicsValue');
    if (valElem) valElem.textContent = value;
    drawFourierSignal(parseInt(value));
}

function drawFourierSignal(N) {
    const canvas = document.getElementById('fourierCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Ejes Cartesiano
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(50, height / 2);
    ctx.lineTo(width - 20, height / 2);
    ctx.moveTo(50, 20);
    ctx.lineTo(50, height - 20);
    ctx.stroke();

    const scaleX = (width - 80) / (2 * Math.PI);
    const scaleY = 40;
    const translateY = height / 2 + 30;

    // Señal Original f(t) (Discontinua roja)
    ctx.strokeStyle = '#ef4444';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= width - 80; px++) {
        let t = px / scaleX;
        let yOriginal = (t >= 0 && t < Math.PI) ? Math.sin(t) : (t - Math.PI);
        let py = translateY - (yOriginal * scaleY);
        if (px === 0) ctx.moveTo(50 + px, py);
        else ctx.lineTo(50 + px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Aproximación por Fourier (Línea cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px = 0; px <= width - 80; px++) {
        let t = px / scaleX;
        let yFourier = (1 / Math.PI) + (Math.PI / 4);
        yFourier += (2 / Math.PI) * Math.cos(t) - 0.5 * Math.sin(t);

        for (let n = 2; n <= N; n++) {
            let an = (n % 2 !== 0) ? (2 / (Math.PI * n * n)) : (-2 / (Math.PI * (n * n - 1)));
            let bn = -1 / n;
            yFourier += an * Math.cos(n * t) + bn * Math.sin(n * t);
        }

        let py = translateY - (yFourier * scaleY);
        if (px === 0) ctx.moveTo(50 + px, py);
        else ctx.lineTo(50 + px, py);
    }
    ctx.stroke();
}