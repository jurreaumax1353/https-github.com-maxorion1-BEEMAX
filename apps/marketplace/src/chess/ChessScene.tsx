import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Chess, Square } from "chess.js";

type Props = { game: Chess; selected: Square | null; moves: Square[]; flipped: boolean; onSquare: (square: Square) => void };

const profiles: Record<string, [number, number][]> = {
  p: [[0,0],[.30,0],[.33,.06],[.30,.12],[.22,.16],[.15,.36],[.19,.42],[.14,.46]],
  r: [[0,0],[.34,0],[.36,.06],[.30,.13],[.23,.16],[.21,.55],[.28,.60],[.28,.68]],
  n: [[0,0],[.34,0],[.36,.06],[.30,.13],[.23,.18],[.23,.30]],
  b: [[0,0],[.34,0],[.36,.06],[.30,.13],[.23,.17],[.14,.54],[.23,.59],[.15,.65],[.10,.78],[0,.87]],
  q: [[0,0],[.35,0],[.37,.06],[.30,.13],[.24,.17],[.14,.62],[.25,.68],[.29,.78],[.24,.81]],
  k: [[0,0],[.36,0],[.38,.06],[.31,.13],[.24,.17],[.15,.65],[.27,.72],[.23,.81],[.14,.84]],
};

export default function ChessScene({ game, selected, moves, flipped, onSquare }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callback = useRef(onSquare);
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
    camera.position.set(flipped ? -9 : 9, 12.5, flipped ? -14 : 14);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xfff5de, 0x405040, 2));
    const light = new THREE.DirectionalLight(0xffedc7, 3);
    light.position.set(-4, 12, 7); light.castShadow = true; light.shadow.mapSize.set(1024, 1024);
    light.shadow.camera.left = -8; light.shadow.camera.right = 8; light.shadow.camera.top = 8; light.shadow.camera.bottom = -8;
    light.shadow.bias = -.0003; scene.add(light);
    const material = (color: number, metalness = 0, roughness = .5) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
    const ivory = material(0xe8dfc9, .08, .32), ebony = material(0x242e28, .32, .3);
    const lightTile = material(0xc7c5a4, .05, .72), darkTile = material(0x667864, .05, .75);
    const activeTile = material(0xd6dd97, .1, .5), moveTile = material(0x9caf78, .05, .6);
    const frame = material(0x303e33, .3, .35), trim = material(0xa99a6f, .55, .38);
    const geometries: THREE.BufferGeometry[] = [];
    const materials = [ivory, ebony, lightTile, darkTile, activeTile, moveTile, frame, trim];
    const mesh = (geometry: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x: number, y: number, z: number) => {
      geometries.push(geometry); const object = new THREE.Mesh(geometry, mat); object.position.set(x,y,z);
      object.castShadow = true; object.receiveShadow = true; parent.add(object); return object;
    };
    mesh(new THREE.BoxGeometry(8.65,.25,8.65), trim, scene,0,-.23,0);
    mesh(new THREE.BoxGeometry(8.8,.25,8.8), frame, scene,0,-.39,0);
    const tiles: THREE.Mesh[] = [];
    for (let rank = 8; rank >= 1; rank--) for (let file = 0; file < 8; file++) {
      const square = `${"abcdefgh"[file]}${rank}` as Square;
      const tile = mesh(new THREE.BoxGeometry(.996,.1,.996), square === selected ? activeTile : moves.includes(square) ? moveTile : (file + rank) % 2 ? lightTile : darkTile, scene, file - 3.5, -.05, 4.5 - rank);
      tile.userData.square = square; tiles.push(tile);
      const piece = game.get(square);
      if (!piece) continue;
      const group = new THREE.Group(); group.position.set(file - 3.5,0,4.5 - rank); scene.add(group);
      const mat = piece.color === "w" ? ivory : ebony;
      const points = profiles[piece.type].map(([x,y]) => new THREE.Vector2(x,y));
      mesh(new THREE.LatheGeometry(points, 32), mat, group, 0, 0, 0);
      if (piece.type === "p") mesh(new THREE.SphereGeometry(.18,24,16), mat, group,0,.57,0);
      if (piece.type === "n") {
        const shape = new THREE.Shape(); shape.moveTo(-.18,.26); shape.lineTo(-.19,.65); shape.lineTo(-.1,.88); shape.lineTo(.05,.91); shape.lineTo(.12,.81); shape.lineTo(.29,.67); shape.lineTo(.25,.55); shape.lineTo(.08,.56); shape.lineTo(.17,.28); shape.closePath();
        const horse = mesh(new THREE.ExtrudeGeometry(shape, { depth:.22, bevelEnabled:true, bevelThickness:.035, bevelSize:.025, bevelSegments:2 }), mat, group,0,0,-.11);
        horse.rotation.y = piece.color === "w" ? 0 : Math.PI;
      }
      if (piece.type === "r") for (let i=0;i<4;i++) { const a = i*Math.PI/2; mesh(new THREE.BoxGeometry(.14,.12,.14), mat, group,Math.cos(a)*.20,.73,Math.sin(a)*.20); }
      if (piece.type === "q") { for (let i=0;i<6;i++) { const a=i*Math.PI/3; mesh(new THREE.SphereGeometry(.065,12,8),mat,group,Math.cos(a)*.23,.84,Math.sin(a)*.23); } mesh(new THREE.SphereGeometry(.10,16,12),mat,group,0,.85,0); }
      if (piece.type === "k") { mesh(new THREE.BoxGeometry(.075,.24,.075),mat,group,0,.98,0); mesh(new THREE.BoxGeometry(.20,.07,.075),mat,group,0,1.02,0); }
    }
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2();
    const click = (event: PointerEvent) => { const rect = renderer.domElement.getBoundingClientRect(); pointer.set((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1); raycaster.setFromCamera(pointer,camera); const tile = raycaster.intersectObjects(tiles)[0]; if (tile) callback.current(tile.object.userData.square as Square); };
    renderer.domElement.addEventListener("pointerup",click);
    const resize = () => { const width = host.clientWidth, height = host.clientHeight; if (!width || !height) return; renderer.setSize(width,height,false); camera.aspect = width/height; camera.updateProjectionMatrix(); renderer.render(scene,camera); };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    return () => { observer.disconnect(); renderer.domElement.removeEventListener("pointerup",click); geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); renderer.dispose(); renderer.domElement.remove(); };
  }, [game, game.fen(), selected, moves.join(","), flipped]);
  const symbols: Record<string, string> = { wk:"♔", wq:"♕", wr:"♖", wb:"♗", wn:"♘", wp:"♙", bk:"♚", bq:"♛", br:"♜", bb:"♝", bn:"♞", bp:"♟" };
  const ranks = flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  const files = flipped ? "hgfedcba" : "abcdefgh";
  return <div className="chess-scene" ref={hostRef} aria-label="Interactive 3D chess board">{unavailable && <div className="chess-perspective"><div className="chess-perspective-board">{ranks.flatMap(rank => [...files].map(file => { const square = `${file}${rank}` as Square; const piece = game.get(square); return <button type="button" key={square} aria-label={square} className={`${("abcdefgh".indexOf(file)+rank)%2 ? "light" : "dark"} ${moves.includes(square) ? "legal" : ""} ${selected === square ? "selected" : ""}`} onClick={() => callback.current(square)}>{piece && <span className={piece.color === "w" ? "white-piece" : "black-piece"}>{symbols[piece.color+piece.type]}</span>}</button>; }))}</div></div>}</div>;
}
