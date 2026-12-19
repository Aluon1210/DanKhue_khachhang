"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function KienHangGioHang({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = frame.current;
    if (!host || !host.clientWidth) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    void import("three").then(THREE => {
      if (cancelled || !host.clientWidth) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
      if (!context) return;

      const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-2.8, 2.8, 1.7, -1.7, .1, 30);
      camera.position.set(5, 3.6, 6.5);
      camera.lookAt(0, .12, 0);
      const container = new THREE.Group();
      container.rotation.y = -.17;
      scene.add(container, new THREE.HemisphereLight(0xffffff, 0x7474c4, 2.2));
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
      keyLight.position.set(-4, 6, 5);
      scene.add(keyLight);

      const unit = new THREE.BoxGeometry();
      const shell = new THREE.MeshStandardMaterial({ color: 0xdedef8, roughness: .78 });
      const tape = new THREE.MeshStandardMaterial({ color: 0x5656d6, roughness: .72 });
      const label = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 });
      const ink = new THREE.MeshStandardMaterial({ color: 0x030382, roughness: .9 });

      function block(material: typeof shell, width: number, height: number, depth: number, x: number, y: number, z: number) {
        const mesh = new THREE.Mesh(unit, material);
        mesh.scale.set(width, height, depth);
        mesh.position.set(x, y, z);
        container.add(mesh);
      }

      block(shell, 2.55, 1.52, 1.62, 0, 0, 0);
      block(tape, .36, .025, 1.64, -.47, .767, 0);
      block(tape, .36, .28, .02, -.47, .63, .814);
      block(label, .83, .45, .016, .48, -.18, .815);
      for (const [index, width] of [.025, .04, .018, .05, .025, .018, .04, .024].entries()) {
        block(ink, width, .21, .008, .2 + index * .078, -.16, .829);
      }

      const hide = () => { canvas.hidden = true; };
      dispose = () => {
        canvas.removeEventListener("webglcontextlost", hide);
        canvas.remove();
        unit.dispose();
        for (const material of [shell, tape, label, ink]) material.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      };
      canvas.addEventListener("webglcontextlost", hide);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(264, 160);
      renderer.render(scene, camera);
      host.append(canvas);
    }).catch(() => dispose?.());

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return <div className="cart-crate" ref={frame} aria-hidden="true">{children}</div>;
}
