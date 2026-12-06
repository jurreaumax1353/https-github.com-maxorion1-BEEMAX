import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ProofWorld } from "../../../../../max-core/world/proof";

export default function WorldScene({ world }: { world: ProofWorld }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
    catch { setUnavailable(true); return; }
    setUnavailable(false);
    const width = Math.max(host.clientWidth, 240), height = 260;
    renderer.setSize(width, height); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(world.hour % 24 >= 6 && world.hour % 24 < 18 ? 0xdfead6 : 0x202a3c);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x586550, 2));
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(8, 11, 13); camera.lookAt(0, 0, 0);
    const material = (color: number) => new THREE.MeshStandardMaterial({ color });
    const add = (geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material(color)); mesh.position.set(x, y, z); scene.add(mesh);
    };
    add(new THREE.BoxGeometry(7, .12, 7), 0xa1bc88, 0, -.06, 0);
    add(new THREE.BoxGeometry(.8, 1.2, .8), 0x778776, 0, .6, 0);
    add(new THREE.CapsuleGeometry(.25, .6, 4, 8), 0x2e69b1, world.player.position.x - 3, .55, world.player.position.y - 3);
    add(new THREE.CapsuleGeometry(.25, .6, 4, 8), 0xe9a355, world.resident.position.x - 3, .55, world.resident.position.y - 3);
    renderer.render(scene, camera);
    return () => {
      scene.traverse((item) => { if (item instanceof THREE.Mesh) { item.geometry.dispose(); const m = item.material; if (Array.isArray(m)) m.forEach((v) => v.dispose()); else m.dispose(); } });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [world]);
  return <div><div ref={hostRef} aria-label="3D view of the fictional world" />{unavailable && <p role="status">3D is unavailable in this browser. The map remains available.</p>}</div>;
}
