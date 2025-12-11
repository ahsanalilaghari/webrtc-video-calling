const socket = io('/');
import { v4 as uuidv4 } from 'https://cdn.skypack.dev/uuid';

await generateFriendsList()
document.getElementById('username').innerText = userInfo.username
document.getElementById('username2').innerText = userInfo.username

socket.emit('register', userInfo.username, socket.id)

setInterval(() => {
  sendHeartBeat();
  updateFriendsList()
}, 5000);

// socket.on('connect', () => {
//   socket.emit('register', userInfo.username, socket.id)
// })

socket.on('new-call', async (username, roomID) => {
  console.log('incoming call from', username, "RoomID:", roomID)
  const result = confirm(`Accept call from ${username}?`)
  if (result) {
    window.location.href = `/room?roomID=${roomID}`;
  }
})

document.querySelectorAll('.friend-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const friendName = btn.textContent;
    const confirmCall = confirm(`Would you like to call ${friendName}?`);
    if (confirmCall) {
      alert(`Calling ${friendName}...`);
      let roomID = uuidv4()
      socket.emit('call', userInfo.username, friendName,  roomID)
      console.log('Emitting call request to server')
      window.location.href = `/room?roomID=${roomID}&socketID=${socket.id}`;
    }
    console.log('emitting', userInfo.username)
  });
});

async function sendHeartBeat() {
  try {
    const response = await fetch(`${window.location.origin}/heartbeat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username: userInfo.username }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    console.log(
      `Heartbeat sent by ${userInfo.username} at`,
      new Date().toLocaleTimeString()
    );
  } catch (error) {
    console.error(`Failed to send heartbeat for ${username}:`, error.message);
  }
}

async function getFriendStatus() {
  try {
    const response = await fetch(`${window.location.origin}/user/GetFriendStatus?username=${userInfo.username}`, {
      method: "GET",
    });
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.json()
  } catch (error) {
    console.error(`Failed to send heartbeat for ${username}:`, error.message);
  }
}

async function updateFriendsList() {
  Object.entries(await getFriendStatus()).forEach(([friend, status]) => {
    const friendsDiv = document.getElementById(friend)

    if (friendsDiv == null) {
      generateFriendsList()
      return
    }

    if (!friendsDiv.classList.contains(status))
      friendsDiv.className = `status-circle ${status}`
  })
}

async function generateFriendsList() {
  const friendsListDiv = document.getElementById('friend-list')
  friendsListDiv.innerHTML = ''
  Object.entries(await getFriendStatus()).forEach(([friend, status]) => {
      const friendDiv = document.createElement('div')
      friendDiv.innerHTML = `
        <div class="friend">
          <div class="friend-avatar">
            <div id=${friend} class="status-circle ${status}"></div>
          </div>
          <button class="friend-btn">${friend}</button>
        </div>
      `
      friendsListDiv.append(friendDiv)
  })
}
