require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const Stripe = require("stripe");

const PORT = process.env.PORT || 3000;
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || "your_stripe_secret_key";

let stripe;
if (STRIPE_KEY && STRIPE_KEY !== "your_stripe_secret_key") {
    stripe = Stripe(STRIPE_KEY);
}

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, "../responsive-plants-website-main")));

app.post("/checkout", async (req, res) => {
    try {
        const cartItems = req.body.cartItems || [];
        
        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ error: "Cart is empty" });
        }

        // If Stripe is not configured, simulate a successful mock checkout
        if (!stripe) {
            console.log("\n[Stripe Backend] Stripe key is not configured or is the default placeholder.");
            console.log("[Stripe Backend] Serving mock checkout payment page...");
            const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const itemsParam = encodeURIComponent(JSON.stringify(cartItems));
            return res.json({ url: `/checkout.html?mock=true&total=${total.toFixed(2)}&items=${itemsParam}` });
        }

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: cartItems.map(item => ({
                price_data: {
                    currency: "usd",
                    product_data: { name: item.name },
                    unit_amount: Math.round(item.price * 100) // convert to cents
                },
                quantity: item.quantity
            })),
            mode: "payment",
            success_url: `http://localhost:${PORT}/success.html`,
            cancel_url: `http://localhost:${PORT}/cancel.html`
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error("[Stripe Backend] Error creating checkout session:", error.message);
        // Fallback to mock session in case of Stripe API errors (e.g. invalid key)
        console.log("[Stripe Backend] Falling back to mock checkout payment page...");
        const cartItems = req.body.cartItems || [];
        const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const itemsParam = encodeURIComponent(JSON.stringify(cartItems));
        res.json({ url: `/checkout.html?mock=true&total=${total.toFixed(2)}&items=${itemsParam}` });
    }
});

app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`Server running at: http://localhost:${PORT}`);
    console.log(`Frontend is served at: http://localhost:${PORT}`);
    if (!stripe) {
        console.log(`Stripe key: Not configured (running in MOCK checkout mode)`);
    } else {
        console.log(`Stripe key: Configured`);
    }
    console.log(`==================================================\n`);
});

// Export the app for serverless platforms like Vercel
module.exports = app;

