import { brand } from "@/content";

export default function Foot() {
  return (
    <footer className="vl-foot">
      <div className="wrap">
        <span>{brand.nameAr}، استوديو معماري</span>
        <span>
          {brand.socials.map((s) => (
            <a key={s.id} href={s.href} target="_blank" rel="noopener">{s.label}</a>
          ))}
        </span>
      </div>
    </footer>
  );
}
