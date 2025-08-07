import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, onSnapshot, getDocs, doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase";
import "./message.css";

const MessagesList = () => {
  const [chats, setChats] = useState([]);
  const [users, setUsers] = useState([]);
  const [carNames, setCarNames] = useState({});
  const [loadingCarNames, setLoadingCarNames] = useState({}); 
  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const chatsRef = collection(db, "chats");
    const q = query(chatsRef, where("participantIds", "array-contains", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedChats = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setChats(fetchedChats);
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  useEffect(() => {
    const fetchUsers = async () => {
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(usersRef);
      const usersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
      }));
      setUsers(usersData);
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    const fetchCarNames = async () => {
      const carNamesObject = {};
      const loadingStatus = {};

      for (const chat of chats) {
        const listingId = chat.listingId;
        if (listingId) {
          loadingStatus[chat.id] = true; // Set loading truE KRO BABA
          const listingDocRef = doc(db, "listings", listingId);
          const listingDocSnap = await getDoc(listingDocRef);
          if (listingDocSnap.exists()) {
            carNamesObject[chat.id] = listingDocSnap.data().carName;
          } else {
            carNamesObject[chat.id] = "Unknown Car"; // Fallback FALLBACK AJAO
          }
          loadingStatus[chat.id] = false; // Loading complete for the specific chat
        }
      }

      setCarNames(carNamesObject);
      setLoadingCarNames(loadingStatus);
    };

    if (chats.length > 0) {
      fetchCarNames();
    }
  }, [chats]);

  const handleChatClick = (chat) => {
    const otherParticipantId = chat.participantIds.find(
      (id) => id !== auth.currentUser.uid
    );

    const listingId = chat.listingId;

    navigate(`/chat/${auth.currentUser.uid}/${otherParticipantId}/${listingId}`, {
      state: { currentUserId: auth.currentUser.uid, listingId },
    });
  };

  const getUserName = (userId) => {
    const user = users.find((user) => user.id === userId);
    return user ? user.name : "Unknown User";
  };

  return (
    <div className="messages-list flex flex-col items-center justify-center mt-5 bg-opacity-90 p-6 rounded-lg shadow-lg max-w-lg mx-auto bg-white">
      <h2 className="text-2xl font-semibold text-center text-gray-600 mb-6 bg-transparent">
        Choose Whom You Want to Text
      </h2>

      {chats.length > 0 ? (
        <ul className="space-y-3 w-full">
          {chats.map((chat) => (
            <li
              key={chat.id}
              onClick={() => handleChatClick(chat)}
              className="cursor-pointer p-4 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 text-gray-100 hover:shadow-xl transform transition-all duration-300 ease-in-out hover:scale-105 relative"
            >
              <div className="flex justify-between items-center mb-2">
                <p className="text-lg font-semibold text-white">
                  Chat with {chat.participantIds.filter((id) => id !== auth.currentUser.uid).map(getUserName).join(", ")}
                </p>
              </div>
              {carNames[chat.id] ? (
                <p className="car-name text-sm text-gray-300 absolute top-0 right-0 mt-2 mr-4 bg-opacity-70 bg-gray-800 px-2 py-1 rounded-full">
                  {loadingCarNames[chat.id] ? "Loading..." : carNames[chat.id]}
                </p>
              ) : (
                <p className="car-name text-sm text-gray-300 absolute top-0 right-0 mt-2 mr-4 bg-opacity-70 bg-gray-800 px-2 py-1 rounded-full">
                  Loading...
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-lg text-center text-gray-500">No active chats found.</p>
      )}
    </div>
  );
};

export default MessagesList;
