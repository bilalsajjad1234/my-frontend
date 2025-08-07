import React, { useState } from "react";

const ReviewFormModal = ({ sellerName, onClose, onReviewSubmit }) => {
  const [reviewText, setReviewText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0); 

 
  const handleReviewSubmit = async () => {
    if (reviewText.trim() && selectedRating > 0) {
      await onReviewSubmit(reviewText.trim(), selectedRating); 
      onClose();
    } else if (selectedRating === 0) {
      alert("🚨 Please select a rating before submitting!");
    } else {
      alert("🚨 Please write a review before submitting!");
    }
  };

  // Function to add selected emoji to the review text
  const addEmoji = (emoji) => {
    setReviewText((prev) => prev + emoji.native);
    setShowEmojiPicker(false);
  };

  // Function to handle rating selection
  const handleRatingClick = (rating) => {
    setSelectedRating(rating); // Update selected rating
    console.log(`Selected rating: ${rating}`); // Log the selected rating
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96">
        <h3 className="text-xl font-semibold text-center mb-4">
          📝 Write a Review for <span className="text-blue-500">{sellerName}</span>
        </h3>

        {/* 5-Star Rating System */}
        <div className="flex justify-center mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={`text-3xl cursor-pointer ${
                star <= selectedRating ? "text-yellow-400" : "text-gray-400"
              }`}
              onClick={() => handleRatingClick(star)}
            >
              ★
            </span>
          ))}
        </div>

        {/* Textarea for review input */}
        <textarea
          placeholder="💬 Write your review here..."
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="w-full h-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
        />

        {/* Buttons for Submit and Close */}
        <div className="mt-4 flex gap-4">
          <button
            onClick={handleReviewSubmit}
            className="w-full bg-blue-500 text-white py-2 rounded-lg shadow-md hover:bg-blue-600 transition duration-300"
          >
            ✅ Submit Review
          </button>
          <button
            onClick={onClose}
            className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg shadow-md hover:bg-gray-300 transition duration-300"
          >
            ❌ Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewFormModal;
