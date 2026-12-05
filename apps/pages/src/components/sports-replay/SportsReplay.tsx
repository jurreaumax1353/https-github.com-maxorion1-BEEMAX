import { useEffect, useRef, useState } from "react";
import ReplayScene from "./ReplayScene";
import { demoState, type PassOption } from "./demo-play";
import "./sports-replay.css";

const DURATION_SECONDS = 8;
export default function SportsReplay() {
  const [progress, setProgress] = useState(0);
  const [option, setOption] = useState<PassOption>("A");
  const [playing, setPlaying] = useState(false);
  const [video, setVideo] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const demo = demoState(progress, option);

  useEffect(() => {
    if (!video) { setVideoUrl(""); return; }
    const url = URL.createObjectURL(video);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [video]);
  useEffect(() => {
    if (!playing) return;
    let animation = 0;
    let start: number | null = null;
    const initial = progress;
    const tick = (now: number) => {
      if (start === null) start = now;
      const next = Math.min(1, initial + (now - start) / (DURATION_SECONDS * 1000));
      setProgress(next);
      if (next >= 1) { setPlaying(false); return; }
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(animation); };
  }, [playing]);

  return <section className="sports-replay" aria-labelledby="replay-title">
    <div className="replay-heading"><div><div className="eyebrow">MAX-VISION · PLAY LAB</div><h2 id="replay-title">See the play unfold.</h2><p>Explore an invented basketball play and compare two passing routes.</p></div><span className="replay-demo-badge">SYNTHETIC DEMONSTRATION</span></div>
    <div className="replay-layout">
      <div className="replay-main"><div className="replay-frame-header"><div><strong>Play view</strong><span>Illustrative positions · not player tracking</span></div><span className="replay-live-dot">DEMO</span></div>
        <ReplayScene progress={progress} option={option} />
        <div className="replay-legend"><span><i className="replay-dot offense" /> Offense</span><span><i className="replay-dot defense" /> Defense</span><span><i className="replay-dot vision" /> Assumed field of view</span><span><i className="replay-dot ball" /> Ball</span></div>
        <div className="replay-timeline"><button type="button" onClick={() => { if (progress >= 1) setProgress(0); setPlaying(!playing); }}>{playing ? "Pause demo" : "Play demo"}</button><label>Demo timeline <input aria-label="Demo timeline" type="range" min="0" max="100" step="1" value={Math.round(progress * 100)} onChange={e => { setPlaying(false); setProgress(Number(e.target.value)/100); }} /></label><output>{(progress * DURATION_SECONDS).toFixed(1)} / {DURATION_SECONDS}.0 s</output></div>
        <p className="replay-hint">In 3D, drag to rotate the court and scroll to zoom. Use the timeline and pass buttons to explore.</p>
      </div>
      <aside className="replay-sidebar"><div className="replay-side-section"><div className="replay-kicker">PICK A ROUTE</div><h3>Explore an option</h3><p>The dashed line shows an illustrative pass. It is not a prediction.</p><div className="replay-options"><button type="button" aria-pressed={option === "A"} onClick={() => setOption("A")}><span>A</span><strong>Teammate A</strong><small>Left side</small></button><button type="button" aria-pressed={option === "B"} onClick={() => setOption("B")}><span>B</span><strong>Teammate B</strong><small>Right side</small></button></div><p className="replay-status" aria-live="polite">Route {option} selected · target at ({demo.target.x.toFixed(1)}, {demo.target.z.toFixed(1)})</p></div>
        <div className="replay-side-section"><div className="replay-kicker">YOUR VIDEO</div><h3>Bring your own clip</h3><p>Select a local video to play alongside the demo. It stays on this device and is not analysed or synchronized with the synthetic play.</p><label className="replay-upload">Choose video<input ref={fileInput} type="file" accept="video/*" onChange={e => setVideo(e.target.files?.[0] ?? null)} /></label>{video && <><p className="replay-file">{video.name}</p><button type="button" onClick={() => { setVideo(null); if (fileInput.current) fileInput.current.value = ""; }}>Remove video</button></>}{videoUrl && <video key={videoUrl} src={videoUrl} controls preload="metadata" aria-label="Your local video" />}</div>
      </aside>
    </div>
    <p className="replay-disclaimer">This fictional scene uses invented positions and an assumed forward-facing cone. It does not show what an athlete actually saw or thought. The selected video is independent of the demo.</p>
  </section>;
}
