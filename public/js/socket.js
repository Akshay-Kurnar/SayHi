const socket = io();

// Profile check
let profile = JSON.parse(localStorage.getItem("profile"));
if (!profile || !profile.gender || !profile.age) {
  window.location = "index.html";
}

// Join the server
socket.emit("join", profile);

// Handle server errors
socket.on("error", (msg) => {
  alert(msg);
  window.location = "index.html";
});

// Matched event
socket.on("matched", () => {
  const chatDiv = document.getElementById("chat");
  chatDiv.innerHTML += `<p class="system">You are now connected with a partner!</p>`;
});

// Partner left
socket.on("partner_left", () => {
  const chatDiv = document.getElementById("chat");
  chatDiv.innerHTML += `<p class="system">Partner left. Waiting for a new match...</p>`;
});