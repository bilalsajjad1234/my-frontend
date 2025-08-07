import React, { useEffect, useState } from 'react';
import { onMessageListener, requestPermission } from '../firebase';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getAuth } from 'firebase/auth';
import { db } from '../firebase'
import { collection, doc, getDocs, orderBy, query, updateDoc, where } from 'firebase/firestore'
import HomeList from './HomeList';
import Spinner from '../components/Spinner';

const App = () => {
const [loading , setLoading] = useState(false)
  const [listings, setListings] = useState([]);
  const [formData, setForm] = useState({
    userName : "",
    bidAmount : ""
});
function onChange(e){
  setForm((prev)=>({
    ...prev,
    [e.target.id]:e.target.value
  }))
}
const auth = getAuth()
useEffect(() => {
  async function fetchUserListings() {
    setLoading(true);
    
    
    const currentUserId = auth.currentUser ? auth.currentUser.uid : null;
    
    const listingRef = collection(db, "listings");
    let q;
    
    if (currentUserId) {
      
      q = query(listingRef, where("userRef", "!=", currentUserId));
    } else {
  
      q = query(listingRef);
    }

    const querySnap = await getDocs(q);
    let listings = [];
    querySnap.forEach((doc) => {
      listings.push({
        id: doc.id,
        data: doc.data(),
      });
    });

    setLoading(false);
    setListings(listings);
  }

  fetchUserListings();
}, []);

    

      if(loading){
        return <Spinner />
      }
    
  
   
     return (
      <>
        {!loading && listings.length > 0 ? (
          <>
            <h1 className='text-center mt-3 text-black font-semibold text-[22px] mb-3'>Listings</h1>
            <div className='mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
            
              {listings.map((listing) => (
                <HomeList key={listing.id} id={listing.id} listing={listing.data} />
              ))}
            </div>
          </>
        ) : (
          <h2 className="text-center text-black mt-3 text-[17px]">No Listings Found</h2>
        )}
      </>
    );
    
    
};

export default App;
