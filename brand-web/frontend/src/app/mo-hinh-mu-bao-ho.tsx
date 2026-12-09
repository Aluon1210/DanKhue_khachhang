"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";

function taoMuBaoHo(scene: THREE.Scene) {
  const mauVo = new THREE.MeshStandardMaterial({
    color: 0xf47a2a,
    roughness: 0.34,
    metalness: 0.04,
  });
  const mauVien = new THREE.MeshStandardMaterial({
    color: 0xffc47d,
    roughness: 0.48,
  });
  const mauDai = new THREE.MeshStandardMaterial({
    color: 0x17475c,
    roughness: 0.56,
  });

  const sanKhau = new THREE.Group();
  const mu = new THREE.Group();
  sanKhau.add(mu);
  scene.add(sanKhau);

  const voMu = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    mauVo,
  );
  voMu.scale.set(1.08, 0.95, 1);
  voMu.position.y = 0.08;
  mu.add(voMu);

  const luoiMu = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 0.1, 64),
    mauVo,
  );
  luoiMu.scale.set(1.35, 1, 1.08);
  luoiMu.position.y = 0.045;
  mu.add(luoiMu);

  const nepVien = new THREE.Mesh(
    new THREE.TorusGeometry(0.81, 0.035, 12, 72),
    mauVien,
  );
  nepVien.rotation.x = Math.PI / 2;
  nepVien.scale.z = 1.08;
  nepVien.position.y = 0.09;
  mu.add(nepVien);

  for (const kinhDo of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    const diem = Array.from({ length: 17 }, (_, index) => {
      const goc = (index / 16) * (Math.PI / 2);
      return new THREE.Vector3(
        0.82 * Math.sin(goc) * Math.cos(kinhDo),
        0.08 + 0.82 * Math.cos(goc),
        0.82 * Math.sin(goc) * Math.sin(kinhDo),
      );
    });
    const duongRib = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem), 32, 0.012, 6, false),
      mauVien,
    );
    mu.add(duongRib);
  }

  for (const ben of [-1, 1]) {
    const khop = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 20, 16),
      mauDai,
    );
    khop.position.set(ben * 0.92, 0.07, 0);
    khop.scale.set(0.72, 1, 1);
    mu.add(khop);
  }

  const vongChuyenDong = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.009, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0xb7e2e4, transparent: true, opacity: 0.72 }),
  );
  vongChuyenDong.rotation.x = 0.16;
  vongChuyenDong.rotation.y = -0.28;
  vongChuyenDong.scale.set(1, 0.76, 1);
  sanKhau.add(vongChuyenDong);

  const bong = new THREE.Mesh(
    new THREE.CircleGeometry(0.74, 48),
    new THREE.MeshBasicMaterial({ color: 0x082f49, transparent: true, opacity: 0.2 }),
  );
  bong.rotation.x = -Math.PI / 2;
  bong.scale.set(1.65, 0.58, 1);
  bong.position.y = -0.88;
  sanKhau.add(bong);

  sanKhau.position.y = 0.08;
  sanKhau.rotation.x = -0.08;
  return sanKhau;
}

export default function MoHinhMuBaoHo() {
  const khungRef = useRef<HTMLDivElement>(null);
  const loiWebGLRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const khung = khungRef.current;
    if (!khung) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.error("Không thể khởi tạo mô hình Three.js cho mũ bảo hộ.", error);
      if (loiWebGLRef.current) loiWebGLRef.current.hidden = false;
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.1, 5.2);

    scene.add(new THREE.HemisphereLight(0xe4f6ff, 0x56331e, 2.1));

    const denChinh = new THREE.DirectionalLight(0xffe6c8, 3.1);
    denChinh.position.set(-3, 4, 5);
    scene.add(denChinh);

    const denVien = new THREE.DirectionalLight(0x9bd5e0, 2.2);
    denVien.position.set(3, 1, -3);
    scene.add(denVien);

    const sanKhau = taoMuBaoHo(scene);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    khung.appendChild(renderer.domElement);

    const capNhatKichThuoc = () => {
      const { width, height } = khung.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const boDemThoiGian = new THREE.Timer();
    boDemThoiGian.connect(document);
    const chuyenDongGiam = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dangHien = false;

    const veKhungHinh = () => {
      boDemThoiGian.update();
      const thoiGian = boDemThoiGian.getElapsed();
      const doLech = boDemThoiGian.getDelta();
      sanKhau.rotation.y += doLech * 0.38;
      sanKhau.position.y = 0.08 + Math.sin(thoiGian * 1.15) * 0.045;
      renderer.render(scene, camera);
    };

    const capNhatChuyenDong = () => {
      renderer.setAnimationLoop(null);
      if (chuyenDongGiam.matches || !dangHien || document.hidden) {
        renderer.render(scene, camera);
      } else {
        boDemThoiGian.reset();
        renderer.setAnimationLoop(veKhungHinh);
      }
    };

    const boTheoDoiKichThuoc = new ResizeObserver(capNhatKichThuoc);
    const boTheoDoiHienThi = new IntersectionObserver(([entry]) => {
      dangHien = entry.isIntersecting;
      capNhatChuyenDong();
    });
    boTheoDoiKichThuoc.observe(khung);
    boTheoDoiHienThi.observe(khung);
    chuyenDongGiam.addEventListener("change", capNhatChuyenDong);
    document.addEventListener("visibilitychange", capNhatChuyenDong);
    capNhatKichThuoc();
    capNhatChuyenDong();

    return () => {
      chuyenDongGiam.removeEventListener("change", capNhatChuyenDong);
      document.removeEventListener("visibilitychange", capNhatChuyenDong);
      boTheoDoiKichThuoc.disconnect();
      boTheoDoiHienThi.disconnect();
      renderer.setAnimationLoop(null);
      boDemThoiGian.disconnect();
      scene.traverse((doiTuong) => {
        if (!(doiTuong instanceof THREE.Mesh)) return;
        doiTuong.geometry.dispose();
        const chatLieu = doiTuong.material;
        if (Array.isArray(chatLieu)) {
          chatLieu.forEach((muc) => muc.dispose());
        } else {
          chatLieu.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="hero-product"
      role="img"
      aria-label="Mô hình 3D mũ bảo hộ màu cam"
    >
      <div className="hero-product-canvas" ref={khungRef} />
      <p className="hero-product-error" ref={loiWebGLRef} role="status" hidden>
        Trình duyệt này chưa hỗ trợ hiển thị mô hình 3D.
      </p>
      <span className="hero-product-label">MŨ BẢO HỘ · MÔ HÌNH 3D</span>
    </div>
  );
}
