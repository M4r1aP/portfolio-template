/* Interactive 3D wireframe backdrop for the content area — inspired by
   Naresh-Khatri/3d-portfolio (three.js scenes), drawn in the site palette
   (7741CF / 00A8E0 / 14BAC4 / 9DB2EB over 003459). The canvas stays hidden
   unless the scene actually starts, so a blocked CDN or missing WebGL
   leaves the page untouched. */
import * as THREE from "three";

const canvas = document.getElementById("hero-3d");

const motionOk =
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !document.documentElement.hasAttribute("data-perf-mode") &&
  !document.documentElement.hasAttribute("data-marie-kondo");

if (canvas && motionOk) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 10;

    const palette = [0x7741cf, 0x00a8e0, 0x14bac4, 0x9db2eb];
    const group = new THREE.Group();
    const defs = [
      [new THREE.IcosahedronGeometry(1.7, 0), 0, 1.1, -0.5],
      [new THREE.TorusKnotGeometry(0.85, 0.26, 90, 12), 2.6, -0.9, -1.4],
      [new THREE.OctahedronGeometry(1.05, 0), -2.7, -1.0, -1.0],
      [new THREE.TorusGeometry(2.4, 0.05, 8, 64), 0.4, 2.2, -2.2]
    ];
    defs.forEach(([geometry, x, y, z], i) => {
      const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color: palette[i % palette.length],
          wireframe: true,
          transparent: true,
          opacity: 0.45
        })
      );
      mesh.position.set(x, y, z);
      mesh.userData.spin = 0.12 + i * 0.06;
      group.add(mesh);
    });
    scene.add(group);

    let targetX = 0;
    let targetY = 0;
    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function resize() {
      const parent = canvas.parentElement;
      const w = canvas.clientWidth || (parent && parent.clientWidth) || 0;
      const h = canvas.clientHeight || (parent && parent.clientHeight) || 0;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement);
    window.addEventListener("resize", resize);

    canvas.hidden = false;
    resize();

    let raf = 0;
    function tick() {
      group.rotation.y += 0.0016;
      group.rotation.x += 0.0008;
      group.children.forEach((m) => {
        m.rotation.x += m.userData.spin * 0.01;
        m.rotation.y += m.userData.spin * 0.014;
      });
      group.position.x += (targetX * 0.7 - group.position.x) * 0.04;
      group.position.y += (-targetY * 0.45 - group.position.y) * 0.04;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(tick);
    });
    raf = requestAnimationFrame(tick);
  } catch (_) {
    canvas.hidden = true;
  }
}
