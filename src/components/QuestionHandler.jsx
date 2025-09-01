import Swal from "sweetalert2";

export async function askQuestion(preguntas) {
  const randomIndex = Math.floor(Math.random() * preguntas.length);
  const pregunta = preguntas[randomIndex];
  let respuestaUsuario = "";

  // Configuración común para posicionar el modal a la derecha
  const modalConfig = {
    title: pregunta.question,
    showCancelButton: true,
    cancelButtonText: 'Cancelar',
    confirmButtonText: 'Confirmar',
    position: 'center-end', // Posiciona el modal a la derecha
    width: '420px',
    backdrop: 'rgba(0,0,0,0.4)',
    background: '#f8f9fa', // Fondo claro
    color: '#2c3e50', // Texto oscuro para contraste
    customClass: {
      container: 'swal-right-container',
      popup: 'swal-right-popup',
      title: 'swal-custom-title',
      htmlContainer: 'swal-custom-content'
    },
    // Estilos CSS inline para mayor control
    didOpen: () => {
      const popup = Swal.getPopup();
      popup.style.marginRight = '20px';
      popup.style.marginLeft = 'auto';
      popup.style.transform = 'none';
      popup.style.position = 'fixed';
      popup.style.right = '20px';
      popup.style.top = '50%';
      popup.style.transform = 'translateY(-50%)';
      popup.style.padding = '25px';
      popup.style.borderRadius = '12px';
      popup.style.boxShadow = '0 8px 32px rgba(0,0,0,0.12)';
    }
  };

  if (pregunta.type === "choice") {
    const { value } = await Swal.fire({
      ...modalConfig,
      input: "select",
      inputOptions: {
        '': 'Selecciona una opción...', // Primera opción vacía como placeholder
        ...pregunta.options.reduce((acc, op) => ({ ...acc, [op]: op }), {})
      },
      inputValidator: (value) => {
        if (!value || value === '') {
          return 'Debes seleccionar una opción';
        }
      }
    });
    respuestaUsuario = value;
  } else {
    const { value } = await Swal.fire({
      ...modalConfig,
      input: "text",
      inputLabel: "Tu respuesta:",
      inputPlaceholder: "Escribe aquí tu respuesta...",
    });
    respuestaUsuario = value;
  }

  const esCorrecto =
    respuestaUsuario &&
    respuestaUsuario.trim().toLowerCase() === pregunta.correctAnswer.toLowerCase();

  return { esCorrecto, pregunta };
}
