"use client";

import { useEffect, useRef } from "react";

export const TRUY_CAP_CO_CHUYEN_DONG = "(min-width: 901px) and (prefers-reduced-motion: no-preference)";
const vanKimLoai = "/van-thep-truy-cap.webp";

export default function ManQuetTruyCap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coChuyenDong = window.matchMedia(TRUY_CAP_CO_CHUYEN_DONG);
    let dangNap = false;
    let daHuy = false;

    // Kết xuất phản xạ kim loại một lần, rồi di chuyển canvas cùng dải chéo.
    async function ve(canvas: HTMLCanvasElement) {
      const THREE = await import("three");
      if (daHuy || !coChuyenDong.matches) return;
      const context = canvas.getContext("webgl2", { antialias: false, depth: false, preserveDrawingBuffer: true });
      if (!context) return;
      const van = await new THREE.TextureLoader().loadAsync(vanKimLoai);
      if (daHuy || !coChuyenDong.matches) {
        van.dispose();
        return;
      }

      const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false, depth: false });
      renderer.setSize(640, 384, false);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4);
      camera.position.z = 1;
      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          vanThep: { value: van },
          xanhChuDao: { value: new THREE.Color(getComputedStyle(canvas).color) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D vanThep;
          uniform vec3 xanhChuDao;
          varying vec2 vUv;
          void main() {
            float x = vUv.x - .1 * (1.0 - vUv.y);
            float grain = texture(vanThep, vUv).r - .5;
            float sheen = exp(-pow((x - .56) / .29, 2.0));
            float rim = exp(-abs(min(x, .9 - x) - .007) * 150.0);
            vec3 steel = mix(xanhChuDao, vec3(.04,.061,.46), sheen);
            vec3 lightEdge = vec3(.31,.47,.94);
            gl_FragColor = vec4(mix(steel + grain * .018, lightEdge, rim * .76), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      });

      try {
        scene.add(new THREE.Mesh(geometry, material));
        renderer.render(scene, camera);
        canvas.dataset.sanSang = "true";
      } finally {
        material.dispose();
        geometry.dispose();
        van.dispose();
        renderer.dispose();
      }
    }

    function chuanBi() {
      if (!canvas || dangNap || !coChuyenDong.matches) return;
      dangNap = true;
      void ve(canvas).catch(() => {}).finally(() => { dangNap = false; });
    }

    chuanBi();
    coChuyenDong.addEventListener("change", chuanBi);
    return () => {
      daHuy = true;
      coChuyenDong.removeEventListener("change", chuanBi);
    };
  }, []);

  return (
    <div className="truy-cap-vet-sang" aria-hidden="true">
      <canvas className="truy-cap-phan-xa" ref={canvasRef} />
    </div>
  );
}
