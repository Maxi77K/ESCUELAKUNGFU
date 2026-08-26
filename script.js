document.addEventListener("DOMContentLoaded", () => {
  console.log("Sitio cargado correctamente.");

  const form = document.getElementById("formInscripcion") || document.querySelector(".form-inscripcion");

  if (form) {
    const rutInput = document.getElementById("rut");
    const mensajeRut = document.getElementById("rut-error");

    function validarRut(rut) {
      const formato = /^\d{1,2}\.\d{3}\.\d{3}-[0-9K]$/;
      return formato.test(rut);
    }

    function mostrarAviso(texto) {
      if (mensajeRut) {
        mensajeRut.textContent = texto;
        mensajeRut.style.color = "orange";
        setTimeout(() => {
          mensajeRut.textContent = "";
        }, 2000);
      }
    }

    // 1. Manejo fluido de Backspace para no atascarse en el guion ni en los puntos
    rutInput.addEventListener("keydown", function(e) {
      if (e.key === "Backspace") {
        const pos = this.selectionStart;
        if (pos > 0) {
          const charAnterior = this.value[pos - 1];
          // Si estás parado justo después de un '-' o un '.', borra también el número anterior
          if (charAnterior === '-' || charAnterior === '.') {
            e.preventDefault();
            let digitos = this.value.replace(/[^0-9Kk]/g, '');
            // Elimina el último dígito
            digitos = digitos.slice(0, -1);
            this.value = formatearTextoRut(digitos);
          }
        }
      }
    });

    // 2. Bloqueo de caracteres: números siempre, K solo al final
    rutInput.addEventListener("keypress", function(e) {
      const char = e.key;
      const valorLimpio = this.value.replace(/[^0-9Kk]/g, '');

      if (char === 'k' || char === 'K') {
        if (valorLimpio.length < 7 || valorLimpio.length > 8) {
          e.preventDefault();
          mostrarAviso("⚠️ La letra K solo es válida al final (dígito verificador).");
          return;
        }
      } else if (!/^[0-9]$/.test(char)) {
        e.preventDefault();
        mostrarAviso("⚠️ Solo se permiten números.");
      }
    });

    // Función auxiliar para construir el formato progresivo
    function formatearTextoRut(v) {
      v = v.toUpperCase();
      if (v.length > 9) v = v.slice(0, 9);

      if (v.length <= 2) {
        return v;
      } else if (v.length <= 5) {
        return v.slice(0, 2) + "." + v.slice(2);
      } else if (v.length <= 8) {
        return v.slice(0, 2) + "." + v.slice(2, 5) + "." + v.slice(5);
      } else {
        return v.slice(0, 2) + "." + v.slice(2, 5) + "." + v.slice(5, 8) + "-" + v.slice(8);
      }
    }

    // 3. Formateo automático al escribir
    rutInput.addEventListener("input", function() {
      const limpio = this.value.replace(/[^0-9Kk]/g, '');
      const formateado = formatearTextoRut(limpio);
      this.value = formateado;

      // Validación visual en vivo
      if (mensajeRut) {
        if (formateado.length === 12) {
          if (validarRut(formateado)) {
            mensajeRut.textContent = "RUT válido ✅";
            mensajeRut.style.color = "green";
          } else {
            mensajeRut.textContent = "RUT inválido. Verifica el formato.";
            mensajeRut.style.color = "red";
          }
        } else {
          mensajeRut.textContent = "";
        }
      }
    });

    // 4. Validación al enviar
    form.addEventListener("submit", function(e) {
      if (!validarRut(rutInput.value)) {
        e.preventDefault();
        if (mensajeRut) {
          mensajeRut.textContent = "RUT inválido. Verifica el formato (Ej: 22.015.790-3).";
          mensajeRut.style.color = "red";
        }
        rutInput.focus();
      }
    });
  }
});