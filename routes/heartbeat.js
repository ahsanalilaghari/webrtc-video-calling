const express = require('express');
const router = express.Router();

// online users with heartbeat timers
const onlineUsers = new Map(); // Map<username, { status: string, lastHeartbeat: number }>
HEARTBEAT_TIMEOUT = 5000; // 5 seconds

function checkUserStatus() {
  const now = Date.now();
  for (const [username, info] of onlineUsers.entries()) {
    if (now - info.lastHeartbeat > HEARTBEAT_TIMEOUT) {
      // update the user status
      const user = global.users.find((user) => user.username === username);
      if (user) {
        user.status = "offline";
      }
      // remove it from online users
      onlineUsers.delete(username);
      console.log(`${username} is now offline`);
    }
  }
}

/**
 * Endpoint to receive heartbeat from client
 * @param {username: string}
 */
router.post("/", (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ message: "Username is required" });
  }
  const now = Date.now();
  // maintain the heartbeat timer map
  onlineUsers.set(username, {
    status: "online",
    lastHeartbeat: now,
  });
  // update the user status
  const user = global.users.find((user) => user.username === username);
  if (user) {
    user.status = "online";
  }
  console.log(
    `Heartbeat received from ${username}`
  );
  res.json({ message: "online", serverTime: now });
});

// Check user status every 5000ms
setInterval(checkUserStatus, HEARTBEAT_TIMEOUT);

module.exports = router;
