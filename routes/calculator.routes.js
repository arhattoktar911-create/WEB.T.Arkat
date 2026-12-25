'use strict';
const router = require('express').Router();
router.get('/', require('../controllers/calculator.controller').page);
module.exports = router;
