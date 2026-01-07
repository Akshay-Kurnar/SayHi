const chatDiv = document.getElementById("chat");
const msgInput = document.getElementById("msg");
const sendBtn = document.getElementById("sendBtn");
const nextBtn = document.getElementById("nextBtn");
const voiceBtn = document.getElementById("voiceBtn");

// SEND MESSAGE
sendBtn.addEventListener("click", () => {
  const msg = msgInput.value.trim();
  if (!msg) return;
  chatDiv.innerHTML += `<p class="self">${msg}</p>`;
  socket.emit("message", msg);
  msgInput.value = "";
  chatDiv.scrollTop = chatDiv.scrollHeight;
});

// RECEIVE MESSAGE
socket.on("message", (msg) => {
  chatDiv.innerHTML += `<p class="partner">${msg}</p>`;
  chatDiv.scrollTop = chatDiv.scrollHeight;
});

// NEXT / QUIT
nextBtn.addEventListener("click", () => {
  socket.emit("request_quit");
  nextBtn.disabled = true;
});

// Notification if partner wants to quit
socket.on("partner_wants_quit", () => {
  const notify = document.createElement("p");
  notify.classList.add("system");
  notify.innerText = "Your partner wants to quit. Press Next to confirm.";
  chatDiv.appendChild(notify);
  chatDiv.scrollTop = chatDiv.scrollHeight;
});

// Quit confirmed
socket.on("quit_confirmed", () => {
  localStorage.removeItem("profile");
  window.location = "index.html";
});

// VOICE CALL
voiceBtn.addEventListener("click", () => {
  voiceBtn.disabled = true;
  socket.emit("voice-request");
});

// Notification if partner wants voice
socket.on("partner_wants_voice", () => {
  const accept = confirm("Partner wants to start voice call. Accept?");
  if (accept) {
    socket.emit("voice-accept");
  } else {
    socket.emit("voice-deny");
  }
});

// Voice started
socket.on("voice-start", () => {
  const notify = document.createElement("p");
  notify.classList.add("system");
  notify.innerText = "Voice call started! Implement WebRTC here.";
  chatDiv.appendChild(notify);
});

// Voice denied
socket.on("voice-denied", () => {
  alert("Partner denied voice call.");
  voiceBtn.disabled = false;
});

// Partner disconnected
socket.on("partner_left", () => {
  alert("Partner disconnected. Returning to start page.");
  localStorage.removeItem("profile");
  window.location = "index.html";
});

const reconnectBtn = document.getElementById("reconnectBtn");

reconnectBtn.addEventListener("click", () => {
  const profile = JSON.parse(localStorage.getItem("profile"));
  if (!profile) {
    alert("Please submit age and gender first!");
    window.location = "index.html";
    return;
  }

  // Leave current room if any
  socket.emit("request_quit");

  // Short delay to let server clear previous room
  setTimeout(() => {
    socket.emit("join", profile); // join again
    reconnectBtn.disabled = true;
  }, 500);
});
