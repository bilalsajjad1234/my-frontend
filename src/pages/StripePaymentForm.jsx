import React from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { toast } from 'react-toastify';

const StripePaymentForm = ({ amount, onSuccess, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    const card = elements.getElement(CardElement);

    try {
      const { error, paymentIntent } = await stripe.createPaymentIntent({
        payment_method: {
          card,
          billing_details: { name: 'Test User' },
        },
        amount: amount * 100, // Convert to cents
        currency: 'usd',
      });

      if (error) {
        toast.error(error.message);
      } else if (paymentIntent.status === 'succeeded') {
        toast.success('Payment successful!');
        onSuccess();
      }
    } catch (error) {
      console.error('Payment Error:', error);
      toast.error('Payment failed. Please try again.');
    }
  };

  return (
    <div className="stripe-payment-modal">
      <form onSubmit={handleSubmit}>
        <CardElement />
        <button
          type="submit"
          disabled={!stripe}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg"
        >
          Pay
        </button>
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-500 text-white px-6 py-2 rounded-lg"
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default StripePaymentForm;
