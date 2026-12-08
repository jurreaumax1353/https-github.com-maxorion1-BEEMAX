import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Chess, Square } from "chess.js";

type Props = { game: Chess; selected: Square | null; moves: Square[]; flipped: boolean; onSquare: (square: Square) => void };

const profiles: Record<string, [number, number][]> = {
  p: [[0,0],[.30,0],[.33,.06],[.30,.12],[.23,.17],[.16,.38],[.20,.44],[.14,.48]],
  r: [[0,0],[.34,0],[.36,.06],[.31,.13],[.24,.18],[.22,.54],[.29,.61],[.29,.70]],
  n: [[0,0],[.34,0],[.36,.06],[.31,.13],[.23,.18],[.23,.30],[.21,.48]],
  b: [[0,0],[.34,0],[.36,.06],[.31,.13],[.24,.18],[.15,.55],[.23,.61],[.16,.67],[.11,.82],[0,.91]],
  q: [[0,0],[.35,0],[.37,.06],[.31,.13],[.24,.18],[.15,.63],[.26,.69],[.30,.79],[.24,.84]],
  k: [[0,0],[.36,0],[.38,.06],[.32,.13],[.25,.18],[.16,.66],[.28,.74],[.24,.83],[.15,.86]],
};

const boardStyles = `
/* MAX-CHESS tournament board colors and classic piece styling */
.max-chess .chess-2d button.light { background:#73836b !important; }
.max-chess .chess-2d button.dark { background:#c8c9aa !important; }
.max-chess .chess-2d button span { font-family:"Times New Roman",Georgia,serif; font-weight:700; }
.max-chess .chess-2d button[aria-label*="white"] span { color:#f3ead0; -webkit-text-stroke:1px #252d27; text-shadow:0 2px 2px #0009,0 0 1px #fff; }
.max-chess .chess-2d button[aria-label*="black"] span { color:#263229; -webkit-text-stroke:.5px #111; text-shadow:0 1px 1px #bfcab1; }
.max-chess .chess-scene-controls { display:flex; gap:6px; align-items:center; justify-content:center; margin-top:8px; }
.max-chess .chess-scene-controls button { min-width:32px; height:28px; padding:5px 8px; border:1px solid #ffffff20; border-radius:5px; background:#0d171178; color:#c0ccbd; }
`;

if (typeof document !== "undefined" && !document.getElementById("max-chess-board-styles")) {
  const style = document.createElement("style");
  style.id = "max-chess-board-styles";
  style.textContent = boardStyles;
  document.head.appendChild(style);
}

