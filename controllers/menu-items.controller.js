'use strict';
const service = require('../services/menu-items.service');

const MESSAGES = { created: 'Menu item created', updated: 'Menu item updated', deleted: 'Menu item deleted' };
const message = (req) => MESSAGES[req.query.msg];

exports.list = async (req, res) => {
  const items = await service.list(req.query);
  res.render('menu-items/list', { items, query: req.query, sortFields: service.SORT_FIELDS, message: message(req) });
};
exports.newForm = (req, res) => res.render('menu-items/form', { values: { available: true }, errors: {} });
exports.editForm = (req, res) => res.render('menu-items/form', { values: req.item, errors: {} });
exports.show = (req, res) => res.render('menu-items/show', { item: req.item, message: message(req) });
exports.create = async (req, res) => {
  const item = await service.create(req.body);
  res.redirect(303, `/menu-items/${item.id}?msg=created`);
};
exports.update = async (req, res) => {
  await service.update(req.item.id, req.body);
  res.redirect(303, `/menu-items/${req.item.id}?msg=updated`);
};
exports.remove = async (req, res) => {
  await service.remove(req.item.id);
  res.redirect(303, '/menu-items?msg=deleted');
};
exports.apiList = async (req, res) => res.json(await service.list(req.query));
exports.apiShow = (req, res) => res.json(req.item);
