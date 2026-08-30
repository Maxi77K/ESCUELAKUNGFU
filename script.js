document.addEventListener("DOMContentLoaded", function () {
  const rutInput = document.getElementById("rut");
  const rutError = document.getElementById("rut-error");
  const form = document.getElementById("formInscripcion");

  // ==========================================
  // 1. FORMATEO DINÁMICO DEL RUT (XX.XXX.XXX-X)
  // ==========================================
  if (rutInput) {
    rutInput.addEventListener("input", function (e) {
      let valor = e.target.value.replace(/[^0-9kK]/g, "");
      if (valor.length > 9) valor = valor.slice(0, 9);

      if (valor.length > 1) {
        let cuerpo = valor.slice(0, -1);
        let dv = valor.slice(-1).toUpperCase();
        cuerpo = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        e.target.value = cuerpo + "-" + dv;
      } else {
        e.target.value = valor.toUpperCase();
      }

      if (valor.length >= 8) {
        if (!validarRutChileno(e.target.value)) {
          mostrarErrorRut("RUT inválido. Verifica los dígitos.");
        } else {
          limpiarErrorRut();
        }
      } else {
        limpiarErrorRut();
      }
    });
  }

  // ==========================================
  // 2. ALGORITMO MÓDULO 11
  // ==========================================
  function validarRutChileno(rutCompleto) {
    let limpio = rutCompleto.replace(/[\.\-]/g, "").toUpperCase();
    if (limpio.length < 8 || limpio.length > 9) return false;

    let cuerpo = limpio.slice(0, -1);
    let dv = limpio.slice(-1);

    let suma = 0;
    let multiplo = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += parseInt(cuerpo.charAt(i), 10) * multiplo;
      multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }

    let dvEsperado = 11 - (suma % 11);
    let dvCalculado = "";

    if (dvEsperado === 11) dvCalculado = "0";
    else if (dvEsperado === 10) dvCalculado = "K";
    else dvCalculado = dvEsperado.toString();

    return dv === dvCalculado;
  }

  function mostrarErrorRut(mensaje) {
    if (rutError) {
      rutError.textContent = mensaje;
      rutError.style.color = "#ff4d4d";
      rutError.style.fontSize = "0.85em";
      rutError.style.display = "block";
      rutError.style.marginTop = "4px";
    }
    if (rutInput) rutInput.style.borderColor = "#ff4d4d";
  }

  function limpiarErrorRut() {
    if (rutError) {
      rutError.textContent = "";
      rutError.style.display = "none";
    }
    if (rutInput) rutInput.style.borderColor = "#ffcc00";
  }

  // ==========================================
  // 3. ENVÍO DIRECTO A GOOGLE DESDE EL FRONTEND
  // ==========================================
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault(); // Evitamos recargar la página o ir a send_email.php

      if (rutInput && !validarRutChileno(rutInput.value)) {
        mostrarErrorRut("Por favor ingresa un RUT válido.");
        rutInput.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('input[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerText : "Enviar";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Enviando solicitud...";
      }

      const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbxayQG_uJZ5-TURiZ4Yhuc6wt-HCVmd3ki_ApYVFcvVusPujYD73y79JjvedolegCYo/exec";

      const formData = new FormData(form);
      const payload = {
        nombre: formData.get("nombre") || "",
        rut: formData.get("rut") || "",
        email: formData.get("email") || "",
        fecha: formData.get("fecha") || "",
        direccion: formData.get("direccion") || "",
        apoderado: formData.get("apoderado") || "",
        emergencia: formData.get("emergencia") || "",
        enfermedad: formData.get("enfermedad") || ""
      };

      // Envío vía fetch directo sin bloqueo de hosting
      fetch(GOOGLE_SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(() => {
        // Al enviar con no-cors, la respuesta se considera exitosa
        form.innerHTML = `
          <div class="text-center py-4" style="color: #fff;">
            <h2 style="color: #ffcc00;">✅ ¡Inscripción Enviada!</h2>
            <p class="mt-3">Tu solicitud ha sido registrada correctamente. El profesor se pondrá en contacto contigo pronto.</p>
            <a href="inscribete.php" class="btn mt-3" style="background-color: #ffcc00; color: #000; font-weight: bold; padding: 10px 20px; border-radius: 5px; text-decoration: none;">Volver al formulario</a>
          </div>
        `;
      })
      .catch((err) => {
        alert("Hubo un error al enviar el formulario. Intenta nuevamente.");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = originalText;
        }
      });
    });
  }
});