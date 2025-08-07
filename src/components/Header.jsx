import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";
import {
  Menu,
  X,
  Search,
  Car,
  MessageSquare,
  User2,
  Home,
} from "lucide-react";
import bidbud from "./bb.png";

const Header = () => {
  const [pageState, setPageState] = useState("Sign in");
  const [searchQuery, setSearchQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const auth = getAuth();

  useEffect(() => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        setPageState("Profile");
      } else {
        setPageState("Sign in");
      }
    });
  }, []);

  const pathMatch = (route) => route === location.pathname;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${searchQuery}`);
      setSearchQuery("");
      setIsMenuOpen(false);
    } else {
      toast.warning("Please enter a search term!");
    }
  };

  const handleCarClick = () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      navigate(`/user-bids?userId=${currentUser.uid}`);
    } else {
      toast.error("You must be signed in to view your bids!");
    }
  };

  const handleMessagesClick = () => {
    if (auth.currentUser) {
      navigate("/messages");
    } else {
      toast.error("You must be signed in to access messages!");
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-700 to-indigo-600 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img src={bidbud} alt="Bidbud Logo" className="h-12 w-auto" />
     
        </div>

        {/* Search Bar */}
      
      
      <form
  onSubmit={handleSearchSubmit}
  className="hidden md:flex items-center w-full max-w-lg mx-4 bg-white border border-gray-300 rounded-full shadow-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-all duration-300"
>
  <div className="pl-4 pr-2 text-gray-500">
    <Search size={20} />
  </div>
  <input
    type="text"
    placeholder="Search cars..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="flex-grow bg-transparent text-gray-800 text-sm py-2 pr-4 focus:outline-none focus:ring-0 focus:border-none border-none"
  />
  <button
    type="submit"
    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-5 py-2 transition-all duration-300"
  >
    Search
  </button>
</form>



        {/* Desktop Nav */}
        <div className="hidden lg:flex gap-6 items-center text-white font-medium">
          <Link
            to="/"
            className={`hover:text-yellow-300 transition ${
              pathMatch("/") && "text-yellow-300"
            }`}
          >
            <Home size={20} className="inline mr-1" /> Home
          </Link>
          <Link
            to="/profile"
            className={`hover:text-yellow-300 transition ${
              pathMatch("/profile") && "text-yellow-300"
            }`}
          >
            <User2 size={20} className="inline mr-1" /> Profile
          </Link>
          <button
            onClick={handleMessagesClick}
            className="hover:text-yellow-300 transition"
          >
            <MessageSquare size={20} className="inline mr-1" /> Messages
          </button>
          <button
            onClick={handleCarClick}
            className="hover:text-yellow-300 transition"
          >
            <Car size={20} className="inline mr-1" /> My Bids
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden text-white text-2xl"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Slide-In Menu */}
      <div
        className={`lg:hidden fixed top-0 right-0 w-64 h-full bg-white shadow-lg z-40 transform transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-6 flex flex-col space-y-5 text-gray-800 font-medium">
          <Link to="/" onClick={() => setIsMenuOpen(false)}>
            <Home className="inline mr-2" /> Home
          </Link>
          <Link to="/profile" onClick={() => setIsMenuOpen(false)}>
            <User2 className="inline mr-2" /> Profile
          </Link>
          <button
            onClick={() => {
              handleMessagesClick();
              setIsMenuOpen(false);
            }}
          >
            <MessageSquare className="inline mr-2" /> Messages
          </button>
          <button
            onClick={() => {
              handleCarClick();
              setIsMenuOpen(false);
            }}
          >
            <Car className="inline mr-2" /> My Bids
          </button>
        <form onSubmit={handleSearchSubmit} className="flex items-center mt-4 bg-white border border-gray-300 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-blue-500 transition">
  <Search className="ml-3 text-gray-500" size={18} />
  <input
    type="text"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search cars..."
    className="flex-grow px-3 py-2 bg-transparent text-sm text-gray-700 focus:outline-none"
  />
  <button
    type="submit"
    className="bg-blue-600 p-2 px-4 text-white rounded-r-full hover:bg-blue-700"
  >
    Go
  </button>
</form>

        </div>
      </div>

      {/* Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-30"
          onClick={() => setIsMenuOpen(false)}
        ></div>
      )}
    </header>
  );
};

export default Header;
