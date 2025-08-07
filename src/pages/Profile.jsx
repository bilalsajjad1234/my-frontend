import { getAuth, updateProfile } from 'firebase/auth';
import { collection, doc, getDocs, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import { FaCar } from "react-icons/fa";
import Listing from './Listing';
import Spinner from '../components/Spinner';
import Prediction from './Prediction'
import {
  User,
  User2,
  Mail,
  LogOut,
  CircleHelp,
  Check,
  Car,
  ListOrdered,
} from 'lucide-react';


const Profile = () => {
  const nav = useNavigate();
  const [changeDetails, setChangeDetails] = useState(false);
  const [loading, setLoading] = useState(true); 
  const [listings, setListings] = useState([]);
  const [bidders, setBidders] = useState([]); 
  const auth = getAuth();
  const [formData, setFormData] = useState({
    name: auth.currentUser.displayName,
    email: auth.currentUser.email,
  });
   const [showForm, setShowForm] = useState(false);

    const handleClick = () => {
        setShowForm(true);
    };

  function onChange(e) {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  }

  async function onSubmit() {
    try {
      if (auth.currentUser.displayName !== formData.name) {
        await updateProfile(auth.currentUser, {
          displayName: formData.name,
        });
      }

      const docRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(docRef, {
        name: formData.name,
      });
      toast.success("Changes Applied");
    } catch (error) {
      console.log(error);
    }
  }

  function onSignout() {
    auth.signOut();
    nav("/signin");
  }


  useEffect(() => {
    const fetchUserListings = () => {
      const listingRef = collection(db, "listings");
      const q = query(listingRef, where("userRef", "==", auth.currentUser.uid));
  
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        let fetchedListings = [];
        querySnapshot.forEach((doc) => {
          fetchedListings.push({
            id: doc.id,
            data: doc.data(),
          });
        });
        setListings(fetchedListings);
        setLoading(false); 
      }, (error) => {
        console.error("Error fetching listings:", error);
        setLoading(false);  
      });
  
      // aur kuch request nh lenin hain
      return () => unsubscribe();
    };
  
    fetchUserListings();
  }, [auth.currentUser.uid]);
  

  const { name, email } = formData;

  if (loading) {
    return <Spinner />;
  }

  return (
   <section className="bg-gray-50 min-h-screen py-10 px-4">
  <h1 className="text-center text-3xl md:text-4xl font-bold text-blue-600 mb-10 flex items-center justify-center gap-2">
    <User2 className="text-blue-600" size={28} />
    My Profile
  </h1>

  <div className="flex justify-center">
    <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-xl">
      <div className="flex flex-col gap-y-6">
        {/* Input Fields */}
        <div className="flex flex-col gap-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              onChange={onChange}
              disabled={!changeDetails}
              className={`w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 ${changeDetails ? 'bg-gray-100' : 'bg-gray-50'}`}
              id="name"
              value={name}
              type="text"
              placeholder="Enter your name"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              onChange={onChange}
              disabled
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 bg-gray-100 cursor-not-allowed text-gray-600"
              id="email"
              value={email}
              type="email"
              placeholder="Your email"
            />
          </div>
        </div>

        {/* Edit + Sign Out + Predict */}
        <div className="flex justify-between items-center">
          <p
            onClick={() => {
              changeDetails && onSubmit();
              setChangeDetails((prev) => !prev);
            }}
            className="cursor-pointer text-blue-600 font-semibold hover:text-blue-700 transition"
          >
            {changeDetails ? 'Apply Changes' : 'Edit Name?'}
          </p>

          <div className="text-right flex flex-col gap-1">
            <p
              onClick={onSignout}
              className="text-sm text-red-600 font-medium cursor-pointer hover:underline"
            >
              <LogOut className="inline-block mr-1" size={16} />
              Sign Out
            </p>

            {!showForm ? (
              <p
                onClick={handleClick}
                className="text-sm text-blue-600 cursor-pointer hover:underline"
              >
                <CircleHelp className="inline-block mr-1" size={16} />
                Predict Price?
              </p>
            ) : (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
                <div className="bg-white max-h-[90vh] w-full max-w-6xl p-8 rounded-2xl shadow-2xl overflow-y-auto relative">
                  <button
                    onClick={() => setShowForm(false)}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-700 text-3xl font-bold z-10 bg-white rounded-full p-2 shadow"
                  >
                    ×
                  </button>
                  <Prediction />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Create Listing Button */}
        <Link to="/create-listing">
          <button className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition-all duration-300">
            <Car className="text-white" size={20} />
            Sell Your Car
          </button>
        </Link>
      </div>
    </div>
  </div>

  {/* Listings */}
  {!loading && listings.length > 0 ? (
    <>
      <h5 className="text-center text-xl font-semibold text-gray-800 mt-10 flex items-center justify-center gap-2">
        <ListOrdered className="text-gray-600" size={20} />
        My Listings
      </h5>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 px-4">
        {listings.map((listing) => (
          <Listing key={listing.id} id={listing.id} listing={listing.data} />
        ))}
      </div>
    </>
  ) : (
    <h3 className="text-center text-gray-500 mt-6">No Listings Found</h3>
  )}
</section>

  );
};

export default Profile;
