const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');

let W, H;
let particles = [];
let time = 0;

// Aurora orbs — large slow-moving blobs that shift hue
const orbs = [
    { x: 0.2, y: 0.8, r: 0.55, hueOffset: 0 },
    { x: 0.8, y: 0.2, r: 0.50, hueOffset: 120 },
    { x: 0.5, y: 0.5, r: 0.40, hueOffset: 240 },
    { x: 0.1, y: 0.3, r: 0.35, hueOffset: 60 },
];

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => { resize(); initParticles(); });
resize();

// ── Particle ──────────────────────────────────────────────────────────────────
class Particle {
    constructor(randomY = true) {
        this.init(randomY);
    }

    init(randomY = false) {
        this.x  = Math.random() * W;
        this.y  = randomY ? Math.random() * H : H + Math.random() * 20;
        this.size = Math.random() * 2.2 + 0.4;
        this.speedY = -(Math.random() * 0.6 + 0.15);
        this.speedX = (Math.random() - 0.5) * 0.3;
        // Each particle gets its own hue that slowly drifts
        this.hue      = Math.random() * 360;
        this.hueSpeed = (Math.random() - 0.5) * 0.8;
        this.alpha    = Math.random() * 0.3 + 0.1;
        // Twinkle
        this.twinkleSpeed = Math.random() * 0.04 + 0.01;
        this.twinklePhase = Math.random() * Math.PI * 2;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.hue = (this.hue + this.hueSpeed + 360) % 360;
        this.twinklePhase += this.twinkleSpeed;

        if (this.y < -10 || this.x < -10 || this.x > W + 10) {
            this.init(false);
        }
    }

    draw() {
        const twinkle = 0.5 + 0.5 * Math.sin(this.twinklePhase);
        const alpha   = this.alpha * twinkle;
        const sat     = 70 + 30 * twinkle;
        const light   = 60 + 20 * twinkle;

        // Soft glow
        const grd = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.size * 3
        );
        grd.addColorStop(0,   `hsla(${this.hue}, ${sat}%, ${light}%, ${alpha})`);
        grd.addColorStop(0.4, `hsla(${this.hue}, ${sat}%, ${light}%, ${alpha * 0.4})`);
        grd.addColorStop(1,   `hsla(${this.hue}, ${sat}%, ${light}%, 0)`);

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Bright core
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 100%, 90%, ${alpha})`;
        ctx.fill();
    }
}

function initParticles() {
    const count = Math.floor((W * H) / 12000);
    particles = Array.from({ length: Math.min(count, 120) }, () => new Particle(true));
}

// ── Aurora background ─────────────────────────────────────────────────────────
function drawAurora() {
    // Dark base
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    // Animated orbs
    orbs.forEach((orb, i) => {
        // Slowly drift position
        const px = orb.x + 0.12 * Math.sin(time * 0.0004 + i * 1.3);
        const py = orb.y + 0.10 * Math.cos(time * 0.0003 + i * 0.9);
        const hue = (time * 0.03 + orb.hueOffset) % 360;

        const grd = ctx.createRadialGradient(
            px * W, py * H, 0,
            px * W, py * H, orb.r * Math.max(W, H)
        );
        grd.addColorStop(0,   `hsla(${hue}, 80%, 50%, 0.08)`);
        grd.addColorStop(0.4, `hsla(${(hue + 40) % 360}, 70%, 45%, 0.04)`);
        grd.addColorStop(1,   `hsla(${(hue + 80) % 360}, 60%, 40%, 0)`);

        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
    });
}

// ── Main loop ─────────────────────────────────────────────────────────────────
function animate() {
    time++;

    drawAurora();

    // Draw particles on top
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

initParticles();
animate();
