import { useEffect, useRef, useState } from "react";
import { RotateCcw, Zap } from "lucide-react";

export default function TypewriterParagraphs({
  paragraphs,
  speed = 13,
}) {
  const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
  const [charIndex, setCharIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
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
    const isCompleted = charIndex >= end;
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

  return (
    <div className="relative rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-4 sm:p-6 shadow-inner">
      {/* Stream header with Skip / Replay */}
      <div className="mb-3.5 flex items-center justify-between border-b border-dry-sage/35 pb-2 text-[11px] font-mono text-pine-teal/70">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${isFinished ? "bg-fern" : "bg-fern animate-ping"}`} />
          <span>{isFinished ? "STREAM COMPLETED" : "TYPING STREAM..."}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {!isFinished ? (
            <button
              type="button"
              onClick={skipAnimation}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-medium text-hunter-green hover:bg-dry-sage/30 transition-colors"
              title="Skip typing animation"
            >
              <Zap className="h-3 w-3 text-fern" />
              <span>Skip</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={replayAnimation}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-medium text-hunter-green hover:bg-dry-sage/30 transition-colors"
              title="Replay typing"
            >
              <RotateCcw className="h-3 w-3 text-fern" />
              <span>Replay</span>
            </button>
          )}
        </div>
      </div>

      {/* Paragraphs with Letter-by-Letter typing */}
      <div className="space-y-3.5 text-sm leading-relaxed text-pine-teal/90 sm:text-base">
        {rendered.map((item, idx) => (
          <p key={idx} className={item.isStarted ? "block" : "hidden"}>
            {item.text}
            {item.showCursor && (
              <span
                aria-hidden="true"
                className="inline-block w-2 h-4 sm:h-5 ml-1 bg-fern align-middle animate-pulse"
              />
            )}
          </p>
        ))}
      </div>
    </div>
  );
}
