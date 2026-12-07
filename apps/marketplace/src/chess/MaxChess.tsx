import { useEffect, useState } from "react";
import type { Square } from "chess.js";
import { Link } from "react-router-dom";
import ChessScene from "./ChessScene";
import ValidationLab from "./ValidationLab";
import { createLocalGame } from "./localGame";
import { isBoolean, isString, useTabDraft } from "../../../pages/src/hooks/useTabDraft";
import "./max-chess.css";

const layers = [
  ["01", "Physical", "What happened?", "Moves, material, king safety, space and initiative."],
  ["02", "Strategic", "What are they building?", "Plans, pawn structures, transformations and trades."],
  ["03", "Behavioral", "How are they behaving?", "Explore adaptation, commitment and risk behavior."],
  ["04", "Psychological", "What is pressure doing?", "A research lens on response under pressure."],
  ["05", "Flow state", "How connected are they?", "Explore clarity, immersion and coherence."],
  ["06", "Identity", "Who are they becoming?", "Explore style, roles and behavioral signatures."],
  ["07", "Social", "How do competitors influence each other?", "A lens on interaction between players."],
  ["08", "Narrative", "Which future is emerging?", "Follow momentum and thematic direction."],
  ["09", "Temporal", "Who controls tomorrow?", "Consider future squares and structures."],
  ["10", "Emergence", "What has become unavoidable?", "Explore how the game's themes converge."],
];
const archetypes = ["Drunkin Tiger", "Proud Monkey", "Iron Elephant", "Glass Falcon", "Serpent River", "Shadow Panther", "Thunder Rhino", "Wind Sparrow", "Night Wolf", "Web Weaver", "Golden Dragon", "Reality Architect"];
const glyphs: Record<string,string> = { wk:"♔", wq:"♕", wr:"♖", wb:"♗", wn:"♘", wp:"♙", bk:"♚", bq:"♛", br:"♜", bb:"♝", bn:"♞", bp:"♟" };
const names: Record<string,string> = { k:"king", q:"queen", r:"rook", b:"bishop", n:"knight", p:"pawn" };

