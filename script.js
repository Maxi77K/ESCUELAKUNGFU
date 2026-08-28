document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formInscripcion") || document.querySelector(".form-inscripcion");

  if (form) {
    const rutInput = document.getElementById("rut");

    function validarRut(rut) {
      const formato = /^\d{1,2}\.\d{3}\.\d{3}-[0-9Kk]$/;
      return formato.test(rut);
    }

    // 1. Manejo fluido de Backspace
    rutInput.addEventListener("keydown", function(e) {
      if (e.key === "Backspace") {
        const pos = this.selectionStart;
        if (pos > 0) {
          const charAnterior = this.value[pos - 1];
          if (charAnterior === '-' || charAnterior === '.') {
            e.preventDefault();
            let digitos = this.value.replace(/[^0-9Kk]/g, '');
            digitos = digitos.slice(0, -1);
            this.value = formatearTextoRut(digitos);
          }
        }
      }
    });

    // 2. Bloqueo de caracteres no permitidos
    rutInput.addEventListener("keypress", function(e) {
      const char = e.key;
      const valorLimpio = this.value.replace(/[^0-9Kk]/g, '');

      if (char === 'k' || char === 'K') {
        if (valorLimpio.length < 7 || valorLimpio.length > 8) {
          e.preventDefault();
        }
      } else if (!/^[0-9]$/.test(char)) {
        e.preventDefault();
      }
    });

    // Construcción del formato progresivo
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

    // 3. Formateo y feedback visual en los bordes
    rutInput.addEventListener("input", function() {
      const limpio = this.value.replace(/[^0-9Kk]/g, '');
      const formateado = formatearTextoRut(limpio);
      this.value = formateado;

      if (formateado.length >= 11) {
        if (validarRut(formateado)) {
          this.style.borderColor = "#00ff7f"; // Borde verde si es correcto
          this.setCustomValidity("");
        } else {
          this.style.borderColor = "#ffcc00";
          this.setCustomValidity("Ingresa el RUT completo (Ej: 22.015.790-3)");
        }
      } else {
        this.style.borderColor = "#ffcc00"; // Borde amarillo por defecto
        this.setCustomValidity("");
      }
    });

    // 4. Alerta al intentar enviar
    form.addEventListener("submit", function(e) {
      if (!validarRut(rutInput.value)) {
        e.preventDefault();
        rutInput.style.borderColor = "#ff4444"; // Borde rojo si intenta enviar incompleto
        rutInput.setCustomValidity("Debes ingresar un RUT válido (Ej: 22.015.790-3)");
        rutInput.reportValidity();
        rutInput.focus();
      } else {
        rutInput.setCustomValidity("");
      }
    });
  }
});