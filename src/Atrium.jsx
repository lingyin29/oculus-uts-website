import React, { useRef, useEffect } from "react";
// Compute once per document. The source photograph never appears on screen.
let drawing;
function render() {
  return (drawing ??= new Promise((resolve) => {
    const photo = new Image();
    photo.onload = () => {
      const canvas = document.createElement("canvas");
      const w = (canvas.width = photo.naturalWidth),
        h = (canvas.height = photo.naturalHeight);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(photo, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h),
        p = pixels.data;
      const l = Float32Array.from(
        { length: w * h },
        (_, i) => 0.3 * p[4 * i] + 0.55 * p[4 * i + 1] + 0.15 * p[4 * i + 2],
      );
      // Sobel contours over stepped ink washes with a fine diagonal hatch.
      const ink = [
        [0, 34, 123],
        [10, 46, 138],
        [29, 78, 176],
        [54, 110, 210],
        [105, 155, 232],
        [161, 197, 250],
        [215, 233, 255],
        [255, 255, 255],
      ];
      for (let i = 0; i < l.length; i++) {
        const x = i % w,
          y = Math.floor(i / w);
        const gx =
          l[i - w + 1] +
          2 * l[i + 1] +
          l[i + w + 1] -
          l[i - w - 1] -
          2 * l[i - 1] -
          l[i + w - 1];
        const gy =
          l[i + w - 1] +
          2 * l[i + w] +
          l[i + w + 1] -
          l[i - w - 1] -
          2 * l[i - w] -
          l[i - w + 1];
        const edge = Math.abs(gx) + Math.abs(gy);
        let tone = Math.round(Math.max(0, Math.min(7, (l[i] - 37) / 26)));
        if (tone > 1 && tone < 6 && (x + y) % 6 === 0) tone--;
        if (edge > 178) tone = l[i] < 100 && edge > 480 ? 6 : 0;
        else if (edge > 60) tone = Math.max(0, tone - 2);
        p.set(ink[tone], 4 * i);
      }
      ctx.putImageData(pixels, 0, 0);
      resolve(canvas);
    };
    photo.src = "./images/uts-oculus-hero.jpg";
  }));
}
export function Atrium() {
  const ref = useRef();
  useEffect(() => {
    render().then((image) => {
      const c = ref.current;
      if (c) {
        c.width = image.width;
        c.height = image.height;
        c.getContext("2d").drawImage(image, 0, 0);
      }
    });
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="atrium" />;
}
