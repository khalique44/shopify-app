import express from 'express';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import Shopify from './shopify.js';
import cookieParser from 'cookie-parser';
import webhookRoutes from './routes/webhook.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(cookieParser());

// Test route
app.get('/', (req, res) => {
  res.send('Shopify app running!');
});

// Webhooks
app.use('/webhooks', webhookRoutes);

// OAuth install route
app.get('/auth', async (req, res) => {
  const shop = req.query.shop;
  if (!shop) return res.status(400).send('Missing shop parameter');

  const authRoute = await Shopify.Auth.beginAuth(
    req,
    res,
    shop,
    '/auth/callback',
    true
  );
  return res.redirect(authRoute);
});

// OAuth callback
app.get('/auth/callback', async (req, res) => {
  try {
    const session = await Shopify.Auth.validateAuthCallback(req, res, req.query);
    res.send(`Authenticated! Shop: ${session.shop}`);
  } catch (error) {
    console.error(error);
    res.status(400).send('Auth failed');
  }
});

app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});
