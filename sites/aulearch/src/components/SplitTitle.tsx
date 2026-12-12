export default function SplitTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span className="split" aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="w" style={{ "--w": i } as React.CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
