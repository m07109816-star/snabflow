import { useId } from "react";

// Small product illustrations follow the shape of each fitting.
export function Product({ id }: { id: number }) {
  const key = useId(),
    paint = "url(#" + key + ")";
  const tube = (x: number, y: number, len: number, a = 0, r = 9) => (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect y={-r} width={len} height={r * 2} fill={paint} rx="1.4" />
      <rect
        y={-r - 1}
        width="7"
        height={r * 2 + 2}
        fill={paint}
        stroke="#8291a6"
        strokeWidth=".5"
        rx="1"
      />
      <ellipse
        cy="0"
        rx={r * 0.46}
        ry={r + 1}
        fill="#b9c7d8"
        stroke="#eef3f9"
      />
      <ellipse rx={r * 0.36} ry={r - 1} fill="#485975" />
    </g>
  );
  return (
    <svg width="46" height="46" viewBox="0 0 54 54" aria-hidden="true">
      <defs>
        <linearGradient id={key} x2="0" y2="1">
          {["#8798ad", "#edf3f8", "#becbd9", "#8697ae", "#596d88"].map(
            (c, i) => (
              <stop key={c} offset={i / 4} stopColor={c} />
            ),
          )}
        </linearGradient>
      </defs>
      <ellipse cx="27" cy="43" rx="17" ry="2" fill="#e1e7ef" />
      {id === 3 || id === 4 ? (
        <>
          {tube(29, 12, 20, 90)}
          {tube(12, 36, 23, id === 3 ? -28 : -12)}
        </>
      ) : id === 7 ? (
        tube(19, 30, 16, -22, 13)
      ) : (
        <>
          {tube(11, 34, 37, -24, id === 6 || id === 8 ? 11 : 9)}
          {(id === 5 || id === 10) && tube(19, 12, 19, 60, 7)}
          {id === 9 && (
            <rect
              x="18"
              y="12"
              width="20"
              height="13"
              rx="3"
              transform="rotate(-23 28 18)"
              fill="#516581"
            />
          )}
        </>
      )}
    </svg>
  );
}
