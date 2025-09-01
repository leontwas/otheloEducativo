import React, { useEffect, useState, useCallback } from "react";
import Cell from "./Cell";
import { askQuestion } from "./QuestionHandler";
import Swal from "sweetalert2";
import "../styles/Board.css";

const BOARD_SIZE = 8;
const EMPTY_BOARD = Array(BOARD_SIZE)
  .fill(null)
  .map(() => Array(BOARD_SIZE).fill(""));

// Coordenadas del tablero
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Función utilitaria movida fuera del componente para evitar el problema de dependencias
const getFlippablePieces = (board, row, col, player) => {
  const opponent = player === "⚫" ? "⚪" : "⚫";
  const directions = [
    [0, 1], [1, 0], [0, -1], [-1, 0],
    [1, 1], [-1, -1], [1, -1], [-1, 1]
  ];
  let totalFlips = [];

  directions.forEach(([dx, dy]) => {
    let r = row + dx;
    let c = col + dy;
    const flipList = [];

    // Buscar fichas del oponente en esta dirección
    while (
      r >= 0 && r < BOARD_SIZE &&
      c >= 0 && c < BOARD_SIZE &&
      board[r][c] === opponent
    ) {
      flipList.push([r, c]);
      r += dx;
      c += dy;
    }

    // Si encontramos una ficha propia al final, las fichas intermedias se pueden voltear
    if (
      r >= 0 && r < BOARD_SIZE &&
      c >= 0 && c < BOARD_SIZE &&
      board[r][c] === player &&
      flipList.length > 0
    ) {
      totalFlips = totalFlips.concat(flipList);
    }
  });

  return totalFlips;
};

