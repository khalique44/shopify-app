import express from 'express';
import Shopify from '../shopify.js';

const router = express.Router();

// Example webhook
router.post('/app-uninstalled', async (req, res) => {
  try {
    const hmac = req.get('X-Shopify-Hmac-Sha256');
    const topic = req.get('X-Shopify-Topic');
    const shop = req.get('X-Shopify-Shop-Domain');

    // verify webhook (simplified)
    const verified = Shopify.Webhooks.Registry.isWebhookVerified(hmac, req.body, process.env.SHOPIFY_API_SECRET);
    if (!verified) return res.status(401).send('Unauthorized');

    console.log(`Webhook received: ${topic} from ${shop}`);
    res.status(200).send('OK');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
});

export default router;
