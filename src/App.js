import React, { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes , Route } from 'react-router-dom'
import Home from './pages/Home'
import Signin from "./pages/Signin"
import Signup from "./pages/Signup"
import Profile from "./pages/Profile"
import Header from './components/Header'
import PrivateRoute from './components/PrivateRoute'
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Createlisting from './pages/Createlisting'

import SearchResults from './pages/SearchResults'
import Chat from './pages/Chat'
import { requestFcmToken , onMessageListener } from './firebase'
import Listing from './pages/Listing'
import MessagesList from './pages/MessagesList'
import UserBids from './pages/UserBids'
import SellerReviewsPage from './pages/SellersReviewsPage'
import Success from './components/Success'

import Hero from './components/Hero'
import ResetPassword from './pages/ResetPassword'
const App = () => {
  const [fcmToken , setFcmToken] = useState(null)



  useEffect(()=>{
    const fetchFcmToken = async()=>{
      try {

        const token = await requestFcmToken()
        setFcmToken(token)
        console.log(token);
        
        
      } catch (error) { 
        
      }
    }
    fetchFcmToken()

  })


  onMessageListener().then(payload => {
    toast(
      <div>
        <strong>{payload.notification.title}</strong>
         <div>{payload.notification.body}</div>
        </div>,
        { position : "top-center" }





    )
  })
  return (
    <>
   <Router>
    <Header />
    {/* <Hero /> */}
    <Routes>
      <Route path='/' element={<Home />}></Route>
   
      <Route path='/signup' element={<Signup />}></Route> <Route path="/listing/:id" element={<Listing />} />
      <Route path="/messages" element={<MessagesList />} />
      <Route path="/chat/:sellerId/:bidderId/:listingId" element={<Chat />} />
      <Route path="/seller-reviews/:userId" element={<SellerReviewsPage />} />


      <Route path="/search" element={<SearchResults />} />
      <Route path="/success" element={<Success />} />
      <Route path="/user-bids" element={<UserBids />} />

      <Route path='/signin' element={<Signin />}></Route>
      <Route path='/profile' element={<PrivateRoute />}>
      <Route path='/profile' element={<Profile />} />
      </Route>
      <Route path='/forgotpassword' element={<ResetPassword />}></Route>

      <Route path='/create-listing' element={<PrivateRoute />}>
      <Route path='/create-listing' element={<Createlisting/>} />
      
      </Route>
    </Routes>
   </Router>
   <ToastContainer
   position="bottom-center"
   autoClose={5000}
   hideProgressBar={false}
   newestOnTop={false}
   closeOnClick
   rtl={false}
   pauseOnFocusLoss
   draggable
   pauseOnHover
   theme="light"
   
   />

   {/* <Check /> */}
   </>
  )
}

export default App
