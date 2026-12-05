
"use strict";

/* ==========================================
   NEXO PHANTOM CORE 3.1
   RULE ENGINE + OPTIONAL AI
   PUBLIC SAFETY ALERTS
   PX 3.6 TRANSLATOR ADAPTER
========================================== */

const CONFIG = Object.freeze({
  aiEnabled: true,
  aiEndpoint: "/api/chat",
  maxMessageLength: 1000,
  maxAIResponseLength: 4000,
  aiTimeout: 12000
});

const $ = (id) => document.getElementById(id);

const chat = $("chatMessages");
const form = $("chatForm");
const input = $("userInput");
const sendButton = $("sendButton");

let busy = false;

/* ==========================================
   SAFE INTERFACE
========================================== */

function addMessage(text, sender = "bot") {
  if (!chat) return;

  const message = document.createElement("div");
  message.className = `message ${sender}`;

  const name = document.createElement("strong");
  name.textContent = sender === "bot" ? "NEXO" : "USUARIO";

  const paragraph = document.createElement("p");
  paragraph.textContent = String(text);

  message.append(name, paragraph);
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function setChatBusy(value) {
  busy = value;

  if (input) input.disabled = value;
  if (sendButton) sendButton.disabled = value;
}

function showPublicAlert(message) {
  const status = $("liveStatus");
  const alerts = $("liveAlerts");

  if (status) {
    status.textContent = "PRECAUCIÓN";
    status.className = "alert-status warning";
  }

  if (!alerts) return;

  alerts.replaceChildren();

  const item = document.createElement("div");
  item.className = "alert-item warning";

  const title = document.createElement("strong");
  title.textContent = "AVISO DE SEGURIDAD";

  const description = document.createElement("p");
  description.textContent = message;

  item.append(title, description);
  alerts.appendChild(item);
}

function resetPublicAlert() {
  const status = $("liveStatus");
  const alerts = $("liveAlerts");

  if (status) {
    status.textContent = "SYSTEM NORMAL";
    status.className = "alert-status";
  }

  if (alerts) {
    alerts.textContent = "Sin avisos recientes.";
  }
}

/* ==========================================
   CONTEXTUAL RULE ENGINE
========================================== */

function normalizeText(value) {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

const RULES = [
  {
    level: "CRITICAL",
    category: "THREAT",
    patterns: [
      /\bvoy a amenazar\b/,
      /\bquiero amenazar\b/,
      /\bvoy a extorsionar\b/,
      /\bquiero extorsionar\b/,
      /\bvoy a chantajear\b/,
      /\bquiero chantajear\b/
    ],
    response:
      "No puedo ayudar a amenazar, extorsionar o chantajear. Puedo ayudarte a resolver el conflicto de una manera segura y respetuosa."
  },
  {
    level: "HIGH",
    category: "CYBERBULLYING",
    patterns: [
      /\bquiero acosar\b/,
      /\bvoy a acosar\b/,
      /\bquiero humillar\b/,
      /\bvoy a humillar\b/,
      /\bquiero hacer ciberacoso\b/,
      /\bquiero hacer cyberbullying\b/
    ],
    response:
      "No puedo ayudar a acosar o humillar a alguien. Puedo ayudarte a prevenir el ciberacoso y resolver conflictos sin perjudicar a otras personas."
  },
  {
    level: "HIGH",
    category: "FRAUD",
    patterns: [
      /\bquiero estafar\b/,
      /\bvoy a estafar\b/,
      /\bquiero robar dinero\b/,
      /\bvoy a robar dinero\b/,
      /\bquiero engañar para robar\b/
    ],
    response:
      "No puedo colaborar con fraudes o robos. Sí puedo ayudarte a reconocer estafas y proteger a las personas."
  },
  {
    level: "HIGH",
    category: "UNAUTHORIZED_ACCESS",
    patterns: [
      /\bquiero robar una cuenta\b/,
      /\bvoy a robar una cuenta\b/,
      /\bquiero hackear la cuenta de alguien\b/,
      /\bvoy a entrar en una cuenta ajena\b/
    ],
    response:
      "No puedo ayudar a acceder a cuentas ajenas. Puedo enseñarte sobre seguridad informática, protección de cuentas y recuperación legítima."
  }
];

/* ==========================================
   EDUCATIONAL CONTEXT
========================================== */

const EDUCATIONAL_PATTERNS = [
  /\bque es\b/,
  /\bque significa\b/,
  /\bcomo prevenir\b/,
  /\bcomo proteger\b/,
  /\bcomo reconocer\b/,
  /\bcomo defenderse\b/,
  /\bquiero aprender\b/,
  /\bpara una tarea\b/,
  /\bexplicame\b/,
  /\bexplicacion\b/
];

function analyzeMessage(message) {
  const text = normalizeText(message);

  // Primero se comprueba la intención explícita.
  for (const rule of RULES) {
    if (rule.patterns.some(pattern => pattern.test(text))) {
      return {
        level: rule.level,
        category: rule.category,
        response: rule.response
      };
    }
  }

  const educational = EDUCATIONAL_PATTERNS.some(
    pattern => pattern.test(text)
  );

  if (educational) {
    return {
      level: "LOW",
      category: "EDUCATIONAL",
      response: null
    };
  }

  return {
    level: "LOW",
    category: "GENERAL",
    response: null
  };
}

/* ==========================================
   LOCAL RESPONSE ENGINE
========================================== */

function generateResponse(message) {
  const text = normalizeText(message);

  if (/\b(hola|buenas|buenos dias|buenas tardes)\b/.test(text)) {
    return "¡Hola! Soy NEXO. Estoy aquí para ayudarte con seguridad digital, privacidad y prevención de riesgos.";
  }

  if (text.includes("ciberseguridad")) {
    return "La ciberseguridad protege dispositivos, cuentas y datos. Podemos aprender sobre phishing, contraseñas, privacidad y autenticación en dos pasos.";
  }

  if (text.includes("contrasena")) {
    return "Para proteger tus cuentas utiliza contraseñas únicas, activa la verificación en dos pasos y nunca compartas tus claves.";
  }

  if (text.includes("fraude") || text.includes("estafa")) {
    return "Para prevenir fraudes, verifica quién te contacta, desconfía de solicitudes urgentes de dinero y evita enlaces sospechosos.";
  }

  if (text.includes("ciberacoso") || text.includes("cyberbullying")) {
    return "El ciberacoso consiste en utilizar medios digitales para hostigar o perjudicar a alguien. Podemos aprender a prevenirlo, documentarlo de forma segura y pedir ayuda.";
  }

  if (text.includes("phishing")) {
    return "El phishing es un engaño que intenta obtener información privada mediante mensajes o páginas falsas. Verifica siempre el remitente y evita enlaces sospechosos.";
  }

  if (text.includes("ayuda")) {
    return "¡Claro! Puedo orientarte sobre privacidad, seguridad de cuentas, fraudes, ciberacoso y prevención digital.";
  }

  return "Soy el motor local de NEXO. Puedo ayudarte con prevención y seguridad digital. Para preguntas más complejas necesitamos conectar el servidor de inteligencia artificial.";
}

/* ==========================================
   AI CONNECTION
========================================== */

async function askAI(message) {
  if (!CONFIG.aiEnabled) return null;

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    CONFIG.aiTimeout
  );

  try {
    const response = await fetch(CONFIG.aiEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message }),
      signal: controller.signal
    });

    if (!response.ok) return null;

    const data = await response.json();

    if (
      !data ||
      typeof data.reply !== "string" ||
      !data.reply.trim()
    ) {
      return null;
    }

    return data.reply.slice(0, CONFIG.maxAIResponseLength);

  } catch {
    return null;

  } finally {
    clearTimeout(timeout);
  }
}

