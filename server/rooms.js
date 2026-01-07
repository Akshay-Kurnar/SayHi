const rooms = new Map();

function createRoom(a, b) {
  const roomId = a.socket.id + "#" + b.socket.id;
  rooms.set(roomId, {
    users: [a.socket.id, b.socket.id],
    quitRequest: null
  });
  return roomId;
}

function getRoomByUser(socketId) {
  for (let [id, room] of rooms) {
    if (room.users.includes(socketId)) return id;
  }
  return null;
}

function removeRoom(roomId) {
  rooms.delete(roomId);
}

module.exports = { rooms, createRoom, getRoomByUser, removeRoom };