function Tournament() {
  const isPlayers = (value: unknown): value is string[] => Array.isArray(value) && value.length === 4 && value.every(v => typeof v === "string" && v.length <= 32);
  const isBracket = (value: unknown): value is string[] | null => value === null || isPlayers(value);
  const isWinners = (value: unknown): value is (string | null)[] => Array.isArray(value) && value.length === 2 && value.every(v => v === null || typeof v === "string");
  const isChampion = (value: unknown): value is string | null => value === null || typeof value === "string";
  const [players, setPlayers, playersFailed] = useTabDraft("marketplace-tab", "chess-tournament-players", ["", "", "", ""], isPlayers);
  const [bracket, setBracket, bracketFailed] = useTabDraft<string[] | null>("marketplace-tab", "chess-tournament-bracket", null, isBracket);
  const [winners, setWinners, winnersFailed] = useTabDraft<(string | null)[]>("marketplace-tab", "chess-tournament-winners", [null, null], isWinners);
  const [champion, setChampion, championFailed] = useTabDraft<string | null>("marketplace-tab", "chess-tournament-champion", null, isChampion);
  const [error, setError] = useState("");
  function start(event: React.FormEvent) {
    event.preventDefault(); const clean = players.map(p => p.trim());
    if (clean.some(p => !p) || new Set(clean.map(p => p.toLocaleLowerCase())).size !== 4) { setError("Enter four different player names."); return; }
    setError(""); setBracket(clean); setWinners([null,null]); setChampion(null);
  }
  return <section className="chess-tournament" id="tournament">
    <div className="chess-section-top"><div><span className="chess-kicker">03 / COMPETE</span><h2>The tournament room.</h2><p>Bring four players together. Create a bracket and record each winner as you play.</p></div><span className="chess-tag">LOCAL TOURNAMENT</span></div>
    {!bracket ? <form className="chess-tournament-form" onSubmit={start}>
      <div className="chess-players">{players.map((player,i) => <label key={i}>PLAYER 0{i+1}<input value={player} maxLength={32} placeholder={`Player ${i+1}`} onChange={e => setPlayers(current => current.map((v,j) => j === i ? e.target.value : v))} /></label>)}</div>
      <div className="chess-form-bottom"><span>Four players · Single elimination · Results entered by you</span><button className="chess-primary" type="submit">Create bracket <span>↗</span></button></div>
      {error && <p className="chess-error" role="alert">{error}</p>}
    </form> : <div className="chess-bracket">
      <div><span className="chess-small-label">SEMIFINALS / SELECT WINNERS</span>{[0,1].map(i => <div className="chess-match" key={i}>{bracket.slice(i*2,i*2+2).map(p => <button key={p} type="button" aria-pressed={winners[i] === p} onClick={() => { setWinners(current => current.map((v,j) => j === i ? p : v)); setChampion(null); }}>{p}<span>{winners[i] === p ? "✓" : "→"}</span></button>)}</div>)}</div>
      <div><span className="chess-small-label">FINAL / SELECT WINNER</span><div className="chess-match">{winners.map((p,i) => p ? <button key={p} type="button" aria-pressed={champion === p} onClick={() => setChampion(p)}>{p}<span>{champion === p ? "✓" : "→"}</span></button> : <div className="chess-awaiting" key={i}>Awaiting semifinal winner</div>)}</div>{champion && <p className="chess-champion">♛ &nbsp; Champion: {champion}</p>}</div>
      <button type="button" className="chess-reset-bracket" onClick={() => { setBracket(null); setChampion(null); }}>New bracket ↗</button>
    </div>}
    <p className="chess-footnote">This bracket is saved in this browser tab for reload recovery. Online registration, matchmaking and verified results are not connected.</p>
    {(playersFailed || bracketFailed || winnersFailed || championFailed) && <p className="chess-error" role="alert">Browser storage is unavailable or full. The bracket may be lost on reload.</p>}
  </section>;
}

function Framework() {
  return <section className="chess-framework" id="framework">
    <div className="chess-section-top"><div><span className="chess-kicker">04 / THINK DIFFERENTLY</span><h2>More than a game.</h2><p>Explore the MAX-CHESS framework: a new lens on competition, identity and the stories that emerge on the board.</p></div><span className="chess-tag">THE FRAMEWORK / V1.0</span></div>
    <div className="chess-framework-grid"><div className="chess-framework-intro"><span className="chess-quote-mark">“</span><blockquote>The board is the battlefield.<br />The pieces are roles.<br />Every game is a story.</blockquote><p>Ten layers move from the observable position toward questions of behavior, flow and possibility.</p><a href="#layers">Explore the ten layers <span>↓</span></a></div>
      <div className="chess-flow"><span className="chess-small-label">THE FLOW-STATE MODEL</span><h3>From survival to flow.</h3><p>Five conceptual states for exploring a competitor's experience.</p><div>{["Collapse", "Survival", "Stable", "Flow", "Transcendent"].map((s,i) => <div className="chess-flow-row" key={s}><span>0{i+1}</span><strong>{s}</strong><i style={{width:`${25+i*18}%`}} /></div>)}</div></div>
    </div>
    <div className="chess-layer-head" id="layers"><div><span className="chess-kicker">A MULTI-LAYER PERSPECTIVE</span><h3>Ten ways to see the board.</h3></div><p>From the moves we can observe to the futures we imagine.</p></div>
    <div className="chess-layers">{layers.map(([number,title,question,description]) => <article key={number}><span>{number}</span><h4>{title}</h4><strong>{question}</strong><p>{description}</p></article>)}</div>
    <div className="chess-archetypes"><div><span className="chess-kicker">IDENTITY &amp; PLAY</span><h3>Meet the archetypes.</h3><p>Different approaches. Different stories. Explore the identities in the MAX-CHESS vision.</p></div><div>{archetypes.map(a => <span key={a}>{a}</span>)}</div></div>
    <p className="chess-footnote">These layers and archetypes are a conceptual framework. Player psychology and flow are not measured or inferred by this board.</p>
  </section>;
}

