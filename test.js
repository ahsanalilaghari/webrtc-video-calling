/**
 * * @file client.js
 * For every client(user):
 * 1. Send heartbeat to the server every 5 seconds
 * 2. get friend list
 * 3. Answer incoming calls
 */
const express = require("express");
const fetch = require("node-fetch");
require("./routes/user");

// TODO: replace username with the name from the login page
const USERNAME = "admin";
const SERVER_URL = "http://localhost:3000/heartbeat";

const router = express.Router();

const app = express();
const client = require("http").Server(app);
app.use(express.json());
app.use("/client", router);

async function startHeartbeats(username, url) {
  let heartbeatTimer = null;
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer);
  }
  async function sendHeartBeat() {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      console.log(
        `Heartbeat sent by ${username} at`,
        new Date().toLocaleTimeString()
      );
    } catch (error) {
      console.error(`Failed to send heartbeat for ${username}:`, error.message);
    }
  }
  heartbeatTimer = setInterval(() => {
    sendHeartBeat(USERNAME, SERVER_URL);
  }, 5000);

  return function clearHeartbeats() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      console.log(`Heartbeats stopped for ${username}`);
    }
  };
}

/**
 * @param {username: string}
 * @returns {friendList: Array<{username: string, status: string}>}
 */
router.post("/getFriendList", (req, res) => {
  console.log(111, req.body);
  const userInfo = global.users.find((i) => i.username === req.body.username);
  console.log(222, userInfo);
  if (!userInfo) {
    return res.status(404).json({ message: "User not found" });
  }

  const friendList = Array.from(userInfo.friends).map((friend) => ({
    username: friend,
    status:
      global.users.find((i) => i.username === friend)?.status || "offline",
  }));

  res.json(friendList);
});

/**
 * @param {friendId: string, roomId: UUID}
 */
router.post("/onIncomingCallRequest", (req, res) => {
  // connect to the roomID
});

client.listen(3001, () => {
  console.log("Client is listening on port 3001");
  startHeartbeats(USERNAME, SERVER_URL);
});
