'use strict';
const CATEGORIES = ['appetizer', 'soup', 'main', 'pizza', 'dessert', 'drink'];
const schema = {
  name: { label: 'Name', type: 'string', required: true, min: 2, max: 80 },
  category: { label: 'Category', type: 'enum', required: true, values: CATEGORIES },
  price: { label: 'Price (KZT)', type: 'number', required: true, min: 1, max: 1000000 },
  weightG: { label: 'Weight (g)', type: 'integer', required: true, min: 1, max: 5000 },
  isVegetarian: { label: 'Vegetarian', type: 'boolean' },
  available: { label: 'Available', type: 'boolean' }
};
module.exports = { schema, CATEGORIES };
