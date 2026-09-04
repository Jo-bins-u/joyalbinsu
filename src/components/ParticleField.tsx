import { useEffect, useRef } from 'react';

class Particle {
  x: number; y: number; vx: number; vy: number; baseSpeed: number; radius: number;
  constructor(width: number, height: number) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
    this.baseSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy) || 0.5;
    this.radius = Math.random() * 2 + 1.5;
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
        this.x -= fx * force * 1.5;
        this.y -= fy * force * 1.5;
      }
    }
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.95;
    this.vy *= 0.95;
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
    ctx.fillStyle = '#22d3ee';
    ctx.fill();
  }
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
    let particles: Particle[] = [];
    let raf = 0;
    const mouse = { x: null as number | null, y: null as number | null, radius: 250 };

    function blast(x: number, y: number) {
      const blastRadius = 250;
      const blastForce = 15;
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

    function initParticles() {
      particles = [];
      for (let i = 0; i < 75; i++) particles.push(new Particle(width, height));
    }

    function resize() {
      const rect = canvas!.parentElement?.getBoundingClientRect();
      width = canvas!.width = rect?.width ?? 400;
      height = canvas!.height = rect?.height || width;
      initParticles();
    }

    function animate() {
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
            ctx!.strokeStyle = `rgba(34, 211, 238, ${1 - dist / mouse.radius})`;
            ctx!.lineWidth = 2.5;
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
            ctx!.strokeStyle = `rgba(34, 211, 238, ${1 - dist / 150})`;
            ctx!.lineWidth = 1.2;
            ctx!.stroke();
          }
        }
      }
      raf = requestAnimationFrame(animate);
    }

    function onMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
    function onMouseLeave() { mouse.x = null; mouse.y = null; }
    function onMouseDown(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      blast(e.clientX - rect.left, e.clientY - rect.top);
    }
    function onTouchStart(e: TouchEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - rect.left;
      mouse.y = e.touches[0].clientY - rect.top;
      blast(mouse.x, mouse.y);
    }
    function onTouchMove(e: TouchEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - rect.left;
      mouse.y = e.touches[0].clientY - rect.top;
    }
    function onTouchEnd() { mouse.x = null; mouse.y = null; }

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('touchstart', onTouchStart);
    canvas.addEventListener('touchmove', onTouchMove);
    canvas.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', resize);

    const timeout = window.setTimeout(() => { resize(); animate(); }, 100);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  return <canvas id="hero-canvas" ref={canvasRef} width={400} height={400} />;
}
