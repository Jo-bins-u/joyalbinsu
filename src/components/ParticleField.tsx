import { useEffect, useRef } from 'react';

const PALETTE_HUES = [190, 258, 330]; // cyan, violet, pink

class NetworkParticle {
  x: number; y: number; vx: number; vy: number; baseSpeed: number; radius: number; hue: number;
  constructor(width: number, height: number) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = (Math.random() - 0.5) * 0.5;
    this.baseSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy) || 0.3;
    this.radius = Math.random() * 2 + 1.6;
    this.hue = PALETTE_HUES[Math.floor(Math.random() * PALETTE_HUES.length)];
  }
  update(width: number, height: number, mouse: { x: number | null; y: number | null; radius: number }) {
    if (mouse.x != null && mouse.y != null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < mouse.radius) {
        const fx = dx / distance;
        const fy = dy / distance;
        const force = (mouse.radius - distance) / mouse.radius;
        this.x -= fx * force * 1.4;
        this.y -= fy * force * 1.4;
      }
    }
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.96;
    this.vy *= 0.96;
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed < this.baseSpeed && speed > 0.01) {
      this.vx = (this.vx / speed) * this.baseSpeed;
      this.vy = (this.vy / speed) * this.baseSpeed;
    }
    if (this.x < -50) this.x = width + 50;
    if (this.x > width + 50) this.x = -50;
    if (this.y < -50) this.y = height + 50;
    if (this.y > height + 50) this.y = -50;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${this.hue}, 95%, 72%)`;
    ctx.shadowColor = `hsl(${this.hue}, 95%, 65%)`;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

interface Comet {
  x: number; y: number; vx: number; vy: number; radius: number; hue: number;
}

function spawnComet(width: number, height: number): Comet {
  // Enter from a random point along the top or left edge, travel down-right
  // at a brisk, clearly-visible speed — classic shooting-star diagonal.
  const fromTop = Math.random() > 0.4;
  const x = fromTop ? Math.random() * width : -20;
  const y = fromTop ? -20 : Math.random() * height * 0.6;
  const angle = (Math.PI / 180) * (48 + Math.random() * 22); // ~48-70deg
  const speed = 4.5 + Math.random() * 4;
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: Math.random() * 1.3 + 1.6,
    hue: PALETTE_HUES[Math.floor(Math.random() * PALETTE_HUES.length)],
  };
}

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: NetworkParticle[] = [];
    let comets: Comet[] = [];
    let mobile = false;
    let raf = 0;
    const mouse = { x: null as number | null, y: null as number | null, radius: 220 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function blast(x: number, y: number) {
      const blastRadius = 260;
      const blastForce = 12;
      particles.forEach((p) => {
        const dx = p.x - x;
        const dy = p.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < blastRadius && distance > 0) {
          const fx = dx / distance;
          const fy = dy / distance;
          const force = (blastRadius - distance) / blastRadius;
          p.vx += fx * force * blastForce;
          p.vy += fy * force * blastForce;
        }
      });
    }

    function densityForArea() {
      return Math.min(180, Math.max(70, Math.floor((width * height) / 14000)));
    }

    function initParticles() {
      particles = [];
      const count = densityForArea();
      for (let i = 0; i < count; i++) particles.push(new NetworkParticle(width, height));
    }

    function initComets() {
      comets = [];
      const count = Math.min(16, Math.max(8, Math.floor((width * height) / 24000)));
      for (let i = 0; i < count; i++) {
        const c = spawnComet(width, height);
        // Stagger initial positions across the whole page height so they
        // don't all appear clustered near the top on first load.
        c.y = Math.random() * height;
        comets.push(c);
      }
    }

    function resize() {
      width = window.innerWidth;
      height = document.documentElement.scrollHeight;
      mobile = window.innerWidth <= 768;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mobile) initComets(); else initParticles();
    }

    function animateNetwork() {
      ctx!.clearRect(0, 0, width, height);
      particles.forEach((p) => { p.update(width, height, mouse); p.draw(ctx!); });

      for (let i = 0; i < particles.length; i++) {
        if (mouse.x != null && mouse.y != null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            ctx!.beginPath();
            ctx!.moveTo(particles[i].x, particles[i].y);
            ctx!.lineTo(mouse.x, mouse.y);
            ctx!.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / mouse.radius) * 0.75})`;
            ctx!.lineWidth = 1.6;
            ctx!.stroke();
          }
        }
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx!.beginPath();
            ctx!.moveTo(particles[i].x, particles[i].y);
            ctx!.lineTo(particles[j].x, particles[j].y);
            ctx!.strokeStyle = `rgba(167, 139, 250, ${(1 - dist / 150) * 0.35})`;
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
        }
      }
    }

    function animateComets() {
      // Fade previous frame toward transparent (not toward an opaque fill,
      // so the page behind stays visible) — this is what leaves the tail.
      ctx!.globalCompositeOperation = 'destination-out';
      ctx!.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx!.fillRect(0, 0, width, height);
      ctx!.globalCompositeOperation = 'source-over';

      comets.forEach((c, i) => {
        c.x += c.vx;
        c.y += c.vy;
        if (c.x > width + 40 || c.y > height + 40) {
          comets[i] = spawnComet(width, height);
          return;
        }
        // Bright head.
        ctx!.beginPath();
        ctx!.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `hsl(${c.hue}, 95%, 78%)`;
        ctx!.shadowColor = `hsl(${c.hue}, 95%, 68%)`;
        ctx!.shadowBlur = 14;
        ctx!.fill();
        ctx!.shadowBlur = 0;
        // Short streak behind the head, along its direction of travel.
        const len = 22;
        const mag = Math.sqrt(c.vx * c.vx + c.vy * c.vy) || 1;
        const tx = c.x - (c.vx / mag) * len;
        const ty = c.y - (c.vy / mag) * len;
        const grad = ctx!.createLinearGradient(c.x, c.y, tx, ty);
        grad.addColorStop(0, `hsla(${c.hue}, 95%, 75%, 0.8)`);
        grad.addColorStop(1, `hsla(${c.hue}, 95%, 75%, 0)`);
        ctx!.beginPath();
        ctx!.moveTo(c.x, c.y);
        ctx!.lineTo(tx, ty);
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = c.radius * 1.3;
        ctx!.lineCap = 'round';
        ctx!.stroke();
      });
    }

    function animate() {
      if (mobile) animateComets(); else animateNetwork();
      raf = requestAnimationFrame(animate);
    }

    function onMouseMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY + window.scrollY;
    }
    function onMouseLeave() { mouse.x = null; mouse.y = null; }
    function onMouseDown(e: MouseEvent) {
      if (!mobile) blast(e.clientX, e.clientY + window.scrollY);
    }
    function onTouchStart(e: TouchEvent) {
      const t = e.touches[0];
      if (!mobile) blast(t.clientX, t.clientY + window.scrollY);
    }

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('resize', resize);

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(document.body);

    const timeout = window.setTimeout(() => { resize(); animate(); }, 100);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, []);

  return <canvas className="particle-bg" ref={canvasRef} />;
}
