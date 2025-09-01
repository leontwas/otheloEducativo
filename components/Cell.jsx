import "../styles/Board.css";

export default function Cell({ row, col, value, onClick }) {
  const colorClass = (row + col) % 2 === 0 ? "yellow" : "brown";

  return (
    <div className={`cell ${colorClass}`} onClick={onClick}>
      {value}
    </div>
  );
}