export default function Board({ preguntas }) {
  const [cells, setCells] = useState(EMPTY_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState("⚫");
  const [validMoves, setValidMoves] = useState([]);

  // Inicializar tablero
  useEffect(() => {
    const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
    newCells[3][3] = "⚪";
    newCells[3][4] = "⚫";
    newCells[4][3] = "⚫";
    newCells[4][4] = "⚪";
    setCells(newCells);
  }, []);

  // Calcular movimientos válidos y verificar condiciones de juego
  useEffect(() => {
    const calculateValidMoves = () => {
      const moves = [];
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          if (!cells[row][col]) {
            const flips = getFlippablePieces(cells, row, col, currentPlayer);
            if (flips.length > 0) {
              moves.push([row, col]);
            }
          }
        }
      }
      return moves;
    };

    const countPieces = () => {
      let blackCount = 0;
      let whiteCount = 0;
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          if (cells[row][col] === "⚫") blackCount++;
          else if (cells[row][col] === "⚪") whiteCount++;
        }
      }
      return { blackCount, whiteCount };
    };

    const moves = calculateValidMoves();
    setValidMoves(moves);

    // Verificar condiciones de finalización después de calcular movimientos
    const { blackCount, whiteCount } = countPieces();
    
    // Regla 1: Si un jugador se queda sin fichas, el rival gana
    if (blackCount === 0 && whiteCount > 0) {
      Swal.fire({
        title: "¡Juego Terminado!",
        text: "🎉 ¡Jugador Blanco (⚪) GANA! El negro se quedó sin fichas.",
        icon: "success",
        confirmButtonText: "Nueva Partida",
        background: "#1a5d1a",
        color: "#ffffff"
      }).then(() => {
        // Reiniciar juego
        const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
        newCells[3][3] = "⚪";
        newCells[3][4] = "⚫";
        newCells[4][3] = "⚫";
        newCells[4][4] = "⚪";
        setCells(newCells);
        setCurrentPlayer("⚫");
      });
      return;
    }
    
    if (whiteCount === 0 && blackCount > 0) {
      Swal.fire({
        title: "¡Juego Terminado!",
        text: "🎉 ¡Jugador Negro (⚫) GANA! El blanco se quedó sin fichas.",
        icon: "success",
        confirmButtonText: "Nueva Partida",
        background: "#1a5d1a",
        color: "#ffffff"
      }).then(() => {
        // Reiniciar juego
        const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
        newCells[3][3] = "⚪";
        newCells[3][4] = "⚫";
        newCells[4][3] = "⚫";
        newCells[4][4] = "⚪";
        setCells(newCells);
        setCurrentPlayer("⚫");
      });
      return;
    }

    // Regla 2: Si el jugador actual no tiene movimientos válidos pero tiene fichas
    if (moves.length === 0 && (
      (currentPlayer === "⚫" && blackCount > 0) || 
      (currentPlayer === "⚪" && whiteCount > 0)
    )) {
      // Verificar si el rival tiene movimientos disponibles
      const rival = currentPlayer === "⚫" ? "⚪" : "⚫";
      const rivalMoves = [];
      
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          if (!cells[row][col]) {
            const flips = getFlippablePieces(cells, row, col, rival);
            if (flips.length > 0) {
              rivalMoves.push([row, col]);
            }
          }
        }
      }

      if (rivalMoves.length > 0) {
        // El rival tiene movimientos, pasar turno
        const playerName = currentPlayer === "⚫" ? "Negro" : "Blanco";
        const rivalName = rival === "⚫" ? "Negro" : "Blanco";
        
        Swal.fire({
          title: "Turno Pasado",
          text: `Jugador ${playerName} no tiene movimientos válidos. Turno para ${rivalName}.`,
          icon: "info",
          timer: 2500,
          showConfirmButton: false,
          background: "#2c2c2c",
          color: "#ffffff"
        });
        
        setCurrentPlayer(rival);
      } else {
        // Ningún jugador puede mover, fin del juego por puntuación
        if (blackCount > whiteCount) {
          Swal.fire({
            title: "¡Juego Terminado!",
            text: `🎉 ¡Jugador Negro (⚫) GANA!\nPuntuación: Negro ${blackCount} - Blanco ${whiteCount}`,
            icon: "success",
            confirmButtonText: "Nueva Partida",
            background: "#1a5d1a",
            color: "#ffffff"
          }).then(() => {
            // Reiniciar juego
            const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
            newCells[3][3] = "⚪";
            newCells[3][4] = "⚫";
            newCells[4][3] = "⚫";
            newCells[4][4] = "⚪";
            setCells(newCells);
            setCurrentPlayer("⚫");
          });
        } else if (whiteCount > blackCount) {
          Swal.fire({
            title: "¡Juego Terminado!",
            text: `🎉 ¡Jugador Blanco (⚪) GANA!\nPuntuación: Blanco ${whiteCount} - Negro ${blackCount}`,
            icon: "success",
            confirmButtonText: "Nueva Partida",
            background: "#1a5d1a",
            color: "#ffffff"
          }).then(() => {
            // Reiniciar juego
            const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
            newCells[3][3] = "⚪";
            newCells[3][4] = "⚫";
            newCells[4][3] = "⚫";
            newCells[4][4] = "⚪";
            setCells(newCells);
            setCurrentPlayer("⚫");
          });
        } else {
          Swal.fire({
            title: "¡Empate!",
            text: `🤝 ¡Empate!\nPuntuación: Negro ${blackCount} - Blanco ${whiteCount}`,
            icon: "info",
            confirmButtonText: "Nueva Partida",
            background: "#2c2c2c",
            color: "#ffffff"
          }).then(() => {
            // Reiniciar juego
            const newCells = JSON.parse(JSON.stringify(EMPTY_BOARD));
            newCells[3][3] = "⚪";
            newCells[3][4] = "⚫";
            newCells[4][3] = "⚫";
            newCells[4][4] = "⚪";
            setCells(newCells);
            setCurrentPlayer("⚫");
          });
        }
      }
    }
  }, [cells, currentPlayer]); // Ahora no necesitamos incluir getFlippablePieces

  // Verificar si una posición es un movimiento válido
  const isValidMove = useCallback((row, col) => {
    return validMoves.some(([validRow, validCol]) => 
      validRow === row && validCol === col
    );
  }, [validMoves]);

  // Manejar click en celda
  const handleClick = async (row, col) => {
    if (cells[row][col]) return;

    const tempBoard = cells.map(r => [...r]);
    const flips = getFlippablePieces(tempBoard, row, col, currentPlayer);

    // Validación de movimiento
    if (flips.length === 0) {
      const coordinate = `${LETTERS[col]}${NUMBERS[7-row]}`;
      Swal.fire({
        title: "Movimiento inválido",
        text: `No puedes colocar en ${coordinate}. Debes convertir al menos una ficha rival.`,
        icon: "warning",
        toast: true,
        position: "top-end",
        timer: 2500,
        customClass: { popup: "swal-move-right" },
        showConfirmButton: false,
        background: "#2c2c2c",
        color: "#ffffff"
      });
      return;
    }

    // Colocar ficha temporalmente
    tempBoard[row][col] = currentPlayer;
    setCells([...tempBoard]);

    try {
      const { esCorrecto } = await askQuestion(preguntas);
      const rival = currentPlayer === "⚫" ? "⚪" : "⚫";
      const coordinate = `${LETTERS[col]}${NUMBERS[7-row]}`;

      if (esCorrecto) {
        // Respuesta correcta: voltear fichas según reglas
        flips.forEach(([r, c]) => {
          tempBoard[r][c] = currentPlayer;
        });
        
        Swal.fire({
          title: "¡Correcto!",
          text: `Jugada en ${coordinate} exitosa`,
          icon: "success",
          toast: true,
          position: "top-end",
          timer: 1500,
          showConfirmButton: false,
          background: "#1a5d1a",
          color: "#ffffff"
        });
      } else {
        // Respuesta incorrecta: la ficha se convierte al rival
        tempBoard[row][col] = rival;
        const rivalFlips = getFlippablePieces(tempBoard, row, col, rival);
        rivalFlips.forEach(([r, c]) => {
          tempBoard[r][c] = rival;
        });
        
        Swal.fire({
          title: "Incorrecto",
          text: `Tu ficha en ${coordinate} se convirtió al rival`,
          icon: "error",
          toast: true,
          position: "top-end",
          timer: 2000,
          showConfirmButton: false,
          background: "#5d1a1a",
          color: "#ffffff"
        });
      }

      setCurrentPlayer(rival);
      setCells([...tempBoard]);

    } catch (error) {
      console.error("Error al procesar pregunta:", error);
      // Revertir el movimiento en caso de error
      tempBoard[row][col] = "";
      setCells([...tempBoard]);
    }
  };

  return (
    <div className="board-container">
      <div className="turn-counter">
        Turno: {currentPlayer}
      </div>
      
      {/* Contador de puntuación */}
      <div className="score-counter">
        <div className="score-item">
          <span className="score-label">⚫ Negro:</span>
          <span className="score-value">
            {cells.flat().filter(cell => cell === "⚫").length}
          </span>
        </div>
        <div className="score-item">
          <span className="score-label">⚪ Blanco:</span>
          <span className="score-value">
            {cells.flat().filter(cell => cell === "⚪").length}
          </span>
        </div>
      </div>
      
      <div className="board-wrapper">
        {/* Coordenadas verticales (números 1-8) */}
        <div className="coordinates-vertical">
          {NUMBERS.map(number => (
            <span key={number}>{number}</span>
          ))}
        </div>
        
        {/* Tablero principal */}
        <div className="board">
          {cells.map((row, i) =>
            row.map((cell, j) => (
              <Cell
                key={`${i}-${j}`}
                row={i}
                col={j}
                value={cell}
                onClick={() => handleClick(i, j)}
                isValidMove={isValidMove(i, j)}
              />
            ))
          )}
        </div>
        
        {/* Coordenadas horizontales (letras A-H) */}
        <div className="coordinates-horizontal">
          {LETTERS.map(letter => (
            <span key={letter}>{letter}</span>
          ))}
        </div>
      </div>
    </div>
  );
}