import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { demoPlayers, demoState, type PassOption } from "./demo-play";

type SceneControls = { update: (progress: number, option: PassOption) => void };
export default function ReplayScene({ progress, option }: { progress: number; option: PassOption }) {
  const container = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<SceneControls | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
    catch { setUnavailable(true); return; }
    setUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xeaf0f7);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa0adbf, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, 18, 9); scene.add(sun);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(-4, 24, 24);
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enablePan = false; orbit.minDistance = 16; orbit.maxDistance = 50; orbit.maxPolarAngle = Math.PI / 2.08;
    orbit.target.set(0, 0, 0); orbit.update();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 15), new THREE.MeshStandardMaterial({ color: 0xd8ad76, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xfaf6ec });
    const line = (points: Array<[number,number]>) => {
      const geometry = new THREE.BufferGeometry().setFromPoints(points.map(([x,z]) => new THREE.Vector3(x, 0.025, z)));
      scene.add(new THREE.Line(geometry, lineMaterial));
    };
    line([[-14,-7.5],[14,-7.5],[14,7.5],[-14,7.5],[-14,-7.5]]);
    line([[0,-7.5],[0,7.5]]);
    line([[-14,-2.45],[-8.2,-2.45],[-8.2,2.45],[-14,2.45]]);
    line([[14,-2.45],[8.2,-2.45],[8.2,2.45],[14,2.45]]);
    const arc = (cx: number, radius: number) => Array.from({ length: 65 }, (_, i) => { const a = i * Math.PI * 2 / 64; return [cx + Math.cos(a) * radius, Math.sin(a) * radius] as [number,number]; });
    line(arc(0, 1.8));
    for (const side of [-1,1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24,0.03,8,24), new THREE.MeshStandardMaterial({ color: 0xf26f44 }));
      rim.rotation.x = Math.PI / 2; rim.position.set(side * 12.5, 3.05, 0); scene.add(rim);
      const backboard = new THREE.Mesh(new THREE.BoxGeometry(0.06,1.05,1.8), new THREE.MeshStandardMaterial({ color: 0xd9eff6, transparent: true, opacity: 0.7 }));
      backboard.position.set(side * 13.15, 3.35, 0); scene.add(backboard);
    }
    const players = new Map<string, THREE.Group>();
    for (const player of demoPlayers) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27,0.7,4,8), new THREE.MeshStandardMaterial({ color: player.team === "offense" ? 0x2372db : 0xe05e57 }));
      body.position.y = 0.95; group.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22,12,10), new THREE.MeshStandardMaterial({ color: 0xe6b593 }));
      head.position.y = 1.75; group.add(head);
      const base = new THREE.Mesh(new THREE.CircleGeometry(0.48,24), new THREE.MeshBasicMaterial({ color: player.team === "offense" ? 0x2372db : 0xe05e57, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
      base.rotation.x = -Math.PI / 2; base.position.y = 0.035; group.add(base);
      scene.add(group); players.set(player.id, group);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14,16,12), new THREE.MeshStandardMaterial({ color: 0xee8d26 })); scene.add(ball);
    const sector = new THREE.Shape().moveTo(0,0);
    for (let i=0; i<=24; i++) { const a = -Math.PI / 4 + i * Math.PI / 48; sector.lineTo(Math.cos(a)*7, Math.sin(a)*7); }
    sector.lineTo(0,0);
    const cone = new THREE.Mesh(new THREE.ShapeGeometry(sector), new THREE.MeshBasicMaterial({ color: 0x55bdf0, transparent: true, opacity: 0.27, side: THREE.DoubleSide, depthWrite: false }));
    cone.rotation.x = -Math.PI / 2; scene.add(cone);
    const pathGeometry = new THREE.BufferGeometry();
    const path = new THREE.Line(pathGeometry, new THREE.LineDashedMaterial({ color: 0x146bff, dashSize: 0.5, gapSize: 0.3 })); scene.add(path);
    const render = () => renderer.render(scene, camera);
    const resize = () => { const width = host.clientWidth, height = host.clientHeight; if (!width || !height) return; camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); render(); };
    orbit.addEventListener("change", render);
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    controlsRef.current = { update: (progress, option) => {
      const state = demoState(progress, option);
      for (const p of state.players) players.get(p.id)!.position.set(p.position.x, 0, p.position.z);
      ball.position.set(state.ball.x, state.ballHeight, state.ball.z);
      cone.position.set(state.handler.x, 0.04, state.handler.z);
      pathGeometry.setFromPoints([new THREE.Vector3(state.handler.x,0.08,state.handler.z), new THREE.Vector3(state.target.x,0.08,state.target.z)]);
      path.computeLineDistances(); render();
    } };
    controlsRef.current.update(progress, option);
    return () => {
      controlsRef.current = null;
      observer.disconnect(); orbit.removeEventListener("change", render); orbit.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose(); renderer.domElement.remove();
    };
    // Scene resources live for the component lifetime; playback uses the update method.
  }, []);
  useEffect(() => { controlsRef.current?.update(progress, option); }, [progress, option]);
  const fallback = demoState(progress, option);
  const x = (n: number) => 140 + n * 10;
  const z = (n: number) => 75 + n * 10;
  return <div className="replay-scene" ref={container} role="img" aria-label="Synthetic basketball court with players, ball, a hypothetical vision cone and selected passing lane">{unavailable && <>
    <svg className="replay-fallback" viewBox="0 0 280 150" aria-hidden="true">
      <rect width="280" height="150" fill="#d8ad76" />
      <g fill="none" stroke="#faf6ec" strokeWidth="1"><rect x="1" y="1" width="278" height="148" /><path d="M140 0v150 M0 50h58v50H0 M280 50h-58v50h58" /><circle cx="140" cy="75" r="18" /></g>
      <path d={`M${x(fallback.handler.x)} ${z(fallback.handler.z)} l50 -50 v100 Z`} fill="#55bdf0" opacity=".3" />
      <line x1={x(fallback.handler.x)} y1={z(fallback.handler.z)} x2={x(fallback.target.x)} y2={z(fallback.target.z)} stroke="#146bff" strokeWidth="1.5" strokeDasharray="4 3" />
      {fallback.players.map(p => <circle key={p.id} cx={x(p.position.x)} cy={z(p.position.z)} r="4.5" fill={p.team === "offense" ? "#2372db" : "#e05e57"} stroke="#fff" strokeWidth="1" />)}
      <circle cx={x(fallback.ball.x)} cy={z(fallback.ball.z)} r="2.8" fill="#ee8d26" stroke="#fff" strokeWidth=".7" />
    </svg>
    <span className="replay-fallback-label">2D view · 3D graphics unavailable</span>
  </>}</div>;
}
