const express = require('express');
const router = express.Router();

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const isDummyKey = !stripeSecret || stripeSecret === 'sk_test_dummy_key';
const stripe = isDummyKey ? null : require('stripe')(stripeSecret);

router.post('/create-payment-intent', async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    
    const amountInCents = Math.round(totalAmount * 100);
    
    if(amountInCents < 50) {
      return res.status(400).json({ error: "Amount must be at least $0.50" });
    }

    if (isDummyKey) {
      return res.json({ clientSecret: 'simulated_payment_intent_for_testing' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
    });
    
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
