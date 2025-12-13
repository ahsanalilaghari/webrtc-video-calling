# WebRTC Video Calling (P2P) Web App

## Overview
A minimal peer-to-peer video calling web app using WebRTC for media and Socket.IO for signaling/room management. Once a call is established, media flows directly between browsers (P2P) for low-latency communication. The app is designed to be simple, fast, and resilient: if the signaling server goes down after a call is connected, the ongoing call typically continues.

## Why WebRTC
- **Low latency:** Direct browser-to-browser media path when possible.
- **Resilience:** Existing calls usually persist if signaling becomes temporarily unavailable.

## Features
- Create/join one-to-one rooms
- P2P audio/video using WebRTC (PeerJS)
- WebSocket signaling with Socket.IO
- Basic UI (HTML/CSS/EJS) for call controls
- Simple room lifecycle (join, connect, hang up)

## Architecture (High Level)
- **Client (Browser):** Captures media, sets up RTCPeerConnection (PeerJS).
- **Signaling Server (Node/Express + Socket.IO):** Room management and message relay for offer/answer.
- **Media Path:** Direct P2P where possible; may use TURN relay if NAT traversal fails.

## Tech Stack
- **Backend:** Node.js, Express, Socket.IO
- **WebRTC Helper:** PeerJS
- **Frontend:** HTML, CSS, JavaScript, EJS templates

## Video Call b/w my phone and laptop screenshot

![Video Call Screenshot](./Video-call.png)

# Setup


## To set up the server
- Execute "npm i" command on cmd in the current directory
- Finally, execute "npm run devStart" to run the node server

## To run the application
- Open your browser and hit "localhost:3000"
- Allow media permissions
- You will notice you are the only one in the room
- Duplicate the tab or copy the same url for the search bar and paste in a new tab
- You will see another instance of you

## To access the app from different devices
- We need to expose our local port on the public internet
- We set up tunnelling via localtunnel npm package
- On your terminal, execute "npm install -g localtunnel" to install it
- Run your node server
- On a different terminal, execute "lt --port 3000"
- Open the returned url in the browser and other device
- Note: The password is the IP address of the server
