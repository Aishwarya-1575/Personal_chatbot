let currentUserEmail = null;

// === Toggle Sidebar ===
function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const chatContainer = document.querySelector(".chat-container");
  const toggleBtn = document.getElementById("toggle-btn");
  const floatingToggle = document.getElementById("floating-toggle");

  sidebar.classList.toggle("hidden");

  if (sidebar.classList.contains("hidden")) {
    chatContainer.style.width = "100%";
    if (toggleBtn) toggleBtn.style.display = "none";
    if (floatingToggle) floatingToggle.style.display = "block";
  } else {
    chatContainer.style.width = "75%";
    if (toggleBtn) toggleBtn.style.display = "inline-block";
    if (floatingToggle) floatingToggle.style.display = "none";
  }
}

// === Firebase Auth Check ===
firebase.auth().onAuthStateChanged(function(user) {
  if (!user) {
    window.location.href = "index.html";
  } else {
    currentUserEmail = user.email;
    console.log("Logged in as:", currentUserEmail);
    loadHistory(); // Load chat history on login
  }
});

// === Send Message to Flask Backend ===
function sendMessage() {
  const input = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const userMsg = input.value.trim();

  if (userMsg === "") return;

  // Display user message
  const userLine = document.createElement("p");
  userLine.textContent = "You: " + userMsg;
  userLine.classList.add("user-message");
  chatBox.appendChild(userLine);

  // Send to Flask backend
  fetch("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: userMsg,
      email: currentUserEmail
    })
  })
    .then(response => response.json())
    .then(data => {
      const botReply = document.createElement("p");
      botReply.textContent = "Bot: " + data.reply;
      botReply.classList.add("bot-message");
      chatBox.appendChild(botReply);
      chatBox.scrollTop = chatBox.scrollHeight;
    })
    .catch(error => {
      const errorLine = document.createElement("p");
      errorLine.textContent = "Bot: Error contacting server.";
      errorLine.classList.add("bot-message");
      chatBox.appendChild(errorLine);
      console.error("Backend error:", error);
    });

  input.value = "";
}

// === Load Chat History ===
function loadHistory() {
  fetch(`/history?email=${encodeURIComponent(currentUserEmail)}`)
    .then(response => response.json())
    .then(data => {
      const historyBox = document.getElementById("history-box");
      historyBox.innerHTML = ""; // Clear old history

      if (data.history && data.history.length > 0) {
        data.history.forEach(entry => {
          const user = document.createElement("div");
          user.textContent = "You: " + entry.user;
          const bot = document.createElement("div");
          bot.textContent = "Bot: " + entry.bot;
          historyBox.appendChild(user);
          historyBox.appendChild(bot);
          historyBox.appendChild(document.createElement("hr"));
        });
      } else {
        historyBox.innerHTML = "<p>No previous chats.</p>";
      }
    })
    .catch(error => {
      console.error("Failed to load chat history:", error);
    });
}
