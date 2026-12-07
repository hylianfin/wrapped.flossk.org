import { animate, createTimer } from "animejs";
import { useLayoutEffect, useRef } from "react";
import { pixelPatterns, type PixelPattern } from "./pixel-patterns";

const palettes = {
  ink: [[44, 44, 44], [86, 86, 86], [147, 147, 147], [209, 209, 209], [255, 255, 255]],
  paper: [[202, 202, 202], [157, 157, 157], [99, 99, 99], [49, 49, 49], [0, 0, 0]],
  yellow: [[68, 63, 6], [123, 116, 13], [183, 173, 26], [242, 232, 56], [255, 255, 255]],
};

export type PixelPalette = keyof typeof palettes;
const tau = 2 * Math.PI;

function drawPixels(frame: ImageData, phase: number, ramp: number[][], pattern: PixelPattern) {
  const { width, height, data } = frame;
  const field = pixelPatterns[pattern].field(phase * tau);

  for (let column = 0; column < width; column++) {
    const x = (column + .5) / width;
    for (let row = 0; row < height; row++) {
      const y = (row + .5) / height;
      // Leave room for the story copy, especially on small screens.
      const center = Math.max(0, 1 - Math.hypot((x - .44) * 1.4, (y - .51) * 2.75));
      const noise = (((column * 137 + row * 163) ^ (column * row * 23)) & 31) / 31 - .5;
      const strength = Math.max(0, Math.min(1, field(x, y) * (1 - .5 * center) + noise * .08));
      const shade = Math.min(ramp.length - 1, Math.floor(strength * ramp.length));
      const color = ramp[shade];
      const pixel = (row * width + column) * 4;
      data[pixel] = color[0];
      data[pixel + 1] = color[1];
      data[pixel + 2] = color[2];
      data[pixel + 3] = strength < .11 ? 0 : 100 + shade * 37;
    }
  }
}

export default function PixelBackground({ theme, pattern }: { theme: PixelPalette; pattern: PixelPattern }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const outgoing = useRef<HTMLCanvasElement>(null);
  const playhead = useRef(.14);
  const painted = useRef(false);

  useLayoutEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!surface || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const snapshot = outgoing.current;
    const snapshotContext = snapshot?.getContext("2d");
    let fade: ReturnType<typeof animate> | undefined;
    if (painted.current && snapshot && snapshotContext && !reducedMotion.matches && !document.hidden) {
      const remaining = Number(snapshot.style.opacity || "0");
      // Carry the visible blend into the next fade when someone scrolls quickly.
      const blend = remaining > .01 ? document.createElement("canvas") : null;
      if (blend) {
        blend.width = surface.width;
        blend.height = surface.height;
        const blendContext = blend.getContext("2d");
        if (blendContext) {
          blendContext.drawImage(surface, 0, 0);
          blendContext.globalAlpha = remaining;
          blendContext.drawImage(snapshot, 0, 0, blend.width, blend.height);
        }
      }
      snapshot.width = surface.width;
      snapshot.height = surface.height;
      snapshotContext.drawImage(blend ?? surface, 0, 0);
      fade = animate(snapshot, { opacity: [1, 0], duration: 380, ease: "inOutSine" });
    }

    const ramp = palettes[theme];
    const cycle = pixelPatterns[pattern].duration;
    let frame: ImageData | undefined;

    function paint() {
      if (!frame || !context) return;
      drawPixels(frame, playhead.current, ramp, pattern);
      context.putImageData(frame, 0, 0);
      painted.current = true;
    }

    function resize() {
      if (!surface || !context) return;
      const { clientWidth, clientHeight } = surface;
      if (!clientWidth || !clientHeight) return;
      const block = Math.max(6, clientWidth / 156, clientHeight / 136);
      surface.width = Math.ceil(clientWidth / block);
      surface.height = Math.ceil(clientHeight / block);
      frame = context.createImageData(surface.width, surface.height);
      paint();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    resize();

    const start = playhead.current;
    const timer = createTimer({
      autoplay: false,
      duration: cycle,
      loop: true,
      frameRate: 24,
      onUpdate: ({ iterationCurrentTime }) => {
        playhead.current = (start + iterationCurrentTime / cycle) % 1;
        paint();
      },
    });

    function syncMotion() {
      if (reducedMotion.matches || document.hidden) {
        timer.pause();
        fade?.cancel();
        snapshot?.style.removeProperty("opacity");
        fade = undefined;
      } else timer.resume();
    }

    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);

    return () => {
      timer.cancel();
      fade?.cancel();
      observer.disconnect();
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, [theme, pattern]);

  return (
    <>
      <canvas className="pixel-background" ref={canvas} aria-hidden="true" />
      <canvas className="pixel-background pixel-background--outgoing" ref={outgoing} aria-hidden="true" />
    </>
  );
}
