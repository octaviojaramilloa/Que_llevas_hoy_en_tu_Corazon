async function cargarPalabraHoy() {
  try {
    const res = await fetch("/api/palabra-hoy");
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.texto) return;

    document.getElementById("palabra-hoy-card").style.display = "block";
    document.getElementById("ph-fecha").textContent = data.fechaLegible || "";
    document.getElementById("ph-ref").textContent = data.referencia || "";
    document.getElementById("ph-texto").textContent = data.texto || "";
    const link = document.getElementById("ph-link");
    if (data.videoUrl) {
      link.href = data.videoUrl;
    } else {
      link.style.display = "none";
    }
  } catch (e) {
    console.warn("No se pudo cargar la Palabra de hoy:", e);
  }
}

function mostrarError(msg) {
  const el = document.getElementById("error-msg");
  el.textContent = msg;
  el.classList.add("show");
}

function ocultarError() {
  const el = document.getElementById("error-msg");
  el.classList.remove("show");
}

function mostrarResultado(entradaRaw, respuesta) {
  document.getElementById("r-tema").textContent = respuesta.tema;
  document.getElementById("r-texto").textContent = "“" + respuesta.texto + "”";
  document.getElementById("r-ref").textContent = respuesta.referencia;
  document.getElementById("r-apertura").textContent = respuesta.apertura;
  document.getElementById("r-reflexion").textContent = respuesta.reflexion;
  document.getElementById("r-cierre").textContent = respuesta.cierre;
  document.getElementById("r-oracion").textContent = respuesta.oracion;
  document.getElementById("resultado").classList.add("show");
  document.getElementById("resultado").scrollIntoView({ behavior: "smooth", block: "nearest" });

  guardarEnDiario(entradaRaw, respuesta);
}

async function buscarPalabra() {
  const entradaEl = document.getElementById("entrada");
  const entradaRaw = entradaEl.value.trim();
  ocultarError();
  if (!entradaRaw) return;

  const btn = document.getElementById("btn-enviar");
  const textoOriginal = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Escuchando...";

  try {
    const res = await fetch("/api/responder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje: entradaRaw })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Ocurrió un error al generar la respuesta.");
    mostrarResultado(entradaRaw, data);
  } catch (e) {
    mostrarError("No pudimos generar una respuesta ahora mismo. Intenta de nuevo en un momento.");
    console.error(e);
  } finally {
    btn.disabled = false;
    btn.textContent = textoOriginal;
  }
}

function limpiar() {
  document.getElementById("entrada").value = "";
  document.getElementById("resultado").classList.remove("show");
  ocultarError();
}

function guardarEnDiario(entradaRaw, respuesta) {
  const diario = JSON.parse(localStorage.getItem("diario_palabra") || "[]");
  diario.unshift({
    fecha: new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }),
    snippet: entradaRaw.length > 90 ? entradaRaw.slice(0, 90) + "..." : entradaRaw,
    ref: respuesta.referencia,
    tema: respuesta.tema
  });
  localStorage.setItem("diario_palabra", JSON.stringify(diario.slice(0, 30)));
  renderDiario();
}

function renderDiario() {
  const diario = JSON.parse(localStorage.getItem("diario_palabra") || "[]");
  const el = document.getElementById("diario-list");
  if (diario.length === 0) {
    el.innerHTML = '<p class="empty-diario">Aún no has compartido nada. Tu primer momento con la Palabra aparecerá aquí.</p>';
    return;
  }
  el.innerHTML = diario
    .map(
      d => `
    <div class="diario-item">
      <span class="d-fecha">${d.fecha}</span>
      <span class="d-ref">${d.ref} · ${d.tema}</span>
      <div class="d-snip">${d.snippet}</div>
    </div>
  `
    )
    .join("");
}

document.getElementById("btn-enviar").addEventListener("click", buscarPalabra);
document.getElementById("btn-borrar").addEventListener("click", limpiar);

renderDiario();
cargarPalabraHoy();
