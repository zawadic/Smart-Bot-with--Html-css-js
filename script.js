const sendBtn = document.getElementById("sendBtn");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chat-box");
const imageInput = document.getElementById("imageInput");
const typing = document.getElementById("typing");

// ✅ confirm knowledge loaded
console.log("Knowledge loaded:", knowledge.length);

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  appendMessage("user", text);
  userInput.value = "";

  showTyping();

  setTimeout(() => {
    hideTyping();
    const reply = getBotReply(text);
    appendMessage("bot", reply);
  }, 900);
}

// ==================== SMARTER MATCHING ====================

// 1️⃣ Levenshtein Distance Similarity
function stringSimilarity(s1, s2) {
  s1 = s1.toLowerCase();
  s2 = s2.toLowerCase();

  let longer = s1.length > s2.length ? s1 : s2;
  let shorter = s1.length > s2.length ? s2 : s1;

  let longerLength = longer.length;
  if (longerLength === 0) return 1.0;

  let editDist = editDistance(longer, shorter);
  return (longerLength - editDist) / longerLength;
}

function editDistance(s1, s2) {
  const costs = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) costs[j] = j;
      else {
        if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1))
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
}

// 2️⃣ Token Matching
function tokenScore(userText, key) {
  const userWords = userText.toLowerCase().split(" ");
  const keyWords = key.toLowerCase().split(" ");
  const matchCount = keyWords.filter(k => userWords.includes(k)).length;
  return matchCount / keyWords.length;
}

// Combined smarter getBotReply
function getBotReply(userText) {
  let bestMatch = {answer: "উত্তর পাওয়া যায়নি 😢", score: 0};

  for (let item of knowledge) {
    for (let key of item.keywords) {
      const sim = stringSimilarity(userText, key);      
      const token = tokenScore(userText, key);          
      const combined = Math.max(sim, token);            

      if (combined > bestMatch.score) {
        bestMatch.score = combined;
        bestMatch.answer = item.answer;
      }
    }
  }

  // threshold
  return bestMatch.score > 0.3 ? bestMatch.answer : "উত্তর পাওয়া যায়নি 😢";
}

// ==================== UI Functions ====================
function appendMessage(sender, text) {
  const div = document.createElement("div");
  div.className = sender === "user" ? "user-message" : "bot-message";
  div.innerText = text;

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showTyping() {
  typing.style.display = "block";
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function hideTyping() {
  typing.style.display = "none";
}
