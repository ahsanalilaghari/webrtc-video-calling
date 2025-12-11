const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('login')
});

router.get('/room', (req, res) => {
  const { roomID, socketID } = req.query;
  res.render('room', { roomID, socketID });
});

router.get('/index', (req, res) => {
  //console.log(req.query.userInfo)
  const userInfo = JSON.parse(req.query.userInfo);
  res.render('index', { userInfo })
});

module.exports = router;
