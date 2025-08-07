import React from "react";

const ReviewPromptModal = ({ onClose, onReview }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96 text-center">
        <h4 className="text-xl font-semibold mb-4 text-gray-800">
          Would you like to review the seller?
        </h4>
        <div className="flex gap-4 justify-center mt-4">
          <button
            onClick={() => onReview(true)}
            className="w-full bg-green-500 text-white py-2 rounded-lg shadow-md hover:bg-green-600 transition duration-300"
          >
            Yes
          </button>
          <button
            onClick={() => onReview(false)}
            className="w-full bg-red-500 text-white py-2 rounded-lg shadow-md hover:bg-red-600 transition duration-300"
          >
            No
          </button>
        </div>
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

export default ReviewPromptModal;
