'use strict';
const router = require('express').Router();
const items = require('../controllers/menu-items.controller');
const calculator = require('../controllers/calculator.controller');
const loadItem = require('../middlewares/load-item');

router.get('/menu-items', items.apiList);
router.get('/menu-items/:id', loadItem, items.apiShow);
router.get('/calculate', calculator.api);
module.exports = router;
