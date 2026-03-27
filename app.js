import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const $ = (sel) => document.querySelector(sel);

const modelSelect = $("#model-select");
const loadBtn = $("#load-btn");
const progressArea = $("#progress-area");
const progressText = $("#progress-text");
const progressFill = $("#progress-fill");
const chatContainer = $("#chat-container");
const welcomeEl = $("#welcome");
const chatForm = $("#chat-form");
const userInput = $("#user-input");
const sendBtn = $("#send-btn");

let engine = null;
let isGenerating = false;
const chatHistory = [];

loadBtn.addEventListener("click", loadModel);
chatForm.addEventListener("submit", onSubmit);

userInput.addEventListener("input", autoResize);
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    chatForm.requestSubmit();
  }
});

function autoResize() {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 160) + "px";
}

async function loadModel() {
  const modelId = modelSelect.value;
  loadBtn.disabled = true;
  loadBtn.textContent = "Loading…";
  progressArea.classList.add("visible");
  progressText.textContent = "Initialising WebGPU…";
  progressFill.style.width = "0%";

  try {
    engine = await CreateMLCEngine(modelId, {
      initProgressCallback: (report) => {
        progressText.textContent = report.text;
        if (report.progress !== undefined) {
          progressFill.style.width = Math.round(report.progress * 100) + "%";
        }
      },
    });

    progressText.textContent = "Model ready!";
    progressFill.style.width = "100%";
    setTimeout(() => progressArea.classList.remove("visible"), 1500);

    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.placeholder = "Type a message… (Shift+Enter for new line)";
    userInput.focus();
    loadBtn.textContent = "Reload";
    loadBtn.disabled = false;

    chatHistory.length = 0;
    chatContainer.innerHTML = "";
    if (welcomeEl) welcomeEl.remove();
  } catch (err) {
    progressText.textContent = "Failed to load: " + err.message;
    progressFill.style.width = "0%";
    loadBtn.textContent = "Retry";
    loadBtn.disabled = false;
    console.error("Model load error:", err);
  }
}

async function onSubmit(e) {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text || !engine || isGenerating) return;

  isGenerating = true;
  sendBtn.disabled = true;
  userInput.value = "";
  autoResize();

  appendMessage("user", text);

  chatHistory.push({ role: "user", content: text });

  const messages = [
    { role: "system", content: "You are a helpful, concise AI assistant." },
    ...chatHistory,
  ];

  const { bubbleEl, statsEl } = appendMessage("assistant", "");
  const cursor = document.createElement("span");
  cursor.className = "cursor-blink";
  bubbleEl.appendChild(cursor);

  let reply = "";
  const t0 = performance.now();

  try {
    const chunks = await engine.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 512,
      stream: true,
      stream_options: { include_usage: true },
    });

    for await (const chunk of chunks) {
      const delta = chunk.choices[0]?.delta?.content || "";
      reply += delta;
      bubbleEl.textContent = reply;
      bubbleEl.appendChild(cursor);
      scrollToBottom();

      if (chunk.usage) {
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const toks = chunk.usage.completion_tokens;
        const tps = (toks / Number.parseFloat(elapsed)).toFixed(1);
        statsEl.textContent = `${toks} tokens · ${elapsed}s · ${tps} tok/s`;
      }
    }

    cursor.remove();
    chatHistory.push({ role: "assistant", content: reply });
  } catch (err) {
    cursor.remove();
    bubbleEl.textContent = "Error: " + err.message;
    console.error("Generation error:", err);
  }

  isGenerating = false;
  sendBtn.disabled = false;
  userInput.focus();
}

function appendMessage(role, text) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `msg ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "U" : "AI";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  msgDiv.appendChild(avatar);
  msgDiv.appendChild(bubble);
  chatContainer.appendChild(msgDiv);

  let statsEl = null;
  if (role === "assistant") {
    statsEl = document.createElement("div");
    statsEl.className = "stats";
    chatContainer.appendChild(statsEl);
  }

  scrollToBottom();
  return { bubbleEl: bubble, statsEl };
}

function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}
