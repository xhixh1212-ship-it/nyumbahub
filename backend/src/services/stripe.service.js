// ── STRIPE ──────────────────────────────────────────────────────
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

exports.charge = async ({ amount, token, description }) => {
  const charge = await stripe.charges.create({
    amount: Math.ceil(amount) * 100, // cents
    currency: 'kes',
    source: token,
    description,
  });
  return charge;
};

exports.createPaymentIntent = async ({ amount, description }) => {
  return stripe.paymentIntents.create({
    amount: Math.ceil(amount) * 100,
    currency: 'kes',
    description,
    automatic_payment_methods: { enabled: true },
  });
};
