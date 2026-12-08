import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";

export const STUDIO_TRANSFER_KEY = "max-art-studio-transfer";
const CANVAS_DRAFT_KEY = "max-art-studio-canvas-v1";
const WIDTH = 640;
const HEIGHT = 480;
const MAX_UPLOAD_BYTES = 131072;
type Point = { x: number; y: number };

export function ArtStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activePointer = useRef<number | null>(null);
  const lastPoint = useRef<Point>({ x: WIDTH / 2, y: HEIGHT / 2 });
  const history = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [color, setColor] = useState("#283a2e");
  const [size, setSize] = useState(8);
  const [tool, setTool] = useState<"brush" | "eraser">("brush");
  const [message, setMessage] = useState("");
  const [keyboardPoint, setKeyboardPoint] = useState<Point>({ x: WIDTH / 2, y: HEIGHT / 2 });
  const [focused, setFocused] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const ready = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) { setMessage("Your browser cannot open the drawing canvas."); setRestoring(false); return; }
    let cancelled = false;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    try {
      const saved = sessionStorage.getItem(CANVAS_DRAFT_KEY);
      if (saved?.startsWith("data:image/png;base64,")) {
        const image = new Image();
        image.onload = () => { if (!cancelled) { ctx.drawImage(image, 0, 0, WIDTH, HEIGHT); ready.current = true; setRestoring(false); } };
        image.onerror = () => { if (!cancelled) { ready.current = true; setRestoring(false); setMessage("The saved canvas could not be restored."); } };
        image.src = saved;
      } else { ready.current = true; setRestoring(false); }
    } catch { ready.current = true; setRestoring(false); setMessage("Canvas recovery is unavailable in this browser."); }
    const saveOnExit = () => { if (ready.current) saveCanvas(); };
    window.addEventListener("pagehide", saveOnExit);
    return () => { cancelled = true; ready.current = false; window.removeEventListener("pagehide", saveOnExit); };
  }, []);

  function saveCanvas() {
    try { if (canvasRef.current) sessionStorage.setItem(CANVAS_DRAFT_KEY, canvasRef.current.toDataURL("image/png")); }
    catch { setMessage("Canvas recovery is unavailable or storage is full. Download your artwork before reloading."); }
  }

  function remember() {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    history.current.push(ctx.getImageData(0, 0, WIDTH, HEIGHT));
    if (history.current.length > 15) history.current.shift();
    setCanUndo(true);
  }
  function draw(from: Point, to: Point) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (from.x === to.x && from.y === to.y) {
      ctx.arc(to.x, to.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
    }
  }
  function point(event: PointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(WIDTH, (event.clientX - rect.left) * WIDTH / rect.width)), y: Math.max(0, Math.min(HEIGHT, (event.clientY - rect.top) * HEIGHT / rect.height)) };
  }
  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (!ready.current || activePointer.current !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    activePointer.current = event.pointerId;
    remember();
    const p = point(event); lastPoint.current = p; draw(p, p);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current !== event.pointerId) return;
    const p = point(event); draw(lastPoint.current, p); lastPoint.current = p;
  }
  function end(event: PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current === event.pointerId) { activePointer.current = null; saveCanvas(); }
  }
  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!ready.current) return;
    const delta: Record<string, Point> = { ArrowLeft: { x: -5, y: 0 }, ArrowRight: { x: 5, y: 0 }, ArrowUp: { x: 0, y: -5 }, ArrowDown: { x: 0, y: 5 } };
    const d = delta[event.key];
    if (d) {
      event.preventDefault();
      const next = { x: Math.max(0, Math.min(WIDTH, keyboardPoint.x + d.x)), y: Math.max(0, Math.min(HEIGHT, keyboardPoint.y + d.y)) };
      if (event.shiftKey) { remember(); draw(keyboardPoint, next); saveCanvas(); }
      setKeyboardPoint(next);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault(); remember(); draw(keyboardPoint, keyboardPoint); saveCanvas();
    }
  }
  function undo() {
    if (!ready.current) return;
    const previous = history.current.pop();
    if (previous) canvasRef.current?.getContext("2d")?.putImageData(previous, 0, 0);
    setCanUndo(history.current.length > 0);
    saveCanvas();
  }
  function clear() {
    if (!ready.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    remember(); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, WIDTH, HEIGHT); saveCanvas();
  }
  function download() {
    if (!ready.current) return;
    canvasRef.current?.toBlob((blob) => {
      if (!blob) { setMessage("Could not export your artwork."); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = "max-art.png"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("PNG downloaded to your device.");
    }, "image/png");
  }
  function sendToSell() {
    if (!ready.current) return;
    const data = canvasRef.current?.toDataURL("image/png");
    if (!data || !data.startsWith("data:image/png;base64,")) { setMessage("Could not export your artwork."); return; }
    const base64 = data.slice("data:image/png;base64,".length);
    if (Math.floor(base64.length * 3 / 4) - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0) > MAX_UPLOAD_BYTES) {
      setMessage("This PNG is over the 128 KiB submission limit. Download it to keep your work."); return;
    }
    try { sessionStorage.setItem(STUDIO_TRANSFER_KEY, base64); }
    catch { setMessage("Could not prepare the artwork in this browser. Download it to keep your work."); return; }
    navigate("/sell");
  }

  return <div className="art-studio">
    <div className="studio-heading"><div><div className="eyebrow">MAX-ART · CREATORS STUDIO</div><h1>Make something yours.</h1><p>Sketch, experiment and turn a blank canvas into something new.</p></div><span className="studio-badge">YOUR SPACE TO CREATE ✳</span></div>
    <div className="studio-layout">
      <aside className="studio-tools" aria-label="Drawing tools">
        <div className="studio-label">YOUR TOOLS</div>
        <div className="studio-tool-buttons"><button type="button" aria-pressed={tool === "brush"} onClick={() => setTool("brush")}>✎ <span>Brush</span></button><button type="button" aria-pressed={tool === "eraser"} onClick={() => setTool("eraser")}>◫ <span>Eraser</span></button></div>
        <label className="studio-field">Brush colour <input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>
        <label className="studio-field">Size <span>{size} px</span><input type="range" min="1" max="50" value={size} onChange={e => setSize(Number(e.target.value))} /></label>
        <div className="studio-tool-buttons"><button type="button" onClick={undo} disabled={restoring || !canUndo}>Undo</button><button type="button" onClick={clear} disabled={restoring}>Clear canvas</button></div>
        <p>Your canvas is saved in this tab for reload recovery. Download it to keep it after closing the tab.</p>
      </aside>
      <section className="studio-workspace" aria-label="Drawing workspace">
        <div className="studio-workspace-top"><div><strong>Untitled canvas</strong><span>{restoring ? "Restoring canvas…" : "640 × 480 · PNG"}</span></div><span>✳ MAKE IT YOURS</span></div>
        <div className="studio-canvas-wrap"><canvas ref={canvasRef} width={WIDTH} height={HEIGHT} tabIndex={0} aria-label="Drawing canvas. Use arrow keys to move, Shift and arrow keys to draw, or Space to make a mark." onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={keyboard} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} />{focused && <span aria-hidden="true" className="studio-cursor" style={{ left: `${keyboardPoint.x / WIDTH * 100}%`, top: `${keyboardPoint.y / HEIGHT * 100}%` }} />}</div>
        <div className="studio-workspace-bottom"><span>Draw with your mouse, touch or keyboard.</span><div><button type="button" onClick={download} disabled={restoring}>Download PNG</button><button className="primary" type="button" onClick={sendToSell} disabled={restoring}>Prepare for review ↗</button></div></div>
        {message && <p className="notice" role="status">{message}</p>}
      </section>
    </div>
    <p className="studio-note">Preparing your artwork does not publish it or offer it for sale. <a href="/art">Explore the art marketplace ↗</a></p>
  </div>;
}
