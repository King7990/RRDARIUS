const startBtn = document.getElementById("startBtn");
const startScreen = document.getElementById("startScreen");
const chatScreen = document.getElementById("chatScreen");

const chatBody = document.getElementById("chatBody");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// 🔑 PUT YOUR GROQ API KEY HERE
const API_KEY = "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";

// ===============================
// START BUTTON → SHOW CHAT
// ===============================
startBtn.addEventListener("click", () => {
    startScreen.classList.add("hidden");
    chatScreen.classList.remove("hidden");
});

// ===============================
// ADD MESSAGE
// ===============================
function addMessage(text, type) {
    const msg = document.createElement("div");
    msg.classList.add("message", type);
    msg.innerText = text;

    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// ===============================
// GROQ AI REQUEST (FIXED)
// ===============================
async function getAIResponse(text) {
    try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    {
                        role: "system",
                        content: "You are RDarius AI, a helpful assistant."
                    },
                    {
                        role: "user",
                        content: text
                    }
                ]
            })
        });

        const data = await res.json();
        console.log("API RESPONSE:", data);

        if (!res.ok) {
            return data?.error?.message || "API Error ❌";
        }

        return data?.choices?.[0]?.message?.content || "No response 🤖";

    } catch (err) {
        console.log("ERROR:", err);
        return "Network error ❌";
    }
}

// ===============================
// SEND MESSAGE
// ===============================
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    userInput.value = "";

    const typing = document.createElement("div");
    typing.classList.add("message", "bot");
    typing.innerText = "Typing...";
    chatBody.appendChild(typing);

    const reply = await getAIResponse(text);

    typing.remove();
    addMessage(reply, "bot");
}

// ===============================
// EVENTS
// ===============================
sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
});

function loadConfig() {
    return JSON.parse(localStorage.getItem("rdarius-config"));
}

function applyConfig() {
    const config = loadConfig();
    if (!config) return;

    document.body.className = "theme-" + config.theme;
    window.AI_ENABLED = config.aiEnabled;
}

window.addEventListener("rdarius-sync", applyConfig);
setInterval(applyConfig, 2000);