export default function ChessScene({ game, selected, moves, flipped, onSquare }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callback = useRef(onSquare);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  callback.current = onSquare;
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setUnavailable(true); return; }

    setUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
    cameraRef.current = camera;
    camera.position.set(flipped ? -9 : 9, 12.5, flipped ? -14 : 14);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xfff5de, 0x405040, 2));
    const light = new THREE.DirectionalLight(0xffedc7, 3);
    light.position.set(-4, 12, 7);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.camera.left = -8;
    light.shadow.camera.right = 8;
    light.shadow.camera.top = 8;
    light.shadow.camera.bottom = -8;
    light.shadow.bias = -.0003;
    scene.add(light);

    const material = (color: number, metalness = 0, roughness = .5) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
    const ivory = material(0xf1ead7, .08, .28);
    const ebony = material(0x26352d, .28, .28);
    const lightTile = material(0xd3d0b0, .03, .68);
    const darkTile = material(0x687a67, .05, .72);
    const activeTile = material(0xd6dd97, .1, .5);
    const moveTile = material(0x9caf78, .05, .6);
    const frame = material(0x303e33, .3, .35);
    const trim = material(0xb6a977, .55, .38);

    const geometries: THREE.BufferGeometry[] = [];
    const materials = [ivory, ebony, lightTile, darkTile, activeTile, moveTile, frame, trim];
    const mesh = (geometry: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x: number, y: number, z: number) => {
      geometries.push(geometry);
      const object = new THREE.Mesh(geometry, mat);
      object.position.set(x, y, z);
      object.castShadow = true;
      object.receiveShadow = true;
      parent.add(object);
      return object;
    };

    mesh(new THREE.BoxGeometry(8.65,.25,8.65), trim, scene, 0, -.23, 0);
    mesh(new THREE.BoxGeometry(8.8,.25,8.8), frame, scene, 0, -.39, 0);

    for (let rank = 8; rank >= 1; rank--) {
      for (let file = 0; file < 8; file++) {
        const square = `${"abcdefgh"[file]}${rank}` as Square;
        const tile = mesh(
          new THREE.BoxGeometry(.996,.1,.996),
          square === selected ? activeTile : moves.includes(square) ? moveTile : (file + rank) % 2 === 0 ? darkTile : lightTile,
          scene,
          file - 3.5,
          -.05,
          4.5 - rank,
        );
        tile.userData.square = square;

        const piece = game.get(square);
        if (!piece) continue;
        const group = new THREE.Group();
        group.position.set(file - 3.5, 0, 4.5 - rank);
        scene.add(group);
        const mat = piece.color === "w" ? ivory : ebony;

        mesh(new THREE.CylinderGeometry(.30,.36,.10,32), mat, group, 0,.05,0);
        const points = profiles[piece.type].map(([x,y]) => new THREE.Vector2(x,y));
        mesh(new THREE.LatheGeometry(points, 36), mat, group, 0, 0, 0);

        if (piece.type === "p") mesh(new THREE.SphereGeometry(.18,24,16), mat, group, 0,.57,0);
        if (piece.type === "n") {
          const shape = new THREE.Shape();
          shape.moveTo(-.18,.27); shape.lineTo(-.20,.58); shape.lineTo(-.12,.82);
          shape.lineTo(.03,.91); shape.lineTo(.15,.78); shape.lineTo(.30,.64);
          shape.lineTo(.22,.51); shape.lineTo(.10,.54); shape.lineTo(-.04,.42); shape.lineTo(-.12,.28);
          const horse = mesh(new THREE.ExtrudeGeometry(shape,{depth:.22,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:3}), mat, group,0,0,-.11);
          horse.rotation.y = piece.color === "w" ? 0 : Math.PI;
          mesh(new THREE.SphereGeometry(.075,12,8), mat, group, -.05,.84,.02);
        }
        if (piece.type === "r") {
          for (let i=0;i<4;i++) {
            const a=i*Math.PI/2;
            mesh(new THREE.BoxGeometry(.17,.15,.17),mat,group,Math.cos(a)*.21,.74,Math.sin(a)*.21);
          }
        }
        if (piece.type === "b") {
          mesh(new THREE.SphereGeometry(.13,20,12), mat, group, 0,.87,0);
          mesh(new THREE.CapsuleGeometry(.055,.18,4,10), mat, group, .11,.72,0).rotation.z = -.55;
        }
        if (piece.type === "q") {
          for (let i=0;i<6;i++) {
            const a=i*Math.PI/3;
            mesh(new THREE.SphereGeometry(.065,12,8),mat,group,Math.cos(a)*.24,.86,Math.sin(a)*.24);
          }
          mesh(new THREE.SphereGeometry(.085,16,10),mat,group,0,.92,0);
        }
        if (piece.type === "k") {
          mesh(new THREE.BoxGeometry(.075,.27,.075),mat,group,0,1.01,0);
          mesh(new THREE.BoxGeometry(.23,.075,.075),mat,group,0,1.06,0);
        }
      }
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.target.set(0,0,0);
    controls.enableDamping = true;
    controls.dampingFactor = .08;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 10;
    controls.maxDistance = 24;
    controls.minPolarAngle = Math.PI * .20;
    controls.maxPolarAngle = Math.PI * .48;
    controls.saveState();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerStart: {x:number;y:number}|null = null;
    const down = (event: PointerEvent) => { pointerStart={x:event.clientX,y:event.clientY}; };
    const click = (event: PointerEvent) => {
      if (pointerStart && Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y)>5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(pointer,camera);
      const hit = raycaster.intersectObjects(scene.children,true).find(item => item.object.userData.square);
      if (hit?.object.userData.square) callback.current(hit.object.userData.square as Square);
    };
    renderer.domElement.addEventListener("pointerdown",down);
    renderer.domElement.addEventListener("pointerup",click);

    const resize = () => {
      const width=host.clientWidth, height=host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frameId = 0;
    const animate = () => { controls.update(); renderer.render(scene,camera); frameId=requestAnimationFrame(animate); };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",down);
      renderer.domElement.removeEventListener("pointerup",click);
      controls.dispose();
      controlsRef.current=null;
      cameraRef.current=null;
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [game, game.fen(), selected, moves.join(" "), flipped]);

  function rotate(delta: number) {
    const controls=controlsRef.current;
    const camera=cameraRef.current;
    if (!controls || !camera) return;
    const offset=camera.position.clone().sub(controls.target);
    const spherical=new THREE.Spherical().setFromVector3(offset);
    spherical.theta+=delta;
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
    camera.lookAt(controls.target);
    controls.update();
  }

  function zoom(delta: number) {
    const controls=controlsRef.current;
    const camera=cameraRef.current;
    if (!controls || !camera) return;
    const offset=camera.position.clone().sub(controls.target);
    const radius=THREE.MathUtils.clamp(offset.length()+delta,10,24);
    offset.setLength(radius);
    camera.position.copy(controls.target).add(offset);
    camera.lookAt(controls.target);
    controls.update();
  }

  function resetView() { controlsRef.current?.reset(); }

  const symbols: Record<string,string> = { wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟" };
  const ranks = flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  const files = flipped ? "hgfedcba" : "abcdefgh";

  return <div>
    <div className="chess-scene" ref={hostRef} aria-label="Interactive 3D chess board">
      {unavailable && <div className="chess-perspective"><div className="chess-perspective-board">{ranks.flatMap(rank => [...files].map(file => { const square=`${file}${rank}` as Square; const piece=game.get(square); return <button key={square} type="button" aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : " empty"}`} className={("abcdefgh".indexOf(file)+rank)%2 ? "dark" : "light"} onClick={()=>callback.current(square)}><span>{piece ? symbols[piece.color+piece.type] : ""}</span></button>; })})}</div></div>}
    </div>
    <div className="chess-scene-controls" aria-label="3D board controls">
      <button type="button" aria-label="Rotate board left" onClick={()=>rotate(-Math.PI/8)}>←</button>
      <button type="button" aria-label="Rotate board right" onClick={()=>rotate(Math.PI/8)}>→</button>
      <button type="button" aria-label="Zoom in" onClick={()=>zoom(-1)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={()=>rotate(0)}>−</button>
      <button type="button" aria-label="Reset 3D board view" onClick={resetView}>Reset view</button>
    </div>
  </div>;
}