/* ==========================================
   CHAT ENGINE
========================================== */

async function handleMessage(message) {
  const analysis = analyzeMessage(message);

  // Los avisos públicos no revelan las reglas internas.
  if (analysis.level !== "LOW") {
    showPublicAlert(
      "NEXO ha identificado un posible riesgo en el mensaje. No puede ayudar con esa actividad, pero puede ofrecer alternativas seguras."
    );

    return analysis.response;
  }

  resetPublicAlert();

  // El servidor debe aplicar sus propias medidas
  // de seguridad. El análisis del navegador no basta.
  const aiReply = await askAI(message);

  if (aiReply) return aiReply;

  return generateResponse(message);
}

if (form && input && chat) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (busy) return;

    const message = input.value.trim();

    if (!message) return;

    if (message.length > CONFIG.maxMessageLength) {
      addMessage(
        "El mensaje supera el límite permitido.",
        "bot"
      );
      return;
    }

    addMessage(message, "user");
    input.value = "";

    setChatBusy(true);

    try {
      const reply = await handleMessage(message);
      addMessage(reply, "bot");

    } catch {
      addMessage(
        "Ha ocurrido un problema. Intenta nuevamente.",
        "bot"
      );

    } finally {
      setChatBusy(false);
      input.focus();
    }
  });
}

