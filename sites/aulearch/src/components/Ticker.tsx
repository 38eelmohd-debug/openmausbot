import { ticker } from "@/content";

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="ticker-row" aria-hidden={hidden || undefined}>
      {ticker.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export default function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