function PlatformVision() {
  return <section className="chess-platform"><div><span className="chess-kicker">THE BIGGER PICTURE</span><h2>A platform built to grow.</h2><p>MAX-CHESS is envisioned as a place to play, compete, learn and explore the game in new ways.</p></div><div className="chess-platform-ideas"><article><span>01 / PLAY</span><strong>Games &amp; experiences</strong><p>Build a home for distinctive chess experiences.</p></article><article><span>02 / COMPETE</span><strong>Leagues &amp; tournaments</strong><p>Grow from local brackets toward connected competition.</p></article><article><span>03 / LEARN</span><strong>BEEMAX &amp; learning</strong><p>Envision BEEMAX learning from authorized games and ecosystem feedback.</p></article></div><p className="chess-footnote">Platform offerings are in development. Games are not sent to BEEMAX, and purchases and paid access are not available here yet.</p></section>;
}

function PlayerPerspective() {
  return <section className="chess-player-vision"><div><span className="chess-kicker">02 / THE PLAYER BEHIND THE GAME</span><h2>How do <em>you</em> win?</h2><p>MAX-CHESS aims to explore recurring patterns in recorded decisions: the choices and structures that shape a player's games.</p><a className="chess-research-link" href="#validation">Open the review workspace ↗</a></div><div className="chess-player-questions"><article><span>01</span><div><strong>Discover your style</strong><p>Explore recurring choices, structures and approaches across games.</p></div></article><article><span>02</span><div><strong>Understand your process</strong><p>Look for observable patterns in risk, adaptation and conversion.</p></div></article><article><span>03</span><div><strong>Follow your evolution</strong><p>See how your play changes over time as evidence becomes available.</p></div></article></div><p className="chess-footnote">These are goals for future analysis. Recorded moves do not reveal thoughts; no player profile, psychological state or prediction is generated by this preview.</p></section>;
}

function Journey() {
  return <section className="chess-journey"><div className="chess-section-top"><div><span className="chess-kicker">05 / MYGMJOURNEY</span><h2>Every game has a story.</h2><p>A glimpse of the match reports envisioned for MAX-CHESS: a game remembered through its ideas and defining moments.</p></div><span className="chess-tag">ILLUSTRATIVE REPORT</span></div><div className="chess-journey-card"><div><span className="chess-small-label">A REPORTED GAME / WHITE 1–0 BLACK</span><h3>The art of compression.</h3><p>A submitted analysis describes a gradual shift from centralization and restriction to a coordinated attack. It highlights <strong>30. f5!</strong> as the move that turned space into a route toward the king.</p><div className="chess-journey-path">STRUCTURE <span>→</span> RESTRICTION <span>→</span> PRESSURE <span>→</span> MATE</div></div><div className="chess-journey-move"><span>THE DEFINING MOMENT</span><strong>30. f5!</strong><p>A pawn becomes a wedge.</p></div></div><p className="chess-footnote">Adapted from a supplied match analysis. The complete game record has not been provided or verified; this is not an engine evaluation or a player assessment.</p></section>;
}

