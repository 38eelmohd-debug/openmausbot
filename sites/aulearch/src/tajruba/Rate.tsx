"use client";

import Link from "next/link";
import { Fragment, useId, useState } from "react";
import { brand } from "@/content";
import { page, stages, type StageId } from "@/journey/data";
import { contractors, providers } from "@/journey/providers";
import { copy } from "./copy";

type Vote = "up" | "down";
type Answer = { vote?: Vote; note: string };
type UsId = (typeof copy.us.who)[number]["id"];
type ShareId = (typeof copy.us.share)[number]["id"];
type Person = { key: string; name: string; place?: string; own?: boolean };

const listed = stages.map((s) => ({
  id: s.id,
  label: s.short,
  phase: s.phase,
  people: (s.group === "build"
    ? contractors.map((c) => ({ name: c.name, place: c.city }))
    : providers[s.group].map((p) => ({ name: p.name, place: p.place }))
  ).map((p): Person => ({ ...p, key: `${s.id}:${p.name}` })),
}));

const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();

function Thumb({ down }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={down ? { rotate: "180deg" } : undefined}>
      <path d="M3 10.5h4V20H3zM7 11l4-7.5c1.7 0 2.6 1.2 2.3 2.8L12.7 9.5h5.8c1.3 0 2.2 1.2 1.9 2.4l-1.6 6.4c-.2 1-1 1.7-2.1 1.7H7" />
    </svg>
  );
}

function AddName({ label, onAdd }: { label: string; onAdd: (name: string) => boolean }) {
  const id = useId();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="rate-add"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        if (onAdd(name.trim())) setName("");
        else setError(copy.exists);
      }}
    >
      <label htmlFor={id}>{copy.addLabel}</label>
      <div>
        <input
          id={id}
          value={name}
          maxLength={80}
          autoComplete="off"
          aria-describedby={`${id}-e`}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
        />
        <button type="submit" aria-label={`${copy.add}: ${label}`}>
          {copy.add}
        </button>
      </div>
      <p id={`${id}-e`} role="status">
        {error}
      </p>
    </form>
  );
}

function Row({
  person,
  answer,
  onVote,
  onNote,
  onRemove,
}: {
  person: Person;
  answer?: Answer;
  onVote: (v: Vote) => void;
  onNote: (n: string) => void;
  onRemove?: () => void;
}) {
  const id = useId();
  return (
    <li>
      <div className="rate-row">
        <p>
          <strong>{person.name}</strong>
          <span>
            {person.own ? copy.added : person.place}
            {onRemove ? (
              <button type="button" className="tlink" onClick={onRemove} aria-label={`${copy.remove}: ${person.name}`}>
                {copy.remove}
              </button>
            ) : null}
          </span>
        </p>
        <div className="rate-votes">
          {(["up", "down"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={answer?.vote === v}
              aria-label={`${copy[v]}: ${person.name}`}
              title={copy[v]}
              onClick={() => onVote(v)}
            >
              <Thumb down={v === "down"} />
            </button>
          ))}
        </div>
      </div>
      {answer?.vote ? (
        <div className="rate-note">
          <label htmlFor={id}>
            <b>{copy[answer.vote]}.</b> {copy.note}
          </label>
          <textarea
            id={id}
            rows={2}
            maxLength={400}
            placeholder={copy.noteHint}
            value={answer.note}
            onChange={(e) => onNote(e.target.value)}
          />
        </div>
      ) : null}
    </li>
  );
}

