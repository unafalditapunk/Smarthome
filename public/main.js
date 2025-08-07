const boton = document.getElementById("btnDesactivar");
const socket = io();
const tbody = document.getElementById("alarm-body");

socket.on("alarm", (data) => {
  let fecha = new Date();
  const dia = fecha.toLocaleDateString();
  const hora = fecha.toLocaleTimeString();
  const msg = "Pueden estar entrando a tu casa!";
  let dataSend = { dia, hora, msg };
  const tbody = document.getElementById("alarm-body");

  // Separar fecha y hora actuales

  sendData(dataSend);

  // Crear nueva fila

  const fila = document.createElement("tr");

  fila.innerHTML = `<td>${dia}</td><td>${hora}</td><td>${msg}</td>`;
  tbody.prepend(fila);
});
function toggleDesactivar() {
  boton.classList.toggle("activo");
  if (boton.classList.contains("activo")) {
    boton.textContent = "SEGURIDAD ACTIVADA";
    sendBoolean(false);
  } else {
    boton.textContent = "SEGURIDAD DESACTIVADA";
    sendBoolean(true);
  }
}
function sendBoolean(value) {
  fetch("/set-inside-home", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ value }),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Respuesta del servidor:", data);
    })
    .catch((error) => {
      console.error("Error al enviar valor:", error);
    });
}
function sendData(value) {
  console.log(value);

  fetch("/set-data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ value }),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Respuesta del servidor:", data);
    })
    .catch((error) => {
      console.error("Error al enviar valor:", error);
    });
}
