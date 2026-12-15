import { useEffect, useRef } from "react";
// Sample a family of ridges from back to front. The filled silhouettes hide
// lines behind each fold without a per-frame 3D renderer.
export function Terrain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    function draw(c: HTMLCanvasElement, g: CanvasRenderingContext2D) {
      const scale = Math.min(devicePixelRatio, 2);
      c.width = c.clientWidth * scale;
      c.height = c.clientHeight * scale;
      g.scale(c.width / 1440, c.height / 850);
      let seed = 407;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = `rgba(255,255,255,${random() ** 3 * 0.65})`;
        g.fillRect(random() * 1440, random() * 800, 1.4, 1.4);
      }
      const bell = (x: number) => Math.exp(-x * x);
      for (let i = 0; i <= 215; i++) {
        const t = i / 215;
        g.beginPath();
        for (let x = -10; x <= 1450; x += 3) {
          const y =
            583 +
            220 * t -
            335 *
              bell((x - 1080 - 480 * t + 90 * Math.sin(6 * t)) / (188 + 95 * t)) *
              bell((t - 0.18) / 0.57) -
            128 * bell((x - 700 - 490 * t) / 240) * bell((t - 0.55) / 0.35) +
            50 * Math.sin(x / 145 + 7 * t) +
            22 * Math.cos(x / 94 - 6 * t) +
            26 * Math.sin(x / 266 - 11 * t);
          g.lineTo(x, y);
        }
        g.lineTo(1450, 900);
        g.lineTo(-10, 900);
        g.closePath();
        g.fillStyle = "#080808";
        g.fill();
        g.strokeStyle =
          "rgba(255,255,255," +
          (0.14 + 0.68 * bell((t - 0.17) / 0.11) + 0.45 * bell((t - 0.63) / 0.13)) +
          ")";
        g.lineWidth = 0.95;
        g.stroke();
      }
    }
    const resize = new ResizeObserver(() => draw(canvas, ctx));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);
  return <canvas className="terrain" ref={ref} />;
}
