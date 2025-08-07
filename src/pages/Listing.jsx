import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdEdit, MdDelete } from "react-icons/md";
import { collection, doc, getDocs, query, where, onSnapshot, setDoc, updateDoc, arrayUnion, deleteDoc } from 'firebase/firestore';
import { FaLocationDot } from "react-icons/fa6";
import { db } from '../firebase';
import Moment from 'react-moment';
import { Link } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';

const Listing = ({ id, listing }) => {



  const [loading, setLoading] = useState(false);
  const [loadingg, setLoadingg] = useState(false);
  const [bidders, setBidders] = useState([]);
  const [biddersCount, setBiddersCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); // Modal for editing listing
  const [updatedListing, setUpdatedListing] = useState({
    carName: listing.carName,
    condition: listing.condition,
    description: listing.description,
    fuel: listing.fuel,
    manufacture: listing.manufacture,
    mileage: listing.mileage,
    price: listing.price,
    transmission: listing.transmission,
  });
  const navigate = useNavigate();

 const fetchBidders = async (listingId) => {
  try {
    console.log("Fetching bidders for listing:", listingId);
    setLoading(true);

    const biddersRef = collection(db, "bidders");
    const q = query(biddersRef, where("listingId", "==", listingId));
    const querySnap = await getDocs(q);

    let fetchedBidders = [];
    let highestBid = 0;

    // First pass: collect bidders and find the highest bid
    querySnap.forEach((doc) => {
      const bidder = doc.data();
      fetchedBidders.push(bidder);
      if (bidder.bidAmount > highestBid) {
        highestBid = bidder.bidAmount;
      }
    });

    // Second pass: mark the highest bidder(s)
    fetchedBidders = fetchedBidders.map((bidder) => ({
      ...bidder,
      isHighest: bidder.bidAmount === highestBid,
    }));

    setBidders(fetchedBidders);
    setIsModalOpen(true);
  } catch (error) {
    console.error("Error fetching bidders:", error);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    const biddersRef = collection(db, "bidders");
    const q = query(biddersRef, where("listingId", "==", id));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      setBiddersCount(querySnapshot.size);
    }, (error) => {
      console.error("Error listening to bidders:", error);
    });

    return () => unsubscribe();
  }, [id]);

  const handleContactClick = async (bidderId) => {
    console.log(bidderId);
    
    const sellerId = listing.userRef; 
    const listingId = id;
  
    const chatId = [sellerId, bidderId, listingId].join("_");
    const participantIds = [sellerId, bidderId].sort();

   

  
    try {
      const chatRef = collection(db, "chats");

      const q = query(chatRef, where("chatId", "==", chatId));
      const querySnap = await getDocs(q);

      if (querySnap.empty) {
        await setDoc(doc(db, "chats", chatId), {
          chatId: chatId,
          sellerId: sellerId,
          bidderId: bidderId,
          listingId: listingId, 
          participantIds: participantIds,
          messages: [],
          createdAt: new Date(),
        });
        console.log("New chat created!");
      } else {
        console.log("Chat already exists!");
      }

      navigate(`/chat/${sellerId}/${bidderId}/${listingId}`, { state: { currentUserId: sellerId, listingId } });
    } catch (error) {
      console.error("Error handling contact click:", error);
    }
  };


  const handleDeleteListing = async () => {
    try {
      const listingRef = doc(db, "listings", id); // 'id' ha hamari listingId
      await deleteDoc(listingRef);
      toast.success("Listing Deleted");
      navigate('/'); // Redirect to another page, for example
    } catch (error) {
      console.error("Error deleting listing:", error);
      toast.error("Error deleting listing");
    }
  };


  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setUpdatedListing((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleUpdateListing = async () => {
    try {
      setLoadingg(true)
      const listingRef = doc(db, "listings", id);
      await updateDoc(listingRef, {
        carName: updatedListing.carName,
        condition: updatedListing.condition,
        description: updatedListing.description,
        fuel: updatedListing.fuel,
        manufacture: updatedListing.manufacture,
        mileage: updatedListing.mileage,
        price: updatedListing.price,
        transmission: updatedListing.transmission,
      });
      toast.success("Listing Updated")
      setLoadingg(false)
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating listing:", error);
    }
  };

  if (loading) {
    return <h1><Spinner /></h1>;
  }

  return (
    <div className='px-7 mt-6 mb-4'>
      <div className='flex gap-6 flex-wrap justify-center items-center'>
        <div className='w-[360px] bg-white rounded-lg shadow-lg mb-6 relative overflow-hidden transform hover:scale-105 transition-all duration-300 ease-in-out'>
          <Link to={`/category/${id}`}>
            <img
              loading='lazy'
              className='w-full h-[250px] object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105'
              src={listing.imgUrls[0]}
              alt="Listing"
            />
          </Link>
          <p className='absolute top-3 right-3 px-3 py-2 bg-red-600 text-white text-sm font-semibold rounded-md shadow-lg'>
            {biddersCount} Bidders
          </p>
          <div className='p-3'>
            <div className='flex flex-row justify-between items-center px-1'>
              <h1 className='text-[20px] font-bold capitalize'>{listing.carName}</h1>
              <h1 className='text-[20px] font-semibold text-gray-800'>{`Rs ${listing.price}`}</h1>
            </div>
            <p className='text-gray-600 mt-2 text-sm'>{listing.description}</p>
            <div className='flex justify-start items-center gap-2 mt-3'>
              <FaLocationDot className='text-gray-600' />
              <p className='text-gray-600 font-semibold text-sm'>Jauhar Town Lahore</p>
            </div>
            <Moment className='text-gray-500 text-xs mt-2' fromNow>{listing.timeStamp?.toDate()}</Moment>

            {/* Edit and Delete icons */}
            <div className='flex justify-end gap-3 mt-3'>
              <MdEdit
                onClick={() => setIsEditModalOpen(true)}
                className='text-blue-600 cursor-pointer hover:text-blue-800' size={22} 
              />
              <MdDelete
              onClick={handleDeleteListing} className='text-red-600 cursor-pointer hover:text-red-800' size={22} />
            </div>

            <div className='mt-4'>
              <button
                onClick={() => fetchBidders(id)}
                className='w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-md shadow-md hover:from-blue-600 hover:to-blue-700 transition duration-200'>
                See Bidders
              </button>
            </div>
          </div>
        </div>
      </div>


       {/* Modal for displaying bidders */}
       {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white w-[80%] md:w-[60%] p-6 rounded-lg shadow-lg overflow-auto">
            <h4 className="text-2xl font-semibold mb-5 text-gray-700">Bidders</h4>
            {loading ? (
              <Spinner />
            ) : (
              <div className="max-h-[400px] overflow-y-auto">
                {bidders.length > 0 ? (
  <ul>
    {bidders.map((bidder, index) => (
      <li
        key={index}
        className='flex justify-between items-center mb-5 p-4 border-b border-gray-300 hover:bg-gray-100'
      >
        <div>
          <p className='font-semibold text-gray-800 flex items-center gap-2'>
            {bidder.userName}
            {bidder.isHighest && (
              <span className='text-green-600 font-semibold'>🔥 Highest Bidder</span>
            )}
          </p>
          <p className='text-gray-600'>Bid Amount: Rs {bidder.bidAmount}</p>
        </div>
        <button
          onClick={() => handleContactClick(bidder.userRef)}
          className='bg-gradient-to-r from-green-500 to-green-600 text-white py-2 px-4 rounded-md hover:from-green-600 hover:to-green-700 transition duration-200'
        >
          Contact
        </button>
      </li>
    ))}
  </ul>
) : (
  <p>No bidders yet.</p>
)}

                
              </div>
            )}
            <button
              onClick={() => setIsModalOpen(false)}
              className="mt-5 w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition duration-200">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
{isEditModalOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
    <div className="bg-white w-[90%] md:w-[60%] p-6 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
      <h4 className="text-2xl font-semibold mb-5 text-gray-700">Edit Listing</h4>
      
      {/* Form Fields */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Car Name</label>
        <input
          type="text"
          name="carName"
          value={updatedListing.carName}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Car Name"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Condition</label>
        <input
          type="text"
          name="condition"
          value={updatedListing.condition}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Condition"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Description</label>
        <textarea
          name="description"
          value={updatedListing.description}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Description"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Fuel Type</label>
        <input
          type="text"
          name="fuel"
          value={updatedListing.fuel}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Fuel Type"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Manufacture Year</label>
        <input
          type="text"
          name="manufacture"
          value={updatedListing.manufacture}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Manufacture Year"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Mileage</label>
        <input
          type="text"
          name="mileage"
          value={updatedListing.mileage}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Mileage"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Price</label>
        <input
          type="text"
          name="price"
          value={updatedListing.price}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Price"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700">Transmission</label>
        <input
          type="text"
          name="transmission"
          value={updatedListing.transmission}
          onChange={handleEditChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md"
          placeholder="Transmission"
        />
      </div>

      {/* Modal Buttons */}
      <div className="flex justify-end gap-4">
        <button
          onClick={handleUpdateListing}
          className="bg-green-500 text-white px-5 py-2 rounded-md">
          {loadingg ? "Updating..." : "Update"}
        </button>
        <button
          onClick={() => setIsEditModalOpen(false)}
          className="bg-gray-500 text-white px-5 py-2 rounded-md">
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default Listing;
