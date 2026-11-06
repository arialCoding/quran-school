const TICKS = 30;

export default function ProgressBar({ value }) {
  const filled = Math.round((value / 100) * TICKS);
  const tone = value < 50 ? "warn" : "ok";

  return (
    <div
      className="ticks"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {Array.from({ length: TICKS }, (_, index) => {
        const tick = TICKS - 1 - index;
        const isFilled = tick < filled;
        const isEdge = tick === filled - 1;
        const className = isFilled
          ? isEdge && tone === "warn"
            ? "tick tick-edge"
            : "tick tick-on"
          : "tick";

        return <span key={index} className={className} />;
      })}
    </div>
  );
}
