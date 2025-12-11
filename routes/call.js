const express = require('express');
const router = express.Router();


module.exports = (io) => {
    // console.log(io)
    // setInterval(()=>{
    //     io.emit('call', 'hello')
    // }, 3000)
    router.post('/MakeCall', (req,res) => {
        io.emit('call', 
            {
                roomId: req.body.roomId,
                userId: req.body.userId,
            })
    })
    return router
}
