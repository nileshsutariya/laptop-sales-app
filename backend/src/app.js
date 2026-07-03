const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const { notFound, errorHandler } = require('./middlewares/error.middleware');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/users.routes');
const contactRoutes = require('./modules/contacts/contacts.routes');
const catalogRoutes = require('./modules/catalog/catalog.routes');
const quoteRoutes = require('./modules/quotes/quotes.routes');
const genaiRoutes = require('./modules/genai/genai.routes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

// REST API - versioned base path
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/genai', genaiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
