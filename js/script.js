
var incrementos = {
  pollo:       0.78,
  otrasCarnes: 0.30,
  papa:        0.60,
  verduras:    0.70,
  arroz:       0.30,
  huevo:       0.50,
  aceite:      0.25
};

var nombres = {
  pollo:       " Pollo",
  otrasCarnes: " Otras carnes",
  papa:        " Papa",
  verduras:    " Verduras",
  arroz:       " Arroz",
  huevo:       " Huevo",
  aceite:      " Aceite"
};

var graficoPrevio = null;

function formatBs(num) {
  return "Bs. " + num.toFixed(2);
}

function mostrarError(id, msg) {
  document.getElementById("err_" + id).textContent = msg;
  if (msg !== "") {
    document.getElementById(id).classList.add("error");
  } else {
    document.getElementById(id).classList.remove("error");
  }
}

function limpiarErrores() {
  var ids = Object.keys(incrementos);
  for (var i = 0; i < ids.length; i++) {
    mostrarError(ids[i], "");
  }
  document.getElementById("mensajeError").style.display = "none";
}

function cargarCaso(pollo, otrasCarnes, papa, verduras, arroz, huevo, aceite) {
  document.getElementById("pollo").value       = pollo;
  document.getElementById("otrasCarnes").value = otrasCarnes;
  document.getElementById("papa").value        = papa;
  document.getElementById("verduras").value    = verduras;
  document.getElementById("arroz").value       = arroz;
  document.getElementById("huevo").value       = huevo;
  document.getElementById("aceite").value      = aceite;

  limpiarErrores();
  document.getElementById("resultados").style.display = "none";
  document.getElementById("simulador").scrollIntoView({ behavior: "smooth" });
}

function limpiarFormulario() {
  var ids = Object.keys(incrementos);
  for (var i = 0; i < ids.length; i++) {
    document.getElementById(ids[i]).value = "";
    mostrarError(ids[i], "");
  }
  document.getElementById("mensajeError").style.display = "none";
  document.getElementById("resultados").style.display = "none";

  if (graficoPrevio) {
    graficoPrevio.destroy();
    graficoPrevio = null;
  }
}

