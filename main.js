// Espera a que todo el contenido del DOM esté cargado antes de ejecutar el script
document.addEventListener("DOMContentLoaded", function() {

  const form = document.getElementById("nutricionForm");
  const limpiarBtn = document.getElementById("limpiarHistorialBtn");

  // Cargar y mostrar el historial guardado al iniciar la página
  renderizarTablaHistorial();

  // Evento para el envío del formulario
  form.addEventListener("submit", function(e) {
    // ESTA LÍNEA ES LA MÁS IMPORTANTE PARA EVITAR QUE LA PÁGINA SE RECARGUE
    e.preventDefault(); 

    // --- 1. Obtener los datos del formulario ---
    const nombre = document.getElementById("nombre").value;
    const edad = parseInt(document.getElementById("edad").value);
    const sexo = document.getElementById("sexo").value;
    const peso = parseFloat(document.getElementById("peso").value);
    const alturaCm = parseFloat(document.getElementById("altura").value);
    const cintura = parseFloat(document.getElementById("cintura").value);

    // --- 2. Realizar los cálculos ---
    const alturaM = alturaCm / 100;
    const imc = calcularIMC(peso, alturaM);
    const clasificacionIMC = clasificarIMC(imc);
    
    let ica = null;
    let riesgoCardiometabolico = "";
    if (!isNaN(cintura) && cintura > 0) {
      ica = calcularICA(cintura, alturaCm);
      riesgoCardiometabolico = clasificarRiesgoICA(ica, sexo);
    }

    // --- 3. Crear un objeto con todos los datos para guardarlo ---
    const registro = {
      nombre,
      edad,
      sexo,
      peso,
      alturaCm,
      cintura: !isNaN(cintura) && cintura > 0 ? cintura : "N/A",
      imc,
      clasificacionIMC,
      ica,
      riesgoCardiometabolico
    };

    // --- 4. Guardar y mostrar ---
    mostrarResultados(registro);
    guardarRegistro(registro);
    renderizarTablaHistorial();
    
    // Limpiar el formulario para un nuevo ingreso
    form.reset();
  });

  // Evento para el botón de limpiar historial
  limpiarBtn.addEventListener("click", function() {
    if (confirm("¿Estás seguro de que quieres borrar todo el historial? Esta acción no se puede deshacer.")) {
      localStorage.removeItem('historialNutricional');
      renderizarTablaHistorial();
    }
  });

});

/**
 * Guarda un nuevo registro en el localStorage.
 * @param {object} registro - El objeto con los datos del paciente.
 */
function guardarRegistro(registro) {
  let historial = JSON.parse(localStorage.getItem('historialNutricional')) || [];
  historial.push(registro);
  localStorage.setItem('historialNutricional', JSON.stringify(historial));
}

/**
 * Lee los datos del localStorage y los muestra en una tabla HTML.
 */
function renderizarTablaHistorial() {
  const historial = JSON.parse(localStorage.getItem('historialNutricional')) || [];
  const tablaContainer = document.getElementById('tabla-historial');

  if (historial.length === 0) {
    tablaContainer.innerHTML = '<p class="text-center text-muted">No hay registros guardados.</p>';
    return;
  }

  let tablaHTML = `
    <table class="table table-striped table-hover">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Edad</th>
          <th>Sexo</th>
          <th>Peso (kg)</th>
          <th>Altura (cm)</th>
          <th>IMC</th>
          <th>Clasificación</th>
        </tr>
      </thead>
      <tbody>
  `;

  historial.forEach(registro => {
    tablaHTML += `
      <tr>
        <td>${registro.nombre}</td>
        <td>${registro.edad}</td>
        <td>${registro.sexo.charAt(0).toUpperCase() + registro.sexo.slice(1)}</td>
        <td>${registro.peso}</td>
        <td>${registro.alturaCm}</td>
        <td>${registro.imc.toFixed(2)}</td>
        <td>${registro.clasificacionIMC}</td>
      </tr>
    `;
  });

  tablaHTML += `
      </tbody>
    </table>
  `;

  tablaContainer.innerHTML = tablaHTML;
}

// --- Funciones de cálculo ---

function calcularIMC(peso, alturaM) {
  if (alturaM <= 0) return 0;
  return peso / (alturaM * alturaM);
}

function clasificarIMC(imc) {
  if (imc < 18.5) return "Bajo peso";
  if (imc < 24.9) return "Normal";
  if (imc < 29.9) return "Sobrepeso";
  return "Obesidad";
}

function calcularICA(cinturaCm, alturaCm) {
  if (alturaCm <= 0) return 0;
  return cinturaCm / alturaCm;
}

function clasificarRiesgoICA(ica, sexo) {
  if (ica > 0.5) {
    return "Riesgo cardiometabólico alto";
  } else {
    return "Riesgo cardiometabólico bajo";
  }
}

function mostrarResultados(datos) {
  const { nombre, edad, sexo, imc, clasificacionIMC, ica, riesgoCardiometabolico } = datos;
  const resultadoDiv = document.getElementById("resultado");

  let resultadoHTML = `
    <div style="width: 100%; text-align: left;">
      <h3>Resultados para ${nombre}</h3>
      <p><b>Edad:</b> ${edad} años</p>
      <p><b>Sexo:</b> ${sexo.charAt(0).toUpperCase() + sexo.slice(1)}</p>
      <hr>
      <p><b>Índice de Masa Corporal (IMC):</b> ${imc.toFixed(2)}</p>
      <p><b>Clasificación:</b> ${clasificacionIMC}</p>
  `;

  if (ica !== null) {
    resultadoHTML += `
      <hr>
      <p><b>Índice Cintura/Altura (ICA):</b> ${ica.toFixed(2)}</p>
      <p><b>Riesgo:</b> ${riesgoCardiometabolico}</p>
    `;
  }
  
  resultadoHTML += `</div>`;
  resultadoDiv.innerHTML = resultadoHTML;
}