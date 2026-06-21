const chatBody = document.getElementById("chatBody");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// 🔑 PUT YOUR GROQ API KEY HERE
const API_KEY = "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";

// ===============================
// ADD MESSAGE TO CHAT
// ===============================
function addMessage(text, type) {
    const msg = document.createElement("div");
    msg.classList.add("message", type);
    msg.innerText = text;

    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// ===============================
// CALL GROQ AI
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
                        content: "You are RDarius AI, a helpful assistant that answers clearly and friendly."
                    },
                    {
                        role: "user",
                        content: text
                    }
                ]
            })
        });

        const data = await res.json();

        if (!res.ok) {
            console.log(data);
            return data?.error?.message || "API Error ❌";
        }

        return data?.choices?.[0]?.message?.content || "No response 🤖";

    } catch (err) {
        console.log(err);
        return "Error connecting to AI ❌";
    }
}

// ===============================
// SEND MESSAGE
// ===============================
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // user message
    addMessage(text, "user-message");
    userInput.value = "";

    // typing indicator
    const typing = document.createElement("div");
    typing.classList.add("message", "bot-message");
    typing.innerText = "Typing...";
    chatBody.appendChild(typing);
    chatBody.scrollTop = chatBody.scrollHeight;

    // AI reply
    const reply = await getAIResponse(text);

    typing.remove();
    addMessage(reply, "bot-message");
}

// ===============================
// EVENTS
// ===============================
sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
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