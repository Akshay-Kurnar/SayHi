let localStream;
let peerConnection;
const voiceBtn = document.getElementById("voiceBtn");
const servers = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

// CALLER presses voice button
voiceBtn.addEventListener("click", async () => {
  voiceBtn.disabled = true;
  socket.emit("voice-request");
});

// NOTIFICATION: Partner wants voice
socket.on("partner_wants_voice", async () => {
  const accept = confirm("Partner wants to start a voice call. Accept?");
  if (accept) {
    socket.emit("voice-accept");  // notify caller
    await startVoiceCall(true);   // partner becomes initiator
  } else {
    socket.emit("voice-deny");    // notify caller
    voiceBtn.disabled = false;
  }
});

// CALLER: partner accepted
socket.on("voice-start", async () => {
  await startVoiceCall(false);    // caller becomes receiver
});

// CALLER: partner denied
socket.on("voice-denied", () => {
  alert("Partner denied voice call.");
  voiceBtn.disabled = false;
});

// START WebRTC connection
async function startVoiceCall(isInitiator) {
  peerConnection = new RTCPeerConnection(servers);

  // GET local mic
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));
  } catch (err) {
    alert("Microphone access denied!");
    voiceBtn.disabled = false;
    return;
  }

  // ADD remote audio
  const remoteAudio = document.createElement("audio");
  remoteAudio.autoplay = true;
  peerConnection.ontrack = (event) => {
    remoteAudio.srcObject = event.streams[0];
    if (!document.body.contains(remoteAudio)) document.body.appendChild(remoteAudio);
  };

  // ICE candidates
  peerConnection.onicecandidate = (event) => {
    if (event.candidate) socket.emit("ice-candidate", event.candidate);
  };

  // If initiator, create offer
  if (isInitiator) {
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    socket.emit("voice-offer", offer);
  }
}

// HANDLE OFFER from partner
socket.on("voice-offer", async (offer) => {
  if (!peerConnection) await startVoiceCall(false);
  await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  socket.emit("voice-answer", answer);
});

// HANDLE ANSWER from partner
socket.on("voice-answer", async (answer) => {
  await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

// HANDLE ICE candidate from partner
socket.on("ice-candidate", async (candidate) => {
  try {
    await peerConnection.addIceCandidate(candidate);
  } catch (err) {
    console.error(err);
  }
});
