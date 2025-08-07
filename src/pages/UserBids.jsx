import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import PaymentModal from "../components/PaymentModal";
import ReviewPromptModal from "../components/ReviewPromptModal";
import ReviewFormModal from "../components/ReviewFormModal";
import { getAuth } from "firebase/auth";
import { toast } from "react-toastify";
import "./UserBids.css";
import Spinner from "../components/Spinner";
import { loadStripe } from "@stripe/stripe-js";

const UserBids = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId");
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingDetails, setListingDetails] = useState({});
  const [reviewPromptModalOpen, setReviewPromptModalOpen] = useState(false);
  const [reviewFormModalOpen, setReviewFormModalOpen] = useState(false);
  const [selectedSellerName, setSelectedSellerName] = useState("");
  const [selectedSellerStripeId, setSelectedSellerStripeId] = useState(""); 
  const [bidAmount, setBidAmount] = useState(0); 

  useEffect(() => {
    const fetchBids = async () => {
      try {
        const bidsRef = collection(db, "bidders");
        const q = query(bidsRef, where("userRef", "==", userId));
        const querySnapshot = await getDocs(q);

        const bidsData = [];
        querySnapshot.forEach((doc) => {
          bidsData.push({ id: doc.id, ...doc.data() });
        });
        setBids(bidsData);

        const listingsData = {};
        for (const bid of bidsData) {
          const listingRef = doc(db, "listings", bid.listingId);
          const listingSnap = await getDoc(listingRef);

          if (listingSnap.exists()) {
            const listingData = listingSnap.data();
            const userRef = listingData.userRef; // Seller's

            const userSnap = await getDoc(doc(db, "users", userRef));
            if (userSnap.exists()) {
              const userData = userSnap.data();
              listingsData[bid.listingId] = {
                ...listingData,
                sellerName: userData.name,
                sellerStripeId: userData.stripeId,
              };
            } else {
              console.log(`No user found for userRef: ${userRef}`);
            }
          }
        }

        setListingDetails(listingsData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching bids:", error);
        setLoading(false);
      }
    };

    if (userId) {
      fetchBids();
    }
  }, [userId]);

  const handlePaymentComplete = async (bidAmount, sellerName) => {
    console.log(`Bid Amount: ${bidAmount}`);
  
   
    const apiUrl = "http://localhost:3001"; 
  
    // Load Stripe
    const stripe = await loadStripe("pk_test_51MaJPaIKPrMlwIElv0AdsYZUSFVCf6tdqMzGSU7DvBbWn9PmWPhfqQMPqnBurPHUsJ6w3hMe3JBrcUPjBICbAgZ300JfEDEjPa");
  
    const body = {
      name: sellerName,
      amount: bidAmount,
    };
  
    const headers = {
      "Content-Type": "application/json",
    };
  
    try {
      // Send request 
      const response = await fetch(`${apiUrl}/create-checkout-session`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body),
      });
  
      const session = await response.json();
  
      // Redirect to Stripe Checkout
      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });
  
    
      if (result.error) {
        console.error(result.error.message);
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
    }
  
   
    setSelectedSellerName(sellerName);
 
  };
  

  const handleReviewPrompt = (bidAmount, sellerName) => {
    setSelectedSellerName(sellerName); // Update seller name state
    setBidAmount(bidAmount); // Update bid amount state
    setReviewFormModalOpen(true); // Open review form modal
  };

  const handleReviewSubmit = async (reviewText, rating) => {
    try {
      setLoading(true);
      const auth = getAuth();
      const currentUser = auth.currentUser;
  
      const reviewDocRef = doc(collection(db, "tokens")); // 
      const reviewData = {
        userId: currentUser.uid,
        userName: currentUser.displayName,
        sellerName: selectedSellerName, 
        reviewText,
        rating,
        bidAmount, // Use kro bid amount bhai
        timestamp: new Date(),
      };
  
      await setDoc(reviewDocRef, reviewData);
      toast.success("Review submitted successfully!");
      setLoading(false);
    } catch (error) {
      console.error("Error submitting review:", error);
      setLoading(false);
    }
  };

  const proceedWithPayment = async (bidAmount, sellerName, sellerStripeId) => {
    const apiUrl = "http://localhost:3001"; // Backend server URL
    const stripe = await loadStripe("pk_test_51MaJPaIKPrMlwIElv0AdsYZUSFVCf6tdqMzGSU7DvBbWn9PmWPhfqQMPqnBurPHUsJ6w3hMe3JBrcUPjBICbAgZ300JfEDEjPa");

    const body = {
      name: sellerName,
      amount: bidAmount,
      stripeId: sellerStripeId, 
    };

    const headers = {
      "Content-Type": "application/json",
    };

    try {
      const response = await fetch(`${apiUrl}/create-checkout-session`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      const session = await response.json();

      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });

      if (result.error) {
        console.error(result.error.message);
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (bids.length === 0) {
    return <p className="flex justify-center items-center h-screen">No bids found for this user.</p>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Your Bids</h1>
      <ul className="space-y-6">
        {bids.map((bid) => (
          <li
            key={bid.id}
            className="p-6 border rounded-lg shadow-lg flex justify-between items-center hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center gap-6">
              <img
                src={listingDetails[bid.listingId]?.imgUrls[0] || ""}
                alt="Car"
                className="w-20 h-20 object-cover rounded-lg border border-gray-300"
              />
              <div>
                <p className="text-lg font-medium text-gray-800">
                  Car Name:{" "}
                  <span className="font-normal">
                    {listingDetails[bid.listingId]?.carName || "Loading..."}
                  </span>
                </p>
                <p className="text-lg font-medium text-gray-800">
                  Seller Name:{" "}
                  <span className="font-normal">
                    {listingDetails[bid.listingId]?.sellerName || "Loading..."}
                  </span>
                </p>
                <p className="text-lg font-medium text-gray-800">
                  Bid Amount:{" "}
                  <span className="font-normal">{bid.bidAmount}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-4">
            <button
    className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-blue-600 transition duration-300"
    onClick={() =>
      handlePaymentComplete(
        bid.bidAmount,
        listingDetails[bid.listingId]?.sellerName,
        listingDetails[bid.listingId]?.sellerStripeId
      )
    }
  >
    Pay
  </button>
  <button
  className="bg-green-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-green-600 transition duration-300"
  onClick={() =>
    handleReviewPrompt(
      bid.bidAmount,
      listingDetails[bid.listingId]?.sellerName
    )
  }
>
  Review
</button>;
            </div>
          </li>
        ))}
      </ul>

      {reviewPromptModalOpen && (
        <ReviewPromptModal
          onClose={() => setReviewPromptModalOpen(false)}
          onReview={handleReviewPrompt}
        />
      )}

      {reviewFormModalOpen && (
        <ReviewFormModal
          sellerName={selectedSellerName}
          onClose={() => setReviewFormModalOpen(false)}
          onReviewSubmit={handleReviewSubmit}
        />
      )}
    </div>
  );
};

export default UserBids;
