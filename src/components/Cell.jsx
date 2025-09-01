import "../styles/Board.css";

export default function Cell({ row, col, value, onClick, isValidMove }) {
  const colorClass = (row + col) % 2 === 0 ? "yellow" : "brown";
  const validMoveClass = isValidMove && !value ? "valid-move" : "";
  
  return (
    <div 
      className={`cell ${colorClass} ${validMoveClass}`} 
      onClick={onClick}
      style={{ 
        position: 'relative',
        transition: 'all 0.2s ease'
      }}
    >
      {value}
    </div>
  );
}