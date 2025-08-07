import React from "react";
import { useNavigate } from "react-router-dom";

const Success = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md text-center">
        <h1 className="text-3xl font-bold text-green-600 mb-4">
          🎉 Payment Successful! 🎉
        </h1>
        <p className="text-gray-700 mb-6">
          Thank you for your payment! Your transaction was completed successfully.
        </p>
        <button
          className="bg-blue-500 text-white px-6 py-3 rounded-lg shadow-md hover:bg-blue-600 transition"
          onClick={handleBack}
        >
          Go To place more bids
        </button>
      </div>
    </div>
  );
};

export default Success;
