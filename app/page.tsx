"use client";

import { createTimeline } from "animejs";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import PixelBackground from "./pixel-background";
import { chapterPatterns } from "./pixel-patterns";
import { stories } from "./stories";

const spoiler = stories.findIndex((story) => story.label === "psst, you");
const last = stories.length - 1;
const bars = [55, 37, 73, 144, 246, 56, 17, 51, 37, 374, 62, 40];
const chapterDelay = 120;

function chapterAnchor(index: number) {
  return `chapter-${index + 1}`;
}

function chapterAt(position: number, current: number, limit: number) {
  // Crossing a boundary and crossing back require different scroll positions.
  const next = position >= current ? Math.floor(position + .36) : Math.ceil(position - .36);
  return Math.min(limit, Math.max(0, next));
}

function AttendanceChart() {
  return (
    <div className="chart" role="img" aria-label="Monthly attendances from January to December. May had over 290 and October peaked at 440.">
      {bars.map((height, month) => (
        <div className="column" key={month} aria-hidden="true">
          <span className="bar-caption">{month === 4 ? "290+" : month === 9 ? "440" : ""}</span>
          <span className={month === 4 || month === 9 ? "bar peak" : "bar"} style={{ height: `${height / 4.4}%` }} />
          <small>{"JFMAMJJASOND"[month]}</small>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [{ index, previous }, setChapter] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const [revealed, setRevealed] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const currentIndex = useRef(0);
  const revealRequested = useRef(false);
  const story = stories[index];
  const theme = story.theme;
  const finalIndex = revealed ? last : spoiler;
  const firstNumber = Math.min(Math.max(index - 1, 0), Math.max(0, finalIndex - 2));

  const jumpTo = useCallback((target: number) => {
    if (!rail.current) return;
    const next = Math.min(finalIndex, Math.max(0, target));
    window.scrollTo({ top: rail.current.offsetHeight * next / finalIndex, behavior: "instant" });
  }, [finalIndex]);

  useLayoutEffect(() => {
    let frame = 0;
    let timer: number | undefined;
    let candidate = currentIndex.current;

    function commit(next: number) {
      const previous = currentIndex.current;
      if (next === previous) return;
      currentIndex.current = next;
      setChapter({ index: next, previous });
    }

    function readScroll(immediate = false) {
      frame = 0;
      if (!rail.current?.offsetHeight) return;
      const position = window.scrollY / rail.current.offsetHeight * finalIndex;
      const next = chapterAt(position, currentIndex.current, finalIndex);
      if (next === candidate) return;
      candidate = next;
      window.clearTimeout(timer);
      if (immediate) commit(next);
      else if (next !== currentIndex.current) timer = window.setTimeout(() => commit(next), chapterDelay);
    }

    function scheduleScrollRead() {
      if (!frame) frame = requestAnimationFrame(() => readScroll());
    }

    if (revealed && revealRequested.current) {
      revealRequested.current = false;
      jumpTo(spoiler + 1);
    }

    readScroll(true);
    window.addEventListener("scroll", scheduleScrollRead, { passive: true });
    window.addEventListener("resize", scheduleScrollRead);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", scheduleScrollRead);
      window.removeEventListener("resize", scheduleScrollRead);
    };
  }, [finalIndex, revealed, jumpTo]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      jumpTo(index + (event.key === "ArrowRight" ? 1 : -1));
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, jumpTo]);

  useLayoutEffect(() => {
    const root = scene.current;
    if (!root) return;

    const incoming = root.querySelector<HTMLElement>("[data-entering]");
    const outgoing = root.querySelector<HTMLElement>("[data-leaving]");
    if (!incoming) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !outgoing) {
      incoming.style.removeProperty("opacity");
      return;
    }

    // If a fade is interrupted, continue from the opacity that is on screen.
    const fromOpacity = Number(incoming.style.opacity || "0");
    const outgoingOpacity = Number(outgoing.style.opacity || "1");
    incoming.style.opacity = String(fromOpacity);
    const timeline = createTimeline({ defaults: { ease: "inOutSine" } })
      .add(outgoing, { opacity: [outgoingOpacity, 0], duration: 140 }, 0)
      .add(incoming, { opacity: [fromOpacity, 1], duration: 230 }, Math.round(110 * outgoingOpacity));

    function finishForReducedMotion() {
      if (reducedMotion.matches) timeline.complete();
    }

    reducedMotion.addEventListener("change", finishForReducedMotion);
    return () => {
      timeline.cancel();
      reducedMotion.removeEventListener("change", finishForReducedMotion);
    };
  }, [index]);

  function replay() {
    if (window.location.hash.startsWith("#chapter-")) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    jumpTo(0);
    setRevealed(false);
  }

  return (
    <main className={`wrapped ${theme}`}>
      <PixelBackground theme={theme} pattern={chapterPatterns[index]} />
      <div className="anchored-view">
        <div className="portrait">
          <section className="scene glass" aria-labelledby="story-title">
            <header className="masthead">
              <Image className="brand"
                src={theme === "paper" ? "/brand/flossk-black.svg" : "/brand/flossk-white.svg"}
                width={150}
                height={41}
                alt="FLOSSK"
                loading="eager"
                draggable={false}
              />
              <nav className="chapter-numbers" aria-label="Scroll to a chapter">
                {stories.slice(firstNumber, firstNumber + 3).map(({ label }, offset) => {
                  const number = firstNumber + offset;
                  return (
                    <a key={number} href={`#${chapterAnchor(number)}`}
                      aria-current={number === index ? "step" : undefined}
                      aria-label={`Chapter ${number + 1}: ${label}`}>
                      {String(number + 1).padStart(2, "0")}
                    </a>
                  );
                })}
                <span className="chapter-total" aria-hidden="true">/ {finalIndex + 1}</span>
              </nav>
            </header>
            <div className="chapter-deck" ref={scene}>
              {(previous === null ? [index] : [previous, index]).map((chapterIndex) => {
                const chapter = stories[chapterIndex];
                const leaving = chapterIndex !== index;
                const composition = chapterIndex === 0 ? "cover" : chapter.stats ? "stats-story" : "";
                return (
                  <div className={`chapter-body ${composition}`} key={chapterIndex}
                    data-entering={leaving ? undefined : ""}
                    data-leaving={leaving ? "" : undefined}
                    aria-hidden={leaving || undefined} inert={leaving}>
                    <span className="chapter">{chapter.label}</span>
                    <div className="story">
                      <div className="copy">
                        {chapter.lead && <p className="lead">{chapter.lead}</p>}
                        {chapter.chart && <AttendanceChart />}
                        <h1 id={leaving ? undefined : "story-title"} className={chapter.big ? "big" : ""}>{chapter.title}</h1>
                        {chapter.subtitle && <p className="subtitle">{chapter.subtitle}</p>}
                        {chapter.stats && <dl className="stats">{chapter.stats.map(([value, label]) => (
                          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                        ))}</dl>}
                        {chapter.detail && <p className="detail">{chapter.detail}</p>}
                        {chapterIndex === 0 && <button className="action" onClick={() => jumpTo(1)}>unwrap the year <span aria-hidden="true">↓</span></button>}
                        {chapterIndex === spoiler && <div className="actions">
                          <button className="action" onClick={() => {
                            if (revealed) jumpTo(spoiler + 1);
                            else { revealRequested.current = true; setRevealed(true); }
                          }}>show me 2027 <span aria-hidden="true">↗</span></button>
                          <button className="quiet" onClick={replay}>keep the surprise</button>
                        </div>}
                        {chapterIndex === last && <div className="actions">
                          <a className="action" href="/flossk-2027.ics" download>add to calendar <span aria-hidden="true">↓</span></a>
                          <button className="quiet" onClick={replay}>watch again</button>
                        </div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
      <div
        ref={rail}
        className="scroll-rail"
        style={{ "--story-steps": finalIndex } as CSSProperties}
        aria-hidden="true"
      />
      <div aria-hidden="true">
        {stories.slice(0, finalIndex + 1).map((_, chapterIndex) => (
          <span key={chapterIndex} id={chapterAnchor(chapterIndex)} className="chapter-anchor"
            style={{ "--chapter-index": chapterIndex } as CSSProperties} />
        ))}
      </div>
      <div className="scroll-tail" aria-hidden="true" />
      <span className="visually-hidden" aria-live="polite">{story.title} {story.subtitle}</span>
    </main>
  );
}
