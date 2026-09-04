import { useEffect, useState } from 'react';

export default function Footer() {
  const [time, setTime] = useState('');

  useEffect(() => {
    function update() {
      setTime(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST'
      );
    }
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer>
      <span className="footer-text">
        © {new Date().getFullYear()} <span className="footer-accent">Joyal Binsu</span> — Built with intention.
      </span>
      <span className="footer-text">{time}</span>
    </footer>
  );
}
