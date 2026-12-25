'use strict';
const path = require('node:path');
const express = require('express');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
const { schema, CATEGORIES } = require('./services/menu-item.schema');
Object.assign(app.locals, { schema, CATEGORIES });

// Order: parsers and static -> logger -> routes -> not found -> error handler
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);

app.use('/', require('./routes/pages.routes'));
app.use('/menu-items', require('./routes/menu-items.routes'));
app.use('/calculator', require('./routes/calculator.routes'));
app.use('/api', require('./routes/api.routes'));

app.use(notFound);
app.use(errorHandler);
module.exports = app;
