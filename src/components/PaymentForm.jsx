import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';

const PaymentForm = ({ amount }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Create PaymentIntent on backend
            const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/payments/create-payment-intent`, {
                amount: amount * 100, // in paise
            });

            const clientSecret = data.clientSecret;

            // 2. Confirm card payment
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            });

            if (result.error) {
                setError(result.error.message);
            } else if (result.paymentIntent.status === 'succeeded') {
                setSuccess(true);
            }
        } catch (err) {
            console.error(err);
            setError('Payment failed');
        }

        setLoading(false);
    };

    return (
        <form onSubmit={handleSubmit}>
            <CardElement />
            <button type="submit" disabled={!stripe || loading}>
                {loading ? 'Processing...' : 'Pay ₹' + amount}
            </button>
            {error && <p className="text-red-500">{error}</p>}
            {success && <p className="text-green-500">Payment Successful!</p>}
        </form>
    );
};

export default PaymentForm;
