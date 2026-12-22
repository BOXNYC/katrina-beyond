import { STAGE } from "./types";

export default function Header() {
  return (
    <div className="pointer-events-none absolute left-0 top-0" style={{ width: STAGE.w, height: 76 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: STAGE.w,
          top: 12,
          height: 50,
          textAlign: "center",
          color: "#fff",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontWeight: 300,
          fontSize: 38,
          lineHeight: "50px",
        }}
      >
        Prepare &amp; Evacuate
      </div>
      <div style={{ position: "absolute", left: 0, top: 75, width: STAGE.w, height: 1.5, background: "#7fa6c8" }} />
    </div>
  );
}