function Research() {
  const stages = [["01", "Data collection", "Gather authorized game records and available context."], ["02", "Game analysis", "Study moves, positions and results with verified tools."], ["03", "Decision events", "Research observable patterns such as restriction and improvement."], ["04", "Decision architecture", "Investigate sequences of decisions across games."], ["05", "Behavioral signatures", "Evaluate recurring patterns with evidence and uncertainty."], ["06", "Development", "Explore evidence-based paths for player improvement."]];
  return <section className="chess-research"><div className="chess-section-top"><div><span className="chess-kicker">06 / MAX CHESS CBA</span><h2>From decisions to patterns.</h2><p>Our mission is to help players understand their chess decisions and develop their play. MAX Chess Cognitive Behavioural Analysis is a proposed research framework grounded in observable evidence.</p></div><span className="chess-tag">RESEARCH / PLANNED</span></div><div className="chess-research-stages">{stages.map(([number,title,copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="chess-research-candidates"><span className="chess-small-label">QUESTIONS TO INVESTIGATE</span><h3>What happens next?</h3><p>Supplied examples suggest a candidate pattern called structured execution: stabilize, improve, restrict, coordinate, then act. Another example raises a question about plan persistence and adapting when a position changes. These are hypotheses; recovery, constraint preference and plan switching need clear definitions and validation across complete game records.</p></div><div className="chess-research-principles"><div><span className="chess-small-label">DESIGN COMMITMENTS</span><h3>Built around the player.</h3></div><p>Future profiles should require informed, revocable permission; explain metrics with supporting games and uncertainty; and provide export and deletion. They are for chess analysis, not diagnosis, employment screening, admissions or credit decisions.</p></div><p className="chess-footnote">Automated research and profile controls are not implemented. The workspace below supports provisional local review.</p></section>;
}

export default function MaxChess() {
  useEffect(() => {
    if (window.location.hash === "#validation") document.getElementById("validation")?.scrollIntoView();
  }, []);
  const [savedGame, setSavedGame, gameFailed] = useTabDraft("marketplace-tab", "chess-game-pgn", "", isString);
  const [game] = useState(() => { const next = createLocalGame(); if (savedGame) { try { next.loadPgn(savedGame); } catch { /* Ignore invalid local data. */ } } return next; });
  const [, refresh] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [flipped, setFlipped] = useTabDraft("marketplace-tab", "chess-board-flipped", false, isBoolean);
  const [view, setView] = useState<"3d"|"2d">("3d");
  const [promotion, setPromotion] = useState<{from: Square; to: Square} | null>(null);
  const legal = selected ? game.moves({square:selected, verbose:true}).map(m => m.to) : [];
  const history = game.history();
  const status = game.isCheckmate() ? `Checkmate · ${game.turn() === "w" ? "Black" : "White"} wins` : game.isDraw() ? "Draw" : `${game.turn() === "w" ? "White" : "Black"} to move${game.isCheck() ? " · Check" : ""}`;
  function exportGame() {
    const url = URL.createObjectURL(new Blob([game.pgn()], {type:"application/x-chess-pgn"}));
    const link = document.createElement("a"); link.href = url; link.download = "max-chess-game.pgn"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function move(from: Square, to: Square, promote = "q") { game.move({from, to, promotion:promote}); setSavedGame(game.pgn()); setSelected(null); setPromotion(null); refresh(n => n+1); }
  function choose(square: Square) {
    if (selected && legal.includes(square)) {
      const candidate = game.moves({square:selected,verbose:true}).find(m => m.to === square);
      if (candidate?.promotion) { setPromotion({from:selected,to:square}); return; }
      move(selected,square); return;
    }
    const piece = game.get(square);
    setSelected(piece && piece.color === game.turn() ? square : null);
  }
  const ranks = flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  const files = flipped ? "hgfedcba" : "abcdefgh";
  return <div className="max-chess">
    <div className="chess-breadcrumb"><Link to="/">MARKETPLACE</Link><span>/</span><Link to="/games">GAMES</Link><span>/</span><strong>MAX-CHESS</strong></div>
    <div className="chess-title-row"><div><span className="chess-kicker"><span className="chess-dot" /> WELCOME TO MAX-CHESS</span><h1>See the game <em>differently.</em></h1><p>Every move is a decision. Every game, a world of possibility.</p></div><div className="chess-title-actions"><a href="#tournament">Explore tournaments ↗</a><a className="chess-primary" href="#play">Enter the board <span>↗</span></a></div></div>
    <section className="chess-play" id="play" aria-label="Chess board">
      <div className="chess-board-area"><div className="chess-board-top"><div><span className="chess-small-label">THE BOARD / LOCAL PLAY</span><h2>Make your move.</h2></div><div className="chess-view-toggle" aria-label="Board view"><button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D</button><button type="button" aria-pressed={view === "2d"} onClick={() => setView("2d")}>2D</button></div></div>
        <div className="chess-board-wrap">{view === "3d" ? <ChessScene game={game} selected={selected} moves={legal} flipped={flipped} onSquare={choose} /> : <div className="chess-2d" role="group" aria-label="Chess squares">{ranks.flatMap(rank => [...files].map(file => { const square = `${file}${rank}` as Square; const piece = game.get(square); return <button key={square} type="button" aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${names[piece.type]}` : " empty"}${legal.includes(square) ? ", legal move" : ""}`} aria-pressed={selected === square} className={`${("abcdefgh".indexOf(file)+rank)%2 ? "light" : "dark"} ${legal.includes(square) ? "legal" : ""}`} onClick={() => choose(square)}><span>{piece ? glyphs[piece.color+piece.type] : ""}</span><small>{square}</small></button>; }))}</div>}</div>
        <div className="chess-board-bottom"><span><span className="chess-dot" /> {status}</span><div><button type="button" onClick={() => setFlipped(!flipped)}>↻ &nbsp; Flip board</button><button type="button" disabled={!history.length} onClick={() => {game.undo(); setSavedGame(game.pgn()); setSelected(null); setPromotion(null); refresh(n=>n+1);}}>↶ &nbsp; Undo</button><button type="button" disabled={!history.length} onClick={exportGame}>Export PGN</button><button type="button" onClick={() => {game.reset(); setSavedGame(""); setSelected(null); setPromotion(null); refresh(n=>n+1);}}>New game</button></div></div>
        {promotion && <div className="chess-promotion" role="group" aria-label="Choose promotion piece"><span>Promote pawn to:</span>{["q","r","b","n"].map(p => <button key={p} type="button" onClick={() => move(promotion.from,promotion.to,p)}>{names[p]}</button>)}<button type="button" onClick={() => setPromotion(null)}>Cancel</button></div>}
      </div>
      <aside className="chess-game-panel"><div className="chess-panel-head"><span className="chess-small-label">YOUR GAME</span><span className="chess-live">● LOCAL</span></div><h3>Play the position.</h3><p>Two players, one board. Select a piece, then choose a highlighted square.</p><div className="chess-player"><span className="chess-avatar dark-avatar">♚</span><div><strong>Black</strong><small>Player two</small></div><span className={game.turn()==="b" ? "turn-dot" : ""}/></div><div className="chess-player"><span className="chess-avatar light-avatar">♔</span><div><strong>White</strong><small>Player one</small></div><span className={game.turn()==="w" ? "turn-dot" : ""}/></div><div className="chess-move-title"><span>MOVE HISTORY</span><span>{history.length} MOVES</span></div><div className="chess-history">{history.length ? Array.from({length:Math.ceil(history.length/2)},(_,i) => <div key={i}><span>{String(i+1).padStart(2,"0")}</span><strong>{history[i*2]}</strong><strong>{history[i*2+1] ?? "—"}</strong></div>) : <p>Your story starts with the first move.</p>}</div><div className="chess-panel-note"><span>✳</span><p>Looking for a different perspective?<br /><a href="#framework">Explore the MAX framework ↗</a></p></div></aside>
    </section>
    <p className="chess-play-note">Local two-player chess · Standard rules · Use 2D for keyboard play · Export a PGN to keep your game</p>
    {gameFailed && <p className="chess-error" role="alert">Browser storage is unavailable or full. Export the game before reloading.</p>}
    <PlayerPerspective /><Tournament /><Framework /><Journey /><Research /><ValidationLab /><PlatformVision />
    <div className="chess-end"><span>MAX<span>CHESS</span></span><p>Which reality will become the future?</p><Link to="/games">← Back to Marketplace</Link></div>
  </div>;
}
