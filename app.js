const WORKER_URL = "https://YOUR-WORKER.your-subdomain.workers.dev/chat";

const chatEl = document.getElementById("chat");
const form = document.getElementById("form");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");

// Keep a small local conversation context
let history = [
  { role: "system", content: "You are a helpful assistant." }
];

function addMessage(role, text) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role === "user" ? "user" : "bot"}`;
  wrap.textContent = text;
  chatEl.appendChild(wrap);
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function callBot() {
  const userText = input.value.trim();
  if (!userText) return;

  addMessage("user", userText);
  history.push({ role: "user", content: userText });
  input.value = "";
  sendBtn.disabled = true;

  // show typing indicator
  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.textContent = "Typing…";
  chatEl.appendChild(typing);
  chatEl.scrollTop = chatEl.scrollHeight;

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const botText = data.reply ?? "(no reply)";
    typing.remove();
    addMessage("bot", botText);

    history.push({ role: "assistant", content: botText });

    // keep history short (avoid large payloads)
    if (history.length > 20) history = [history[0], ...history.slice(-19)];
  } catch (e) {
    typing.remove();
    addMessage("bot", `Sorry—something went wrong.\n${e.message}`);
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  callBot();
});
