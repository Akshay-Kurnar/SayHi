const { maleQueue, femaleQueue } = require("./queues"); // your queues
const { findMatch } = require("./matcher");             // matching logic
const { createRoom, getRoomByUser, removeRoom } = require("./rooms"); // room management

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // --------------------------
    // JOIN USER
    // --------------------------
    socket.on("join", (profile) => {
      if (!profile || !profile.gender || !profile.age) {
        socket.emit("error", "Invalid profile. Reload and submit age/gender.");
        return;
      }

      socket.profile = profile;
      const user = { socket, ...profile };

      // Try to find match
      const match = findMatch(user);

      if (match) {
        const roomId = createRoom(user, match);
        socket.join(roomId);
        match.socket.join(roomId);
        io.to(roomId).emit("matched");
      } else {
        // Add to queue
        if (profile.gender === "male") maleQueue.push(user);
        else femaleQueue.push(user);
      }
    });

    // --------------------------
    // CHAT MESSAGES
    // --------------------------
    socket.on("message", (msg) => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit("message", msg);
    });

    // --------------------------
    // NEXT / QUIT LOGIC
    // --------------------------
    socket.on("request_quit", () => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;

      socket.inRoomQuit = true;

      // Notify partner immediately
      socket.to(roomId).emit("partner_wants_quit");

      // Check if both agree
      const clients = Array.from(io.sockets.adapter.rooms.get(roomId) || []);
      const bothAgree = clients.every(id => {
        const s = io.sockets.sockets.get(id);
        return s.inRoomQuit;
      });

      if (bothAgree) {
        io.to(roomId).emit("quit_confirmed");
        // Reset flags and remove room
        clients.forEach(id => {
          const s = io.sockets.sockets.get(id);
          s.inRoomQuit = false;
        });
        removeRoom(roomId);
      }
    });

    // --------------------------
    // VOICE CALL LOGIC
    // --------------------------
    socket.on("voice-request", () => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;

      const clients = Array.from(io.sockets.adapter.rooms.get(roomId) || []);
      if (clients.length < 2) {
        socket.emit("voice-denied"); // partner not connected
        return;
      }

      // Notify partner
      socket.to(roomId).emit("partner_wants_voice");
    });

    socket.on("voice-accept", () => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      io.to(roomId).emit("voice-start"); // notify both to start WebRTC
    });

    socket.on("voice-deny", () => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit("voice-denied");
    });

    // --------------------------
    // WebRTC signaling events
    // --------------------------
    socket.on("voice-offer", (offer) => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit("voice-offer", offer);
    });

    socket.on("voice-answer", (answer) => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit("voice-answer", answer);
    });

    socket.on("ice-candidate", (candidate) => {
      const roomId = getRoomByUser(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit("ice-candidate", candidate);
    });

    // --------------------------
    // DISCONNECT
    // --------------------------
    socket.on("disconnect", () => {
      const roomId = getRoomByUser(socket.id);
      if (roomId) {
        socket.to(roomId).emit("partner_left");
        removeRoom(roomId);
      }
      console.log("Socket disconnected:", socket.id);
    });
  });
};
