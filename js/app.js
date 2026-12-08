/* ==========================================================
   AGROPECUARIA MARANATHA - Lógica del sitio
   1. Modo claro / oscuro (guardado en localStorage)
   2. Menú hamburguesa en móviles
   3. Filtro de productos por categoría
   4. Validación del formulario de contacto
   ========================================================== */

/* ---------- 1. Tema: se aplica de inmediato para evitar un parpadeo ---------- */
const CLAVE_TEMA = "maranatha-tema";

function leerTemaGuardado() {
  try {
    return localStorage.getItem(CLAVE_TEMA);
  } catch (error) {
    return null; // algunos navegadores bloquean localStorage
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
    } catch (error) {
      /* sin almacenamiento: el tema dura solo esta visita */
    }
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

  // Cerrar al elegir una opción o al presionar Escape
  menu.querySelectorAll("a").forEach((enlace) => enlace.addEventListener("click", cerrar));
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menu.classList.contains("abierto")) {
      cerrar();
      boton.focus();
    }
  });

  // Si la pantalla vuelve a ser grande, el menú queda en su estado normal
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

    // Muestra la lista elegida y oculta las demás; sin elección, muestra las tarjetas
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

/* ---------- 4. Validación del formulario ---------- */
function iniciarFormulario() {
  const formulario = document.getElementById("form-contacto");
  if (!formulario) return;

  const exito = document.getElementById("form-exito");

  // Reglas: cada campo devuelve un mensaje de error o "" si está bien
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
      if (valor === "") return ""; // es opcional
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

  // Después del primer intento, se valida mientras la persona escribe
  let intentado = false;
  Object.keys(reglas).forEach((nombre) => {
    const control = formulario.elements[nombre];
    control.addEventListener("blur", () => validarCampo(nombre));
    control.addEventListener("input", () => {
      if (intentado) validarCampo(nombre);
      exito.hidden = true;
    });
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    intentado = true;

    const resultados = Object.keys(reglas).map(validarCampo);
    if (resultados.includes(false)) {
      // Lleva el foco al primer campo con error
      formulario.querySelector(".invalido input, .invalido select, .invalido textarea").focus();
      return;
    }

    // Todo correcto: se arma el correo con los datos y se abre el cliente de correo
    const datos = new FormData(formulario);
    const cuerpo = [
      `Nombre: ${datos.get("nombre")}`,
      `Teléfono: ${datos.get("telefono")}`,
      `Correo: ${datos.get("correo") || "No indicado"}`,
      `Sucursal: ${datos.get("sucursal")}`,
      "",
      datos.get("mensaje"),
    ].join("\n");
    const asunto = `Consulta desde el sitio web - ${datos.get("nombre")}`;

    exito.hidden = false;
    formulario.reset();
    intentado = false;
    window.location.href =
      `mailto:inversionesmaranathahn@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });
}
