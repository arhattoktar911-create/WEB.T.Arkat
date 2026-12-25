'use strict';
const { randomUUID } = require('node:crypto');
const repository = require('../models/menu-items.repository');
const { CATEGORIES } = require('./menu-item.schema');
const { httpError } = require('./errors');

const SORT_FIELDS = ['name', 'price', 'weightG'];
const ORDERS = ['asc', 'desc'];

// Business rule: two menu items cannot have the same name (case-insensitive)
function assertUniqueName(items, name, ownId) {
  const taken = items.some((i) => i.id !== ownId && i.name.toLowerCase() === name.toLowerCase());
  if (taken) throw httpError(409, `A menu item named "${name}" already exists`);
}

function findIndex(items, id) {
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) throw httpError(404, 'Menu item not found');
  return index;
}

async function list({ q = '', category = '', sort = '', order = '' }) {
  if (typeof q !== 'string') throw httpError(400, 'q must be a single value');
  if (category && !CATEGORIES.includes(category)) throw httpError(400, 'Unknown category');
  if (sort && !SORT_FIELDS.includes(sort)) throw httpError(400, 'sort must be name, price or weightG');
  if (order && !ORDERS.includes(order)) throw httpError(400, 'order must be asc or desc');

  const text = q.trim().toLowerCase();
  const items = (await repository.readAll()).filter(
    (i) => i.name.toLowerCase().includes(text) && (!category || i.category === category)
  );
  if (sort) {
    const direction = order === 'desc' ? -1 : 1;
    items.sort((a, b) => direction * (sort === 'name' ? a.name.localeCompare(b.name) : a[sort] - b[sort]));
  }
  return items;
}

async function getById(id) {
  const items = await repository.readAll();
  return items[findIndex(items, id)];
}

function create(data) {
  return repository.change((items) => {
    assertUniqueName(items, data.name);
    const now = new Date().toISOString();
    const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
    items.push(item);
    return item;
  });
}

function update(id, data) {
  return repository.change((items) => {
    const index = findIndex(items, id);
    assertUniqueName(items, data.name, id);
    items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
    return items[index];
  });
}

function remove(id) {
  return repository.change((items) => {
    items.splice(findIndex(items, id), 1);
  });
}

module.exports = { list, getById, create, update, remove, SORT_FIELDS };
