import React, { useState } from "react";

const PaymentModal = ({ onClose, onPaymentComplete }) => {
  const [paymentInfo, setPaymentInfo] = useState("");

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    onPaymentComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96">
        <h2 className="text-2xl font-bold text-center mb-4">Payment Information</h2>
        <form onSubmit={handlePaymentSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Card Number"
            value={paymentInfo}
            onChange={(e) => setPaymentInfo(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded-lg shadow-md hover:bg-blue-600 transition duration-300"
          >
            Pay Now
          </button>
        </form>
        <button
          onClick={onClose}
          className="mt-4 w-full bg-gray-200 text-gray-700 py-2 rounded-lg shadow-md hover:bg-gray-300 transition duration-300"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default PaymentModal;
