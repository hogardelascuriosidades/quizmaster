// QuizMaster — light confetti burst made of DOM pieces (no libraries).

const COLORS = ['#a78bfa', '#8b5cf6', '#e6c27a', '#f6e3b0', '#22c55e', '#f472b6', '#60a5fa'];

export function confetti(count = 70) {
  if (document.documentElement.classList.contains('reduce-motion')) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const dur = 1.8 + Math.random() * 1.6;
    p.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % COLORS.length]};animation-duration:${dur}s;animation-delay:${Math.random() * 0.4}s;--dx:${(Math.random() - 0.5) * 160}px;--r:${(Math.random() - 0.5) * 1080}deg;opacity:${0.75 + Math.random() * 0.25};${Math.random() > 0.5 ? 'width:6px;height:6px;border-radius:50%;' : ''}`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4200);
}
