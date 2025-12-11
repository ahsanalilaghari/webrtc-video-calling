const express = require('express')
const app = express()
const server = require('http').Server(app)
const io = require('socket.io')(server)
const cors = require('cors')

const userRoute = require('./routes/user')
const indexRoute = require('./routes/index')
const heartbeatRoute = require('./routes/heartbeat')
const callRoute = require('./routes/call')(io)

app.set('view engine', 'ejs')
app.use(express.json())
app.use(express.static('public'))
app.use(cors())

app.use('/caller', callRoute)
app.use('/heartbeat', heartbeatRoute)
app.use('/user', userRoute)
app.use('/', indexRoute)

io.on('connection', socket => {
  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId)
    socket.to(roomId).broadcast.emit('user-connected', userId)

    socket.on('disconnect', () => {
      socket.to(roomId).broadcast.emit('user-disconnected', userId)
    })
  })

  socket.on('register', (username, socketID) => {
    console.log(`Registering: ${username} Socket: ${socketID}`)
    let userInfo = users.find(i => i.username == username)
    userInfo.socketID = socketID
  })

  socket.on('call', (username, otherUsername, roomID) => {
    let userInfo = users.find(i => i.username == otherUsername)
    console.log(`${username} calling ${otherUsername} (${userInfo.socketID})`)
    socket.to(userInfo.socketID).emit('new-call', username, roomID)
  })
})

server.listen(3000)