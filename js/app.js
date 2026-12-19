const CLAVE_TEMA = "maranatha-tema";

function leerTemaGuardado() {
  try {
    return localStorage.getItem(CLAVE_TEMA);
  } catch (error) {
    return null;
  }
}

function aplicarTema(tema) {
  if (tema === "oscuro") {
    document.documentElement.setAttribute("data-tema", "oscuro");
  } else {
    document.documentElement.removeAttribute("data-tema");
  }
}

aplicarTema(leerTemaGuardado());

document.addEventListener("DOMContentLoaded", () => {
  iniciarTema();
  iniciarMenu();
  iniciarFiltroProductos();
  iniciarFormulario();
});

function iniciarTema() {
  const boton = document.getElementById("btn-tema");
  if (!boton) return;

  const actualizarEtiqueta = () => {
    const oscuro = document.documentElement.getAttribute("data-tema") === "oscuro";
    boton.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
  };

  actualizarEtiqueta();

  boton.addEventListener("click", () => {
    const oscuro = document.documentElement.getAttribute("data-tema") === "oscuro";
    const nuevoTema = oscuro ? "claro" : "oscuro";
    aplicarTema(nuevoTema);
    try {
      localStorage.setItem(CLAVE_TEMA, nuevoTema);
    } catch (error) {}
    actualizarEtiqueta();
  });
}

/* ---------- 2. Menú hamburguesa ---------- */
function iniciarMenu() {
  const boton = document.getElementById("btn-menu");
  const menu = document.getElementById("menu-principal");
  if (!boton || !menu) return;

  const cerrar = () => {
    menu.classList.remove("abierto");
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-label", "Abrir menú");
  };

  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
    boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });

  menu.querySelectorAll("a").forEach((enlace) => enlace.addEventListener("click", cerrar));
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menu.classList.contains("abierto")) {
      cerrar();
      boton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) cerrar();
  });
}

/* ---------- 3. Filtro de productos por categoría ---------- */
function iniciarFiltroProductos() {
  const categorias = document.getElementById("categorias");
  const listas = document.querySelectorAll(".lista-categoria");
  if (!categorias || listas.length === 0) return;

  const mostrar = () => {
    const id = window.location.hash.slice(1);
    const elegida = document.getElementById(id);
    const hayCategoria = elegida && elegida.classList.contains("lista-categoria");

    listas.forEach((lista) => lista.classList.toggle("oculto", lista !== elegida));
    categorias.classList.toggle("oculto", hayCategoria);

    const destino = hayCategoria ? elegida : categorias;
    if (id) destino.scrollIntoView({ block: "start" });
    if (hayCategoria) document.title = `${elegida.querySelector("h2").textContent} | Agropecuaria Maranatha`;
    else document.title = "Productos | Agropecuaria Maranatha";
  };

  mostrar();
  window.addEventListener("hashchange", mostrar);
}

/* ---------- 4. Validación y envío del formulario a Web3Forms ---------- */
function iniciarFormulario() {
  const formulario = document.getElementById("form-contacto");
  if (!formulario) return;

  const exito = document.getElementById("form-exito");
  const error = document.getElementById("form-error");
  const btnEnviar = document.getElementById("btn-enviar");

  const reglas = {
    nombre: (valor) => {
      if (valor === "") return "Escribe tu nombre.";
      if (valor.length < 3) return "El nombre debe tener al menos 3 letras.";
      if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(valor)) return "El nombre solo puede llevar letras.";
      return "";
    },
    telefono: (valor) => {
      const digitos = valor.replace(/[\s-]/g, "").replace(/^\+?504/, "");
      if (valor === "") return "Escribe un número de teléfono o WhatsApp.";
      if (!/^\d{8}$/.test(digitos)) return "El número debe tener 8 dígitos, por ejemplo 9999-9999.";
      return "";
    },
    correo: (valor) => {
      if (valor === "") return "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) return "Escribe un correo válido, por ejemplo nombre@gmail.com.";
      return "";
    },
    sucursal: (valor) => (valor === "" ? "Elige la sucursal más cercana." : ""),
    mensaje: (valor) => {
      if (valor === "") return "Cuéntanos qué necesitas.";
      if (valor.length < 10) return "El mensaje debe tener al menos 10 caracteres.";
      return "";
    },
  };

  const validarCampo = (nombre) => {
    const control = formulario.elements[nombre];
    const mensaje = reglas[nombre](control.value.trim());
    const campo = control.closest(".campo");
    campo.classList.toggle("invalido", mensaje !== "");
    control.setAttribute("aria-invalid", mensaje !== "" ? "true" : "false");
    document.getElementById(`error-${nombre}`).textContent = mensaje;
    return mensaje === "";
  };

  let intentado = false;
  Object.keys(reglas).forEach((nombre) => {
    const control = formulario.elements[nombre];
    control.addEventListener("blur", () => validarCampo(nombre));
    control.addEventListener("input", () => {
      if (intentado) validarCampo(nombre);
      if (exito) exito.hidden = true;
      if (error) error.hidden = true;
    });
  });

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    intentado = true;

    const resultados = Object.keys(reglas).map(validarCampo);
    if (resultados.includes(false)) {
      formulario.querySelector(".invalido input, .invalido select, .invalido textarea").focus();
      return;
    }

    // Ocultar mensajes previos y deshabilitar botón
    if (exito) exito.hidden = true;
    if (error) error.hidden = true;
    if (btnEnviar) {
      btnEnviar.disabled = true;
      btnEnviar.textContent = "Enviando...";
    }

    try {
      const datos = new FormData(formulario);
      const respuesta = await fetch(formulario.action, {
        method: "POST",
        body: datos,
        headers: { Accept: "application/json" },
      });
      const resultado = await respuesta.json();

      if (resultado.success) {
        if (exito) exito.hidden = false;
        formulario.reset();
        intentado = false;
      } else {
        if (error) error.hidden = false;
      }
    } catch (err) {
      if (error) error.hidden = false;
    } finally {
      if (btnEnviar) {
        btnEnviar.disabled = false;
        btnEnviar.textContent = "Enviar mensaje";
      }
    }
  });
}