export default function Rate() {
  const [own, setOwn] = useState<Partial<Record<StageId, Person[]>>>({});
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [consent, setConsent] = useState(false);
  const [us, setUs] = useState<Partial<Record<UsId, string>>>({});
  const [share, setShare] = useState<ShareId | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const groups = listed.map((g) => ({ ...g, people: [...g.people, ...(own[g.id] ?? [])] }));
  const voted = (p: Person) => Boolean(answers[p.key]?.vote);
  const total = groups.reduce((n, g) => n + g.people.filter(voted).length, 0);
  const waiting = groups.flatMap((g) => g.people).find((p) => p.own && !voted(p));

  const vote = (key: string, v: Vote) => {
    setError("");
    setAnswers((old) => {
      const was = old[key];
      return { ...old, [key]: { note: was?.note ?? "", vote: was?.vote === v ? undefined : v } };
    });
  };
  const add = (g: (typeof groups)[number], name: string) => {
    if (g.people.some((p) => same(p.name, name))) return false;
    setError("");
    setOwn((old) => ({ ...old, [g.id]: [...(old[g.id] ?? []), { key: `${g.id}:${name}`, name, own: true }] }));
    return true;
  };
  const remove = (g: StageId, key: string) => {
    setError("");
    setOwn((old) => ({ ...old, [g]: old[g]?.filter((p) => p.key !== key) }));
    setAnswers((old) => ({ ...old, [key]: { note: "" } }));
  };

  const told = copy.us.who.filter((w) => us[w.id]?.trim());
  const toggleUs = (id: UsId) => {
    setError("");
    setUs((old) => ({ ...old, [id]: old[id] === undefined ? "" : undefined }));
  };
  const problem = () => {
    if (waiting) return copy.needsVote(waiting.name);
    if (!total && !told.length) return copy.empty;
    if (told.length && !share) return copy.us.needsShare;
    if (told.length && share === "named" && !name.trim()) return copy.us.needsName;
    return "";
  };

  const message = [
    copy.message.open,
    ...groups.flatMap((g) => {
      const people = g.people.filter(voted);
      if (!people.length) return [];
      return [
        "",
        `*${g.label}*`,
        ...people.flatMap((p) => {
          const a = answers[p.key];
          // Words, not emoji: WhatsApp on Windows turns emoji from a link into "�".
          const line = `${copy[a.vote!]}: ${p.name}${p.own ? ` (${copy.message.added})` : ""}`;
          return a.note.trim() ? [line, `${copy.message.note}: ${a.note.trim()}`] : [line];
        }),
      ];
    }),
    ...(total ? ["", consent ? copy.message.yes : copy.message.no] : []),
    ...told.flatMap((w) => ["", `*${copy.message.us(w.label)}*`, us[w.id]!.trim()]),
    ...(told.length && share
      ? ["", share === "named" ? copy.message.named(name.trim()) : copy.message[share]]
      : []),
  ].join("\n");

  return (
    <div className="rate">
      <header className="wrap">
        <Link href="/" className="rate-brand">
          {brand.nameAr}
        </Link>
        <h1>{copy.title}</h1>
        <p>{copy.lead}</p>
        <p className="rate-promise">{copy.promise}</p>
      </header>

      <main className="wrap">
        {groups.map((g, i) => {
          const n = g.people.filter(voted).length;
          return (
            <Fragment key={g.id}>
              {i === 0 || groups[i - 1].phase !== g.phase ? (
                <p className="rate-phase">{page.phases[g.phase]}</p>
              ) : null}
              <details>
                <summary>
                  <h2>{g.label}</h2>
                  <span>{n ? copy.picked(n) : null}</span>
                </summary>
                <ul>
                  {g.people.map((p) => (
                    <Row
                      key={p.key}
                      person={p}
                      answer={answers[p.key]}
                      onVote={(v) => vote(p.key, v)}
                      onNote={(note) => setAnswers((old) => ({ ...old, [p.key]: { ...old[p.key], note } }))}
                      onRemove={p.own ? () => remove(g.id, p.key) : undefined}
                    />
                  ))}
                </ul>
                <AddName label={g.label} onAdd={(name) => add(g, name)} />
              </details>
            </Fragment>
          );
        })}

        {total ? (
          <label className="rate-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{copy.consent}</span>
          </label>
        ) : null}

        <section className="rate-us" aria-labelledby="us-title">
          <h2 id="us-title">{copy.us.title}</h2>
          <p>{copy.us.lead}</p>
          <div className="rate-chips">
            {copy.us.who.map((w) => (
              <button key={w.id} type="button" aria-pressed={us[w.id] !== undefined} onClick={() => toggleUs(w.id)}>
                {w.label}
              </button>
            ))}
          </div>
          {copy.us.who.map((w) =>
            us[w.id] === undefined ? null : (
              <div key={w.id} className="rate-note">
                <label htmlFor={`us-${w.id}`}>
                  <b>{copy.us.write(w.label)}</b>
                </label>
                <textarea
                  id={`us-${w.id}`}
                  rows={4}
                  maxLength={1000}
                  value={us[w.id]}
                  onChange={(e) => {
                    setError("");
                    setUs((old) => ({ ...old, [w.id]: e.target.value }));
                  }}
                />
              </div>
            ),
          )}
          {told.length ? (
            <fieldset>
              <legend>{copy.us.shareLabel}</legend>
              {copy.us.share.map((s) => (
                <label key={s.id}>
                  <input
                    type="radio"
                    name="share"
                    checked={share === s.id}
                    onChange={() => {
                      setError("");
                      setShare(s.id);
                    }}
                  />
                  <span>{s.label}</span>
                </label>
              ))}
              {share === "named" ? (
                <div className="rate-name">
                  <label htmlFor="us-name">{copy.us.name}</label>
                  <input
                    id="us-name"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={name}
                    onChange={(e) => {
                      setError("");
                      setName(e.target.value);
                    }}
                  />
                </div>
              ) : null}
            </fieldset>
          ) : null}
        </section>

        <div className="rate-send">
          <a
            className="btn btn-primary"
            href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener"
            onClick={(e) => {
              const missing = problem();
              if (missing) e.preventDefault();
              setError(missing);
            }}
          >
            {copy.send}
          </a>
          <p role="status">{error || copy.sendNote}</p>
        </div>
      </main>
    </div>
  );
}
