import React, { useState, useEffect } from 'react';
import { FaLocationDot } from "react-icons/fa6";
import Moment from 'react-moment';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';
import { addDoc, collection, getDocs, updateDoc, where, query, serverTimestamp, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db, requestFcmToken } from '../firebase';
import { useNavigate } from 'react-router';
import { MdCancel } from "react-icons/md";
import { MdNavigateNext } from "react-icons/md";
import { IoIosArrowBack } from "react-icons/io";
import axios from 'axios'
import { FaSpinner } from "react-icons/fa";

const HomeList = ({ id, listing }) => {
  const auth = getAuth();

  const [formData, setForm] = useState({
    userName:  auth.currentUser ? auth.currentUser.displayName : null,
    bidAmount: "",
    listingId: id
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [biddingStatus, setBiddingStatus] = useState("waiting");

const [isBiddersModalOpen, setIsBiddersModalOpen] = useState(false);
const [highestBidAmount, setHighestBidAmount] = useState(null);
const [biddersList, setBiddersList] = useState([]);

  const [loading, setLoading] = useState(false);
  const [isBidPlaced, setIsBidPlaced] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
   const [timeLeft, setTimeLeft] = useState("");
  const [carData , setCarData] = useState(null)
  const [carModal , setCarModal] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0);

  function onChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.id]: e.target.value
    }));
  }


  useEffect(() => {
  if (biddingStatus === "closed" && id) {
    const unsubscribe = fetchBiddersForListing(id);
    return () => unsubscribe(); // Cleanup snapshot
  }
}, [biddingStatus, id]);


  const getHighestBidder = () => {
  if (!biddersList || biddersList.length === 0 || highestBidAmount === null) return null;

  return biddersList.find(
    (bidder) => Number(bidder.bidAmount) === highestBidAmount
  );
};


  useEffect(() => {
  if (biddersList.length > 0) {
    const maxBid = Math.max(...biddersList.map((b) => Number(b.bidAmount)));
    setHighestBidAmount(maxBid);
  }
}, [biddersList]);

  const handleNext = () => {
    if (currentIndex < listing.imgUrls.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };


  const fetchBiddersForListing = (listingId) => {
  const q = query(
    collection(db, "bidders"),
    where("listingId", "==", listingId)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const updatedBidders = snapshot.docs.map((doc) => doc.data());
    setBiddersList(updatedBidders);
  });

  return unsubscribe; // So we can clean it if needed
};

