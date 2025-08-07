import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { useParams } from 'react-router-dom';

const SellerReviewsPage = () => {
  const [sellerName, setSellerName] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { userId } = useParams();

  useEffect(() => {
    const fetchSellerName = async () => {
      const usersRef = collection(db, 'users');
      const userQuery = query(usersRef, where('uid', '==', userId));
      const userSnapshot = await getDocs(userQuery);
      if (!userSnapshot.empty) {
        const userData = userSnapshot.docs[0].data();
        setSellerName(userData.name);
      }
    };

    fetchSellerName();
  }, [userId]);

  useEffect(() => {
    if (sellerName) {
      const reviewsRef = collection(db, 'tokens'); 
      const reviewsQuery = query(reviewsRef, where('sellerName', '==', sellerName));

      const unsubscribe = onSnapshot(reviewsQuery, (snapshot) => {
        const fetchedReviews = snapshot.docs.map((doc) => doc.data());
        setReviews(fetchedReviews);
        setLoading(false);
      });

      return () => unsubscribe(); 
    }
  }, [sellerName]);


  const renderStars = (rating) => {
    let stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          fill={i <= rating ? 'yellow' : 'gray'}
          viewBox="0 0 24 24"
          width="24"
          height="24"
        >
          <path d="M12 17.75l-5.46 2.87 1.04-6.09-4.4-4.3 6.06-.88 2.7-5.49 2.7 5.49 6.06.88-4.4 4.3 1.04 6.09z" />
        </svg>
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl font-semibold text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Reviews for {sellerName}</h1>

      {reviews.length > 0 ? (
        <div className="space-y-6">
          {reviews.map((review, index) => (
            <div key={index} className="border p-6 rounded-lg shadow-lg bg-white hover:shadow-xl transition-shadow">
              <h3 className="text-xl font-semibold text-gray-800">{review.userName}</h3>
              <div className="flex mt-2">
                {renderStars(review.rating)} {/* Render the stars based on rating */}
              </div>
              <p className="mt-2 text-sm font-medium text-gray-500"><strong>Comment:</strong> {review.reviewText}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-600 text-lg">No reviews yet</p>
      )}
    </div>
  );
};

export default SellerReviewsPage;
