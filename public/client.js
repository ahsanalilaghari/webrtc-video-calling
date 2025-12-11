const socket = io('/');
const myId = SOCKET_ID
const videoGrid = document.getElementById('video-grid');
const myPeer = new Peer(myId, {});
const myVideo = document.createElement('video');
myVideo.muted = true;
const peers = {};

console.log("myID ", myId)
console.log("Requesting media access...");
navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
}).then(stream => {
  console.log("Media access granted, adding my video stream.");
  addVideoStream(myVideo, stream);

  myPeer.on('call', call => {
    console.log("Incoming call received:", call);
    call.answer(stream);
    console.log("Call answered, expecting stream...");
    const video = document.createElement('video');
    
    call.on('stream', userVideoStream => {
      console.log("Stream received from peer, adding to DOM...");
      addVideoStream(video, userVideoStream);
    });
  
    call.on('error', err => console.error("Call error:", err));
    call.on('close', () => console.log("Call closed."));
  });  

  socket.on('user-connected', userId => {
    console.log(`User connected: ${userId}`);
    
    // Wait a short delay to ensure the peer is fully set up
    setTimeout(() => {
      console.log(`Calling new user after delay: ${userId}`);
      connectToNewUser(userId, stream);
    }, 1000); // 1-second delay
  });
}).catch(error => {
  console.error("Error accessing media devices:", error);
});

socket.on('user-disconnected', userId => {
  console.log(`User disconnected: ${userId}`);
  if (peers[userId]) peers[userId].close();
});

myPeer.on('open', id => {
  console.log(`My peer ID is: ${id}`);
  socket.emit('join-room', roomID, id);
});

function connectToNewUser(userId, stream) {
  console.log(`Attempting to call user: ${userId}`);
  const call = myPeer.call(userId, stream);

  if (!call) {
    console.error(`Failed to create a call to user: ${userId}`);
    return;
  }

  const video = document.createElement('video');

  call.on('stream', userVideoStream => {
    console.log(`Stream received from ${userId}, adding to DOM.`);
    addVideoStream(video, userVideoStream);
  });

  call.on('close', () => {
    console.log(`Call closed with ${userId}`);
    video.remove();
  });

  call.on('error', err => console.error("Call error:", err));

  peers[userId] = call;
}

function addVideoStream(video, stream) {
  console.log("Adding video stream to the DOM.");
  video.srcObject = stream;
  video.addEventListener('loadedmetadata', () => {
    video.play();
    console.log("Video playback started.");
  });
  videoGrid.append(video);
}