const openBiddersModal = () => {
  if (!listing || !id) return;

  fetchBiddersForListing(id); // Real-time fetch
  setIsBiddersModalOpen(true);
};



  useEffect(() => {
    const interval = setInterval(() => {
      if (!listing?.starting || !listing?.ending) {
        setBiddingStatus("waiting");
        return;
      }

      const now = new Date();
      const start = listing.starting.toDate();
      const end = listing.ending.toDate();

      if (now < start) {
        setBiddingStatus("waiting");
        setTimeLeft(
          `Starts at ${start.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}`
        );
      } else if (now >= start && now <= end) {
        setBiddingStatus("open");

        const secondsLeft = Math.floor((end - now) / 1000);
        const minutes = Math.floor(secondsLeft / 60);
        const seconds = secondsLeft % 60;
        setTimeLeft(`Time Left: ${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
      } else {
        setBiddingStatus("closed");
        setTimeLeft("Bidding Closed");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [listing]);


  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  async function onSubmit(e) {
   
    e.preventDefault();
    setLoading(true);

    const biddersRef = collection(db, "bidders");
    const userId = auth.currentUser.uid;

    const q = query(biddersRef, where("userRef", "==", userId), where("listingId", "==", id));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const bidDoc = querySnapshot.docs[0];
     
      
      await updateDoc(bidDoc.ref, {
        bidAmount: formData.bidAmount,
        updatedAt: serverTimestamp()
      });
      toast.success("Bid amount updated successfully");
    } else {
      const formDataCopy = {
        ...formData,
        userRef: userId,
        createdAt: serverTimestamp()
      };
      await addDoc(biddersRef, formDataCopy);
      toast.success("Bid is placed successfully");
    }

 
   try {
    var data = {
        title: `${formData.userName} bids ${formData.bidAmount}`,
        body: "New bid placed on your listing!",
        deviceToken: listing.fcmToken
    };

        const result = await axios.post("http://localhost:3001/api/firebase/send-notification",data)
        console.log(result);
        if(result.status === 200){
            toast.success("sent")
        }
        else{
            toast.error("not sent")
        }
        

    }catch(err){
        console.log(err);
        
    }

    setLoading(false);
    closeModal();
  }

  async function openModal() {
 
    if (!auth.currentUser) {
      toast.error("You need to login to place a bid");
      return; 
    }

   
  
    const biddersRef = collection(db, "bidders");
    const userId = auth.currentUser.uid;
  
    const q = query(biddersRef, where("userRef", "==", userId), where("listingId", "==", id));
    const querySnapshot = await getDocs(q);
  
    if (!querySnapshot.empty) {
      const bidData = querySnapshot.docs[0].data();
      setForm((prev) => ({
        ...prev,
        bidAmount: bidData.bidAmount
      }));
      setIsBidPlaced(true);
    } else {
      setIsBidPlaced(false);
    }
  
    setLoading(false);
    setIsModalOpen(true);
  }
  

  function closeModal() {
    setIsModalOpen(false);
  }

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const navigate = useNavigate(); 

 
  const handleReviewsClick = () => {
    const sellerId = listing.userRef; 
    navigate(`/seller-reviews/${sellerId}`); 
  };


  const showCar = async (id) => {
    setLoading(true)
    const docRef = doc(db, "listings", id);
    const docSnap = await getDoc(docRef); 
    if (docSnap.exists()) {
      console.log("Car Data:", docSnap.data());
      setCarData(docSnap.data())
      setCarModal(true)
      setLoading(false)
    } else {
      console.log("No such document!");
    }
  };




 
  

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
        <div className='flex flex-row bg-gray-200 gap-x-4 p-3 rounded-[15px] justify-center items-center'>
        <h1 className='font-bold'>Loading...</h1>
        <FaSpinner className='text-blue-500' />
        </div>
       
      </div>
    );
  }

  return (
    <div className="p-6 mt-6 mb-4 flex flex-col items-center">
      {/* Card Container */}
      <div className="w-[350px] bg-white shadow-md rounded-xl hover:shadow-xl transition-shadow duration-300">
        {/* Image Section */}
        <div onClick={(()=>{
      showCar(id)
    })} className="cursor-pointer relative w-full h-[200px] overflow-hidden rounded-t-xl">
          <img
            loading="lazy"
            className={`w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            src={listing.imgUrls[0]}
            alt="Listing"
            onLoad={handleImageLoad}
          />
          
          <span onClick={handleReviewsClick} className="cursor-pointer absolute top-2 left-2 bg-blue-500 text-white px-3 py-1 text-xs rounded-lg capitalize">
            seller reviews
          </span>
        </div>

        {/* Details Section */}
        <div className="p-4">
          <h4 className="text-lg font-semibold capitalize mb-2">
            {listing.carName}
          </h4>
          <p className="text-gray-600 text-sm mb-3">
            {listing.description.split(' ').slice(0, 10).join(' ')}...
          </p>

          <div className="flex justify-between items-center text-gray-700 text-sm">
            <div className="flex items-center">
              <FaLocationDot className="mr-1 text-blue-600" />
              <span>Jauhar Town, Lahore</span>
            </div>
            <span className="font-bold">Rs {listing.price}</span>
          </div>

          <Moment
            className="block text-gray-500 text-xs italic mt-2"
            fromNow
          >
            {listing.timeStamp?.toDate()}
          </Moment>

        {/* button section */}
 <button
      onClick={() => {
        if (biddingStatus === "open") openModal();
      }}
      disabled={biddingStatus !== "open"}
      className={`mt-4 w-full py-2 rounded-lg shadow-md transition-colors duration-150 ${
        biddingStatus === "open"
          ? "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          : "bg-gray-400 text-white cursor-not-allowed"
      }`}
    >
      {biddingStatus === "waiting"
        ? timeLeft // Will show: Starts at 07:00 PM
        : biddingStatus === "open"
        ? isBidPlaced
          ? `Update Bid • ${timeLeft}`
          : `Place a Bid • ${timeLeft}`
        : "Bidding Closed"}
    </button>
    


      {biddingStatus === "closed" && (
  <div className="mt-4 text-sm text-gray-600">
    {highestBidAmount === null ? (
      <p>Loading highest bidder...</p>
    ) : getHighestBidder() ? (
      <div className="bg-gray-100 border p-3 rounded-lg">
        <p className="font-medium text-gray-700">🏆 Highest Bidder:</p>
        <p className="text-gray-800">
          {getHighestBidder().userName} — Rs. {getHighestBidder().bidAmount}
        </p>
      </div>
    ) : (
      <p>No bids were placed for this listing.</p>
    )}
  </div>
)}




        </div>
        {biddingStatus === "open" && (
  <button
    onClick={openBiddersModal}
    className="text-blue-600 hover:underline mt-2"
  >
    See Who is Bidding
  </button>
)}





      </div>
       

{isBiddersModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
    <div className="bg-white rounded-2xl shadow-2xl w-[90%] sm:w-[400px] max-h-[80vh] overflow-y-auto p-6 animate-fadeIn">
      {/* Modal Header */}
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h1 className="text-xl font-semibold text-gray-800">Current Bidders</h1>
        <button onClick={() => setIsBiddersModalOpen(false)} className="text-red-500 hover:text-red-700 text-2xl">
          <MdCancel />
        </button>
      </div>

      {/* Modal Content */}
      {biddersList.length === 0 ? (
        <p className="text-gray-500 text-center">No bids placed yet.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {biddersList.map((bidder, index) => (
  <div key={index} className="flex justify-between items-center mb-2">
    <div>
      <span className="font-medium">{bidder.userName}</span>
      {Number(bidder.bidAmount) === highestBidAmount && (
       <span className="ml-2 bg-yellow-400 text-black text-[11px] px-2 py-[2px] rounded-full">
  Highest
</span>

      )}
    </div>
    <div className="text-gray-800 font-semibold">Rs. {bidder.bidAmount}</div>
  </div>
))}

        </ul>
      )}
    </div>
  </div>
)}



{/* biddermodal */}

      {/* modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-[400px] relative">
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-xl font-bold"
            >
              &times;
            </button>
            <h4 className="text-xl font-semibold mb-4">
              {isBidPlaced ? "Update Your Bid" : "Place Your Bid"}
            </h4>
            <input
              type="text"
              id="userName"
              disabled
              value={formData.userName}
              required
              onChange={onChange}
              className="w-full mb-3 p-2 border border-gray-300 rounded-lg"
            />
            <input
              type="number"
              id="bidAmount"
              required
              value={formData.bidAmount}
              onChange={onChange}
              placeholder="Enter bid amount"
              className="w-full mb-3 p-2 border border-gray-300 rounded-lg"
            />
            <button
              onClick={onSubmit}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition duration-150"
            >
              {isBidPlaced ? "Update Bid" : "Submit Bid"}
            </button>
          </div>
        </div>
      )}

{carModal && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
    <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden w-[90%] md:w-[45%] animate-fadeIn border border-gray-200">
      
      {/* Image Section */}
      <div className="relative w-full h-[300px] bg-gray-100">
        <img
          loading="lazy"
          className={`w-full h-full object-cover transition-opacity duration-700 ease-in-out rounded-t-2xl ${imageLoaded ? "opacity-100" : "opacity-0"}`}
          src={listing.imgUrls[currentIndex]}
          alt="Listing"
          onLoad={handleImageLoad}
        />

        {/* Prev / Next Arrows */}
        <div
          onClick={handlePrev}
          className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-white bg-black bg-opacity-30 hover:bg-opacity-70 rounded-full p-1 cursor-pointer ${currentIndex === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <IoIosArrowBack size={28} />
        </div>
        <div
          onClick={handleNext}
          className={`absolute right-4 top-1/2 transform -translate-y-1/2 text-white bg-black bg-opacity-30 hover:bg-opacity-70 rounded-full p-1 cursor-pointer ${currentIndex === listing.imgUrls.length - 1 ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <MdNavigateNext size={32} />
        </div>
      </div>

      {/* Details Section */}
      <div className="p-6 space-y-5 text-gray-800">
        <h3 className="text-2xl font-bold capitalize">{listing.carName || "Car Details"}</h3>

        <p className="text-xl text-green-600 font-semibold">
          Price: Rs {listing.price || "N/A"}
        </p>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div><span className="font-semibold">Manufacturer:</span> {listing.manufacture || "N/A"}</div>
          <div><span className="font-semibold">Mileage:</span> {listing.mileage || "N/A"} km</div>
          <div><span className="font-semibold">Transmission:</span> {listing.transmission || "N/A"}</div>
          <div><span className="font-semibold">Condition:</span> {listing.condition || "N/A"}</div>
        </div>

        <div>
          <h4 className="font-semibold mb-1">Description:</h4>
          <p className="text-sm text-gray-600 leading-relaxed">
            {listing.description || "No description available."}
          </p>
        </div>
      </div>

      {/* Close Button */}
      <button
        className="absolute top-4 right-4 text-red-500 hover:text-red-600 transition-all duration-200"
        onClick={() => setCarModal(false)}
      >
        <MdCancel size={28} />
      </button>
    </div>
  </div>
)}


    </div>
  );
};

export default HomeList;