function onCalcular() {
  limpiarErrores();

  var ids = Object.keys(incrementos);
  var valores = {};
  var hayErrores = false;

  for (var i = 0; i < ids.length; i++) {
    var id  = ids[i];
    var raw = document.getElementById(id).value.trim();

    if (raw === "") {
      mostrarError(id, "Campo requerido");
      hayErrores = true;
    } else {
      var num = parseFloat(raw);
      if (isNaN(num) || num < 0) {
        mostrarError(id, "Ingresá un número positivo");
        hayErrores = true;
      } else {
        valores[id] = num;
      }
    }
  }

  if (hayErrores) {
    document.getElementById("mensajeError").textContent   = "⚠ Revisá los campos marcados antes de continuar.";
    document.getElementById("mensajeError").style.display = "block";
    return;
  }

  var totalAntes   = 0;
  var totalDespues = 0;

  for (var i = 0; i < ids.length; i++) {
    var id = ids[i];
    totalAntes   += valores[id];
    totalDespues += valores[id] * (1 + incrementos[id]);
  }

  var diferencia = totalDespues - totalAntes;
  var porcentaje = (diferencia / totalAntes) * 100;

  document.getElementById("sumAntes").textContent   = formatBs(totalAntes);
  document.getElementById("sumDespues").textContent = formatBs(totalDespues);
  document.getElementById("sumDiff").textContent    = "+" + formatBs(diferencia);
  document.getElementById("sumPct").textContent     = "+" + porcentaje.toFixed(1) + "%";

  var banner = document.getElementById("bannerImpacto");
  if (porcentaje < 15) {
    banner.className = "banner-impacto impacto-bajo";
    document.getElementById("bIcono").textContent  = "";
    document.getElementById("bNombre").textContent = "Impacto Bajo";
    document.getElementById("bDesc").textContent   = "El gasto familiar aumenta de forma leve. La canasta aún es manejable.";
  } else if (porcentaje < 35) {
    banner.className = "banner-impacto impacto-moderado";
    document.getElementById("bIcono").textContent  = "";
    document.getElementById("bNombre").textContent = "Impacto Moderado";
    document.getElementById("bDesc").textContent   = "El aumento es perceptible y puede requerir ajustes en el presupuesto.";
  } else if (porcentaje < 55) {
    banner.className = "banner-impacto impacto-alto";
    document.getElementById("bIcono").textContent  = "";
    document.getElementById("bNombre").textContent = "Impacto Alto";
    document.getElementById("bDesc").textContent   = "El costo de la canasta básica supera significativamente lo habitual.";
  } else {
    banner.className = "banner-impacto impacto-critico";
    document.getElementById("bIcono").textContent  = "";
    document.getElementById("bNombre").textContent = "Impacto Crítico";
    document.getElementById("bDesc").textContent   = "El incremento es severo. La familia necesita mucho más presupuesto para cubrir lo básico.";
  }

  var tbody = document.getElementById("tablaBody");
  var tfoot = document.getElementById("tablaFoot");
  tbody.innerHTML = "";
  tfoot.innerHTML = "";

  for (var i = 0; i < ids.length; i++) {
    var id         = ids[i];
    var original   = valores[id];
    var actualizado = original * (1 + incrementos[id]);
    var pct        = Math.round(incrementos[id] * 100);

    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td class='col-producto'>" + nombres[id] + "</td>" +
      "<td class='col-original'>" + formatBs(original) + "</td>" +
      "<td class='col-actual'>"   + formatBs(actualizado) + "</td>" +
      "<td class='col-incr'>+"    + pct + "%</td>";
    tbody.appendChild(tr);
  }

  var trTot = document.createElement("tr");
  trTot.innerHTML =
    "<td>TOTAL</td>" +
    "<td>" + formatBs(totalAntes) + "</td>" +
    "<td>" + formatBs(totalDespues) + "</td>" +
    "<td style='text-align:right; color:#c0392b'>+" + formatBs(diferencia) + "</td>";
  tfoot.appendChild(trTot);

  if (graficoPrevio) {
    graficoPrevio.destroy();
  }
  var ctx = document.getElementById("miGrafico").getContext("2d");
  graficoPrevio = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Antes de la crisis", "Estimado actual"],
      datasets: [{
        label: "Gasto mensual (Bs.)",
        data: [totalAntes, totalDespues],
        backgroundColor: ["rgba(26,60,94,0.65)", "rgba(192,57,43,0.65)"],
        borderColor:     ["rgba(26,60,94,1)",    "rgba(192,57,43,1)"],
        borderWidth: 2,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(ctx) { return "  " + formatBs(ctx.parsed.y); }
          }
        }
      },
      scales: {
        x: { ticks: { color: "#5a7a99" }, grid: { color: "rgba(0,0,0,0.05)" } },
        y: {
          ticks: {
            color: "#5a7a99",
            callback: function(val) { return "Bs. " + val.toFixed(0); }
          },
          grid: { color: "rgba(0,0,0,0.05)" }
        }
      }
    }
  });

  document.getElementById("resultados").style.display = "block";
  document.getElementById("resultados").scrollIntoView({ behavior: "smooth" });
}

// Registrar eventos al cargar la página
document.addEventListener("DOMContentLoaded", function() {
  document.getElementById("btnCalcular").addEventListener("click", onCalcular);
  document.getElementById("btnLimpiar").addEventListener("click", limpiarFormulario);
});



function calcularCarburante() {
  document.getElementById("err_c_reserva").textContent = "";
  document.getElementById("err_c_consumo").textContent = "";
  document.getElementById("err_c_reabast").textContent = "";
  document.getElementById("err_c_critico").textContent = "";
  document.getElementById("err_carb_global").textContent = "";

  var reserva  = parseFloat(document.getElementById("c_reserva").value);
  var consumo  = parseFloat(document.getElementById("c_consumo").value);
  var reabast  = parseFloat(document.getElementById("c_reabast").value);
  var critico  = parseFloat(document.getElementById("c_critico").value);

  var hayError = false;
  if (isNaN(reserva) || reserva < 0) { document.getElementById("err_c_reserva").textContent = "Campo requerido"; hayError = true; }
  if (isNaN(consumo) || consumo <= 0) { document.getElementById("err_c_consumo").textContent = "Campo requerido"; hayError = true; }
  if (isNaN(reabast) || reabast < 0) { document.getElementById("err_c_reabast").textContent = "Campo requerido"; hayError = true; }
  if (isNaN(critico) || critico < 0) { document.getElementById("err_c_critico").textContent = "Campo requerido"; hayError = true; }

  if (hayError) {
    document.getElementById("err_carb_global").textContent = "⚠ Completá todos los campos.";
    return;
  }

  var neto = consumo - reabast;

  if (neto <= 0) {
    document.getElementById("res_carburante").style.display = "block";
    document.getElementById("c_dias").textContent = "∞";
    document.getElementById("c_neto").textContent = neto + " L/día";
    document.getElementById("c_reserva_final").textContent = "No baja";
    document.getElementById("c_alerta").style.cssText = "background:#eafaf1; color:#1e8449; border:1px solid #27ae60; margin-top:12px; padding:12px 16px; border-radius:6px; font-size:14px; font-weight:600;";
    document.getElementById("c_alerta").textContent = "✔ El reabastecimiento cubre el consumo. La reserva no llega al nivel crítico.";
    return;
  }

  var dias = Math.floor((reserva - critico) / neto);
  var reservaFinal = reserva - (neto * dias);

  document.getElementById("c_dias").textContent = dias + " días";
  document.getElementById("c_neto").textContent = neto + " L/día";
  document.getElementById("c_reserva_final").textContent = reservaFinal.toFixed(0) + " litros";

  var alerta = document.getElementById("c_alerta");
  if (dias <= 3) {
    alerta.style.cssText = "background:#fdecea; color:#922b21; border:1px solid #c0392b; margin-top:12px; padding:12px 16px; border-radius:6px; font-size:14px; font-weight:600;";
    alerta.textContent = " ¡Alerta crítica! La reserva llega al nivel mínimo en " + dias + " días.";
  } else if (dias <= 7) {
    alerta.style.cssText = "background:#fef9e7; color:#b9770e; border:1px solid #e67e22; margin-top:12px; padding:12px 16px; border-radius:6px; font-size:14px; font-weight:600;";
    alerta.textContent = " Atención: la reserva llega al nivel crítico en " + dias + " días.";
  } else {
    alerta.style.cssText = "background:#eafaf1; color:#1e8449; border:1px solid #27ae60; margin-top:12px; padding:12px 16px; border-radius:6px; font-size:14px; font-weight:600;";
    alerta.textContent = " La reserva durará " + dias + " días antes de llegar al nivel crítico.";
  }

  document.getElementById("res_carburante").style.display = "block";
}

