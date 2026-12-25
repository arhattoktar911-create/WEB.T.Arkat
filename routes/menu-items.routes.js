'use strict';
const router = require('express').Router();
const controller = require('../controllers/menu-items.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { schema } = require('../services/menu-item.schema');

// Tells the form view and the error handler where the form is submitted
const useForm = (req, res, next) => {
  const id = req.params.id;
  res.locals.form = id
    ? { action: `/menu-items/${id}`, title: 'Edit menu item' }
    : { action: '/menu-items', title: 'New menu item' };
  next();
};

router.get('/', controller.list);
router.get('/new', useForm, controller.newForm); // must be before /:id
router.post('/', useForm, validate(schema), controller.create);
router.get('/:id', loadItem, controller.show);
router.get('/:id/edit', loadItem, useForm, controller.editForm);
router.post('/:id', loadItem, useForm, validate(schema), controller.update);
router.post('/:id/delete', loadItem, controller.remove);
module.exports = router;
