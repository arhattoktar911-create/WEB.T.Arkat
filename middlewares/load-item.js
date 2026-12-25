'use strict';
const service = require('../services/menu-items.service');
module.exports = async (req, res, next) => {
  req.item = await service.getById(req.params.id); // throws 404; Express 5 forwards it
  next();
};
