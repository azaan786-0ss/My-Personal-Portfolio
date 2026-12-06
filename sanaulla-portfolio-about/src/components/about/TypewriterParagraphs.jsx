import { useEffect, useRef, useState } from "react";
import { RotateCcw, Zap } from "lucide-react";

export default function TypewriterParagraphs({
  paragraphs = [],
  speed = 13,
  variant = "default",
}) {
  const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
  const [charIndex, setCharIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(totalChars === 0);
  const timerRef = useRef(null);

  useEffect(() => {
    clearInterval(timerRef.current);

    if (totalChars === 0) {
      setCharIndex(0);
      setIsFinished(true);
      return undefined;
    }

    setCharIndex(0);
    setIsFinished(false);

    // Snappy typing: 13ms per character
    timerRef.current = setInterval(() => {
      setCharIndex((prev) => {
        if (prev >= totalChars) {
          clearInterval(timerRef.current);
          setIsFinished(true);
          return totalChars;
        }
        return prev + 1;
      });
    }, speed);

    return () => clearInterval(timerRef.current);
  }, [paragraphs, totalChars, speed]);

  const skipAnimation = () => {
    clearInterval(timerRef.current);
    setCharIndex(totalChars);
    setIsFinished(true);
  };

  const replayAnimation = () => {
    clearInterval(timerRef.current);
    if (totalChars === 0) {
      setCharIndex(0);
      setIsFinished(true);
      return;
    }
    setCharIndex(0);
    setIsFinished(false);
    timerRef.current = setInterval(() => {
      setCharIndex((prev) => {
        if (prev >= totalChars) {
          clearInterval(timerRef.current);
          setIsFinished(true);
          return totalChars;
        }
        return prev + 1;
      });
    }, speed);
  };

  // Calculate slice for each paragraph
  let accumulated = 0;
  const rendered = paragraphs.map((text, idx) => {
    const start = accumulated;
    const end = accumulated + text.length;
    accumulated = end;

    const isCurrent = charIndex >= start && charIndex < end;
    const count = Math.max(0, Math.min(text.length, charIndex - start));
    const slice = text.slice(0, count);

    const isLastParagraph = idx === paragraphs.length - 1;
    const showCursor = isCurrent || (isLastParagraph && isFinished);

    return {
      text: slice,
      showCursor,
      isStarted: count > 0,
    };
  });

  const isMacos = variant === "macos";

  return (
    <div className="relative rounded-xl border border-[#EBD0D8] bg-[#F1DBF7]/45 p-3.5 sm:p-4">
      {/* Stream header with Skip / Replay */}
      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#EBD0D8] pb-2 text-[11px] font-mono text-[#AF95B5]">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-2 w-2 shrink-0 rounded-full bg-[#9A75BA] ${isFinished ? "" : "animate-ping"}`}
          />
          <span className="truncate">
            {isFinished ? "STREAM COMPLETED" : "TYPING STREAM..."}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isFinished ? (
            <button
              type="button"
              onClick={skipAnimation}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-medium text-[#231934] transition-colors hover:bg-[#D7B8EC]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
              title="Skip typing animation"
            >
              <Zap className="h-3 w-3 text-[#9A75BA]" />
              <span>Skip</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={replayAnimation}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-medium text-[#231934] transition-colors hover:bg-[#D7B8EC]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
              title="Replay typing"
            >
              <RotateCcw className="h-3 w-3 text-[#9A75BA]" />
              <span>Replay</span>
            </button>
          )}
        </div>
      </div>

      {/* Paragraphs with Letter-by-Letter typing */}
      <div
        className={
          isMacos
            ? "space-y-2.5 font-sans text-xs leading-relaxed text-[#231934] sm:text-[13px]"
            : "space-y-3 font-sans text-xs leading-relaxed text-[#231934] sm:text-sm"
        }
      >
        {rendered.map((item, idx) => (
          <p key={idx} className={item.isStarted ? "block" : "hidden"}>
            {item.text}
            {item.showCursor && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-3.5 w-1.5 align-middle bg-[#9A75BA] animate-pulse sm:h-4"
              />
            )}
          </p>
        ))}
      </div>
    </div>
  );
}
