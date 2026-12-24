interface Props {
  total: number;
  taken: number;
  className?: string;
}

/** How riders sit, front to back. The driver takes the other front seat. */
const rowsFor = (total: number) => {
  if (total <= 4) return [1, total - 1];
  return total === 5 ? [1, 2, 2] : [1, 3, 2];
};

/** The cab from above, facing right, with taken seats filled in. */
export default function CabSeats({ total, taken, className }: Props) {
  const rows = rowsFor(total);
  const width = 96 + rows.length * 34;
  const front = width - 74;
  const seats = rows.flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => {
      const spread = row === 0 ? 0 : count === 3 ? 23 : 32;
      const y = row === 0 ? 24 : 50 - (spread * (count - 1)) / 2 + i * spread - 10;
      return { x: front - row * 34, y };
    }),
  );

  return (
    <svg
      viewBox={`0 0 ${width} 100`}
      role="img"
      aria-label={`${taken} of ${total} seats taken`}
      className={className}
    >
      {[30, width - 52].map((x) => (
        <g key={x} fill="#000" stroke="var(--line)" strokeWidth="1">
          <rect x={x} y="1" width="22" height="10" rx="3" />
          <rect x={x} y="89" width="22" height="10" rx="3" />
        </g>
      ))}
      <rect x="2" y="6" width={width - 4} height="88" rx="24" fill="#ffc21a" stroke="#000" strokeWidth="2.5" />
      <path d={`M${width - 44} 17 Q${width - 25} 50 ${width - 44} 83 L${width - 50} 78 Q${width - 40} 50 ${width - 50} 22 Z`} fill="#000" />
      <path d="M17 20 Q9 50 17 80 L23 76 Q18 50 23 24 Z" fill="#000" />
      {/* Driver, on the right as in India */}
      <circle cx={front + 10} cy="66" r="8.5" fill="none" stroke="#000" strokeWidth="2.5" />
      <circle cx={front + 10} cy="66" r="2.5" fill="#000" />
      {seats.map(({ x, y }, i) => {
        const isTaken = i < taken;
        return (
          <g key={`${i}-${isTaken}`} className={isTaken ? 'seat-just-taken' : undefined}>
            <rect x={x} y={y} width="20" height="20" rx="5" fill={isTaken ? '#000' : '#fff'} stroke="#000" strokeWidth="2" />
            {isTaken && <circle cx={x + 10} cy={y + 10} r="4.5" fill="#ffc21a" />}
          </g>
        );
      })}
    </svg>
  );
}