function limpiarCarburante() {
  document.getElementById("c_reserva").value = "";
  document.getElementById("c_consumo").value = "";
  document.getElementById("c_reabast").value = "";
  document.getElementById("c_critico").value = "";
  document.getElementById("err_c_reserva").textContent = "";
  document.getElementById("err_c_consumo").textContent = "";
  document.getElementById("err_c_reabast").textContent = "";
  document.getElementById("err_c_critico").textContent = "";
  document.getElementById("err_carb_global").textContent = "";
  document.getElementById("res_carburante").style.display = "none";
}


function calcularTransporte() {
  document.getElementById("err_t_normal").textContent = "";
  document.getElementById("err_t_desvio").textContent = "";
  document.getElementById("err_t_costo_km").textContent = "";
  document.getElementById("err_t_viajes").textContent = "";
  document.getElementById("err_trans_global").textContent = "";

  var normal   = parseFloat(document.getElementById("t_normal").value);
  var desvio   = parseFloat(document.getElementById("t_desvio").value);
  var costokm  = parseFloat(document.getElementById("t_costo_km").value);
  var viajes   = parseFloat(document.getElementById("t_viajes").value);

  var hayError = false;
  if (isNaN(normal)  || normal  <= 0) { document.getElementById("err_t_normal").textContent  = "Campo requerido"; hayError = true; }
  if (isNaN(desvio)  || desvio  <= 0) { document.getElementById("err_t_desvio").textContent  = "Campo requerido"; hayError = true; }
  if (isNaN(costokm) || costokm <= 0) { document.getElementById("err_t_costo_km").textContent = "Campo requerido"; hayError = true; }
  if (isNaN(viajes)  || viajes  <= 0) { document.getElementById("err_t_viajes").textContent  = "Campo requerido"; hayError = true; }

  if (hayError) {
    document.getElementById("err_trans_global").textContent = "⚠ Completá todos los campos.";
    return;
  }

  var costoNormal = normal * costokm * viajes;
  var costoDesvio = desvio * costokm * viajes;
  var adicionalSem = costoDesvio - costoNormal;
  var adicionalMes = adicionalSem * 4;

  document.getElementById("t_costo_normal").textContent  = formatBs(costoNormal);
  document.getElementById("t_costo_desvio").textContent  = formatBs(costoDesvio);
  document.getElementById("t_adicional_sem").textContent = "+" + formatBs(adicionalSem);
  document.getElementById("t_adicional_mes").textContent = "+" + formatBs(adicionalMes);

  document.getElementById("res_transporte").style.display = "block";
}

function limpiarTransporte() {
  document.getElementById("t_normal").value = "";
  document.getElementById("t_desvio").value = "";
  document.getElementById("t_costo_km").value = "";
  document.getElementById("t_viajes").value = "";
  document.getElementById("err_t_normal").textContent = "";
  document.getElementById("err_t_desvio").textContent = "";
  document.getElementById("err_t_costo_km").textContent = "";
  document.getElementById("err_t_viajes").textContent = "";
  document.getElementById("err_trans_global").textContent = "";
  document.getElementById("res_transporte").style.display = "none";
}
