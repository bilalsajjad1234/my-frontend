import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import Spinner from '../components/Spinner';
import HomeList from './HomeList';
import { Search, AlertCircle } from 'lucide-react';

const SearchResults = () => {
  const [results, setResults] = useState([]);
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const searchQuery = new URLSearchParams(location.search).get("query");

  useEffect(() => {
    const fetchResults = async () => {
      if (searchQuery) {
        try {
          const q = query(
            collection(db, "listings"),
            where("carName", "==", searchQuery)
          );
          const querySnapshot = await getDocs(q);
          const listings = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setResults(listings);
        } catch (error) {
          console.error("Error fetching search results:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    setLoading(true);
    fetchResults();
  }, [searchQuery]);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Search className="text-blue-600" size={28} />
        <h3 className="text-2xl font-bold text-gray-800">
          Search Results for "<span className="text-blue-600">{searchQuery}</span>"
        </h3>
      </div>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((listing) => (
            <HomeList key={listing.id} id={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center mt-10 text-gray-600">
          <AlertCircle size={48} className="text-red-500 mb-3" />
          <p className="text-lg font-medium">
            No results found for "<span className="text-red-600">{searchQuery}</span>".
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
