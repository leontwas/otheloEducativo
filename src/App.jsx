// App.jsx
import React, { useEffect, useState } from "react";
import Board from "./components/Board";

function App() {
  const [preguntas, setPreguntas] = useState([]);

  useEffect(() => {
    fetch("/preguntas.json")
      .then(res => res.json())
      .then(data => setPreguntas(data))
      .catch(error => {
        console.error("Error cargando preguntas:", error);
        // Preguntas de ejemplo en caso de error
        setPreguntas([
          {
            pregunta: "¿Cuál es la capital de Francia?",
            opciones: ["Londres", "París", "Madrid", "Roma"],
            respuesta: "París"
          }
        ]);
      });
  }, []);

  if (preguntas.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#222',
        color: "#fff", 
        fontSize: '1.5rem'
      }}>
        Cargando preguntas...
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: "#222",
      minHeight: "100vh",
      color: "white",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      boxSizing: "border-box"
    }}>
      <h1 style={{ 
        marginBottom: "20px", 
        textAlign: "center",
        fontSize: "2.5rem",
        fontWeight: "bold",
        textShadow: "2px 2px 4px rgba(0,0,0,0.5)"
      }}>
        Othello Educativo
      </h1>
      <Board preguntas={preguntas} />
    </div>
  );
}

export default App;