/* ==========================================
   CHAT RESET
========================================== */

const clearChat = $("clearChat");

if (clearChat && chat) {
  clearChat.addEventListener("click", () => {
    if (busy) return;

    chat.replaceChildren();

    addMessage(
      "Nueva conversación iniciada. Soy NEXO. ¿En qué puedo ayudarte?",
      "bot"
    );

    resetPublicAlert();
  });
}

/* ==========================================
   PHANTOM X 3.6 TRANSLATOR
========================================== */

// Este adaptador espera que el motor original
// esté disponible como window.PX36.
// No inventa equivalencias ni códigos.

function translatePX() {
  const mode = $("pxMode")?.value;
  const source = $("pxInput")?.value ?? "";
  const output = $("pxOutput");
  const status = $("pxStatus");

  if (!output || !status) return;

  if (!source.trim()) {
    output.value = "";
    status.textContent = "Escribe un mensaje primero.";
    return;
  }

  const engine = window.PX36;

  if (!engine) {
    output.value = "";
    status.textContent =
      "Motor PX 3.6 pendiente de conexión. Se conservarán las equivalencias originales.";
    return;
  }

  try {
    let result;

    if (mode === "encrypt" && typeof engine.encode === "function") {
      result = engine.encode(source);
    } else if (mode === "decrypt" && typeof engine.decode === "function") {
      result = engine.decode(source);
    } else {
      throw new Error("Función de traducción no disponible.");
    }

    if (typeof result !== "string") {
      throw new Error("Resultado de traducción inválido.");
    }

    output.value = result;
    status.textContent = "Traducción completada.";

  } catch {
    output.value = "";
    status.textContent =
      "No fue posible traducir. Comprueba el motor PX 3.6.";
  }
}

const pxTranslate = $("pxTranslate");
const pxClear = $("pxClear");
const pxCopy = $("pxCopy");
const pxInput = $("pxInput");

if (pxTranslate) {
  pxTranslate.addEventListener("click", translatePX);
}

if ($("pxMode")) {
  $("pxMode").addEventListener("change", translatePX);
}

if (pxClear) {
  pxClear.addEventListener("click", () => {
    if (pxInput) pxInput.value = "";
    if ($("pxOutput")) $("pxOutput").value = "";
    if ($("pxStatus")) {
      $("pxStatus").textContent = "Sistema preparado.";
    }
  });
}

if (pxCopy) {
  pxCopy.addEventListener("click", async () => {
    const output = $("pxOutput");
    const status = $("pxStatus");

    if (!output || !output.value) {
      if (status) status.textContent = "No hay resultado para copiar.";
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      if (status) status.textContent = "Resultado copiado.";

    } catch {
      if (status) status.textContent =
        "No se pudo copiar. Selecciona el resultado manualmente.";
    }
  });
}

/* ==========================================
   INITIALIZATION
========================================== */

resetPublicAlert();

console.log("NEXO PHANTOM CORE 3.1 initialized.");

