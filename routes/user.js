const express = require('express')
const router = express.Router()

global.users = [
    { 
        username: 'admin', 
        friends: new Set(['friend', "friend2", "friend3"]), 
        status: 'offline', 
        friendReqIn: new Set(), 
        friendReqOut: new Set(),
        socketID: null
    },
    { 
        username: 'friend', 
        friends: new Set(['admin', "friend2"]), 
        status: 'offline', 
        friendReqIn: new Set(), 
        friendReqOut: new Set(),
        socketID: null
    },
    { 
        username: 'friend2', 
        friends: new Set(['admin']), 
        status: 'offline', 
        friendReqIn: new Set(), 
        friendReqOut: new Set(),
        socketID: null
    },
    { 
        username: 'friend3', 
        friends: new Set(['admin']), 
        status: 'offline', 
        friendReqIn: new Set(), 
        friendReqOut: new Set(),
        socketID: null
    }
]

router.post('/CreateAccount', (req, res) => {
    if (users.find(i => i.username == req.body.username) != null) {
        res.status(400).send('Username taken')
        return
    }

    newUser = {
        username: req.body.username,
        friends: new Set(),
        status: 'offline',
        friendRequests: [], 
        friendReqIn: new Set(), 
        friendReqOut: new Set(),
        socketID: null
    }

    users.push(newUser)
    res.send(newUser)
})

router.post('/login', (req, res) => {
    userInfo = users.find(i => i.username == req.body.username)
    if (userInfo == null) {
        res.status(400).send('User not found')
        return
    }

    userInfo.status = 'online'
    temp = { ...userInfo }
    temp.friends = [...temp.friends]
    res.send(temp)
})

router.post('/logout', (req, res) => {
    userInfo = users.find(i => i.username == req.body.username)
    userInfo.status = 'offline'
    res.send('Logged out')
})

router.post('/CreateFriendRequest', (req, res) => {
    let otherUser = users.find(i => i.username == req.body.otherUsername)
    let user = users.find(i => i.username == req.body.username)
    
    if (otherUser == null || user == null) {
        res.status(400).send('User not found or other user not found')
        return
    }
    if (user.friends.has(otherUser.username)) {
        res.status(400).send('User already in friends list')
        return
    }
    if (otherUser.friendReqIn.has(user.username)) {
        res.status(400).send('Friend request already sent')
        return
    }

    otherUser.friendReqIn.add(user.username)
    user.friendReqOut.add(otherUser.username)
    res.send('Friend request sent')
})

router.post('/AnswerFriendRequest', (req, res) => {
    let otherUser = users.find(i => i.username == req.body.otherUsername)
    let user = users.find(i => i.username == req.body.username)

    if (req.body.isAccepted) {
        user.friends.add(req.body.otherUsername)
        otherUser.friends.add(req.body.username)
        res.send('Friend added')
    } else {
        res.status(400).send('Friend request ignored')
    }

    user.friendReqIn.delete(req.body.otherUsername)
    otherUser.friendReqOut.delete(req.body.username)
})

router.post('/UpdateStatus', (req, res) => {
    let user = users.find(i => i.username == req.body.username)
    let status = req.body.status

    if (status != 'Invisible' && status != 'Away' && status != 'DoNotDisturb' && status != 'Online') {
        res.status(500).send('Invalid status. Valid statuses are "Online", "Invisible", "Away" or "DoNotDisturb"')
        return
    }
    user.status = status
    res.send('Status updated')
})

router.get('/GetFriendStatus', function(req, res) {
    friendStatus = {}
    for (let i of users.find(i => i.username == req.query.username).friends.keys()) 
        friendStatus[i] = users.find(x => x.username == i).status
    
    res.send(friendStatus)
})

module.exports = router
