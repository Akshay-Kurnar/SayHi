const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http, {
  cors: {
    origin: "*", // allow any origin, useful for testing
    methods: ["GET", "POST"]
  }
});
const path = require("path");

// --------------------------
// Serve static files
// --------------------------
app.use(express.static(path.join(__dirname, "../public")));

// Optional: serve index.html for all unknown routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// --------------------------
// Load socket logic
// --------------------------
require("./socket")(io);

// --------------------------
// Start server
// --------------------------
const PORT = 3000;
const HOST = "0.0.0.0"; // Bind to all interfaces for local network access

http.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
