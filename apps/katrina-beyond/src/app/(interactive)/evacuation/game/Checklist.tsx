import { PANEL } from "./types";
import type { ChecklistRow, RowState } from "./types";

const PITCH = 33.5;
const BOX = 22;

function Mark({ state }: { state: RowState }) {
  if (state === "pending") return null;
  return (
    <svg
      width={32}
      height={30}
      viewBox="0 0 32 30"
      className="pointer-events-none absolute"
      style={{ left: -4, top: -9 }}
      fill="none"
      stroke={state === "done" ? "#22c55e" : "#f26a2e"}
      strokeWidth={state === "done" ? 5 : 4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 16 L12 23 L27 4" />
    </svg>
  );
}

/** Right-hand checklist. `x` is the checkbox's left edge in panel-local px. */
export default function Checklist({
  rows,
  states,
  x = 1309,
}: {
  rows: ChecklistRow[];
  states: Record<string, RowState>;
  x?: number;
}) {
  if (rows.length === 0) return null;
  const top = (PANEL.h - rows.length * PITCH) / 2;
  return (
    <ul className="absolute m-0 list-none p-0" style={{ left: x, top }}>
      {rows.map((row) => {
        const state = states[row.id] ?? "pending";
        return (
          <li key={row.id} className="relative flex items-center whitespace-nowrap" style={{ height: PITCH }}>
            <span
              className="relative inline-block shrink-0"
              style={{
                width: BOX,
                height: BOX,
                border: "2px solid #aeb7c3",
                borderRadius: 2,
                opacity: state === "pending" ? 0.9 : 1,
              }}
            >
              <Mark state={state} />
            </span>
            <span style={{ marginLeft: 20, fontSize: 24, fontWeight: 400, lineHeight: 1, color: "#e4eaf2" }}>{row.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
