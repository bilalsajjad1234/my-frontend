import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from 'uuid';
import { GoFileSubmodule } from "react-icons/go"; 
import { IoMdClose } from "react-icons/io";
import { updateDoc } from "firebase/firestore";
import './Chat.css';
import moment from 'moment';


const Chat = () => {
  const { sellerId, bidderId, listingId } = useParams();  
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatPartnerName, setChatPartnerName] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
const [lastSeenTime, setLastSeenTime] = useState(null);

  const [carName, setCarName] = useState("");  
  const [imageFile, setImageFile] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const currentUserId = sellerId; 
  const chatBoxRef = useRef(null);
  const messagesEndRef = useRef(null);

  const chatId = [sellerId, bidderId, listingId].sort().join("_");  
  const chatPartnerId = currentUserId === sellerId ? bidderId : sellerId;


  useEffect(() => {
  const userDocRef = doc(db, "users", chatPartnerId);
  const unsubscribe = onSnapshot(userDocRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data();
      setPartnerOnline(data.isOnline);
      if (data.lastSeen) {
        setLastSeenTime(data.lastSeen.toDate());  // Firestore Timestamp -> JS Date
      }
    }
  });
  return () => unsubscribe();
}, [chatPartnerId]);


const getLastSeenText = () => {
  if (!lastSeenTime) return "Last seen: unknown";
  return `Last seen: ${moment(lastSeenTime).fromNow()}`; // e.g., "5 minutes ago"
};


  useEffect(() => {
    const fetchCarName = async () => {
      try {
        const listingDocRef = doc(db, "listings", listingId);  
        const listingDocSnap = await getDoc(listingDocRef);
        if (listingDocSnap.exists()) {
          setCarName(listingDocSnap.data().carName); 
        }
      } catch (error) {
        console.error("Error fetching listing data:", error);
      }
    };

    fetchCarName();
  }, [listingId]);




  // Optional: Add heartbeat mechanism for more accurate online status
useEffect(() => {
  let heartbeatInterval;

  const updateHeartbeat = async () => {
    try {
      const userDocRef = doc(db, "users", currentUserId);
      await updateDoc(userDocRef, {
        isOnline: true,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error("Error updating heartbeat:", error);
    }
  };

  // Set initial online status
  updateHeartbeat();

  // Update every 30 seconds
  heartbeatInterval = setInterval(updateHeartbeat, 30000);

  const setUserOffline = async () => {
    try {
      const userDocRef = doc(db, "users", currentUserId);
      await updateDoc(userDocRef, {
        isOnline: false,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error("Error setting user offline:", error);
    }
  };

  const handleBeforeUnload = () => {
    setUserOffline();
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      setUserOffline();
      clearInterval(heartbeatInterval);
    } else {
      updateHeartbeat();
      heartbeatInterval = setInterval(updateHeartbeat, 30000);
    }
  };

  window.addEventListener('beforeunload', handleBeforeUnload);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    setUserOffline();
    clearInterval(heartbeatInterval);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}, [currentUserId]);

  useEffect(() => {
    const fetchChatPartnerName = async () => {
      try {
        const userDocRef = doc(db, "users", chatPartnerId);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setChatPartnerName(userDocSnap.data().name);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchChatPartnerName();
  }, [chatPartnerId]);

  useEffect(() => {
    const chatDocRef = doc(db, "chats", chatId);  
    const unsubscribe = onSnapshot(chatDocRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setMessages(data.messages || []);
      }
    });

    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

 const sendMessage = async () => {
  if ((newMessage.trim() === "" && !imageFile) || isSending) return;

  setIsSending(true);
  const receiverId = currentUserId === sellerId ? bidderId : sellerId;

  try {
    let imageUrl = null;

    if (imageFile) {
      imageUrl = await storeImage(imageFile);
      setImageFile(null);
      setUploadProgress(0);
    }

    const chatDocRef = doc(db, "chats", chatId);

    // Ensure all existing messages have seenBy array
    const existingMessages = messages.map(msg => ({
      ...msg,
      seenBy: Array.isArray(msg.seenBy) ? msg.seenBy : []
    }));

    let updatedMessages;

    if (editingIndex !== null) {
      // EDITING existing message
      updatedMessages = [...existingMessages];
      updatedMessages[editingIndex] = {
        ...updatedMessages[editingIndex],
        text: newMessage,
        edited: true,
      };
      setEditingIndex(null); // reset editing state
    } else {
      // SENDING new message
      updatedMessages = [
        ...existingMessages,
        {
          id: uuidv4(),
          text: newMessage,
          senderId: currentUserId,
          receiverId,
          timestamp: new Date(),
          imageUrl: imageUrl,
          seenBy: [],
        },
      ];
    }

    await setDoc(chatDocRef, { messages: updatedMessages }, { merge: true });
    setNewMessage("");
  } catch (error) {
    console.error("Error sending message:", error);
  } finally {
    setIsSending(false);
  }
};








  useEffect(() => {
  const markMessagesAsSeen = async () => {
    if (messages.length === 0) return;

    const chatDocRef = doc(db, "chats", chatId);
    const chatDocSnap = await getDoc(chatDocRef);

    if (chatDocSnap.exists()) {
      let data = chatDocSnap.data();
      let updatedMessages = data.messages.map(msg => {
        const seenBy = Array.isArray(msg.seenBy) ? msg.seenBy : [];
        if (!seenBy.includes(currentUserId) && msg.senderId !== currentUserId) {
          return {
            ...msg,
            seenBy: [...seenBy, currentUserId],
          };
        }
        return {
          ...msg,
          seenBy
        };
      });

      await setDoc(chatDocRef, { messages: updatedMessages }, { merge: true });
    }
  };

  markMessagesAsSeen();
}, [messages, chatId, currentUserId]);



  const storeImage = (image) => {
    return new Promise((resolve, reject) => {
      const storage = getStorage();
      const filename = `chat-images/${currentUserId}-${uuidv4()}-${image.name}`;
      const storageRef = ref(storage, filename);
      const uploadTask = uploadBytesResumable(storageRef, image);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Upload error:", error);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      e.target.value = '';
    } else {
      alert('Please select an image file (JPEG, PNG, etc.)');
    }
  };
  const handleEditClick = (msg) => {
  setNewMessage(msg.text);
  setEditingIndex(messages.indexOf(msg)); // or use msg.id if you add unique IDs
};




  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const openImagePreview = (imageUrl) => {
    setSelectedImage(imageUrl);
    document.body.style.overflow = 'hidden';
  };

  const closeImagePreview = () => {
    setSelectedImage(null);
    document.body.style.overflow = 'auto';
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedImage) {
        closeImagePreview();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  return (
    <div className="chat-page bg-gray-100 min-h-screen flex items-center justify-center p-4">
      <div className="chat-container w-full max-w-2xl bg-white p-4 rounded-lg shadow-lg">
        <h4 className="text-2xl font-bold mb-4 text-center">
  Chat for {carName || "Loading..."} with {chatPartnerName || "Loading..."}
</h4>
<div className="flex flex-col mb-4 text-center justify-center items-center">
 
  <span className={`text-sm ${partnerOnline ? 'text-green-700' : 'text-gray-700'}`}>
    {partnerOnline ? "● Online" : getLastSeenText()}
  </span>
</div>



        <div 
          ref={chatBoxRef}
          className="chat-box overflow-y-auto h-96 mb-4 min-h-[300px] overflow-x-hidden p-2 bg-gray-50 rounded-lg scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-gray-100"
        >
       {messages.length === 0 ? (
  <p className="text-center text-gray-500 py-4">No messages yet. Start the conversation!</p>
) : (
  messages.map((msg, index) => (
    <div
      key={index}
      className={`relative group message mb-3 p-3 rounded-lg ${
        msg.senderId === currentUserId 
          ? "bg-blue-100 ml-auto max-w-[80%]" 
          : "bg-gray-200 mr-auto max-w-[80%]"
      }`}
    >
      {/* Message Text */}
      {msg.text && (
        <p className="message-text break-words">
          {msg.text}
          {msg.edited && (
            <span className="text-xs text-gray-500 ml-2">(edited)</span>
          )}
        </p>
      )}

      {/* Message Image */}
      {msg.imageUrl && (
        <div className="image-message mt-2">
          <img 
            src={msg.imageUrl} 
            alt="sent" 
            className="max-w-full h-auto rounded-lg border border-gray-300 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openImagePreview(msg.imageUrl)}
            onLoad={scrollToBottom}
          />
        </div>
      )}

      {/* Timestamp & Sender Info */}
      <p className="message-info text-xs text-gray-600 mt-1">
        {msg.senderId === currentUserId ? "You" : chatPartnerName} •{" "}
        {msg.timestamp?.toDate 
          ? msg.timestamp.toDate().toLocaleTimeString() 
          : new Date(msg.timestamp?.seconds * 1000).toLocaleTimeString()}
      </p>

      {/* Seen Indicator */}
      {msg.seenBy?.includes(chatPartnerId) && msg.senderId === currentUserId && (
        <span style={{ fontSize: '10px', color: 'green' }}>Seen ✅</span>
      )}

      {/* Edit & Delete buttons (visible on hover, only for sender) */}
      {msg.senderId === currentUserId && (
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex gap-1">
          <button
            onClick={() => handleEditClick(msg)}
            className="text-xs text-blue-600 hover:text-blue-800"
          >
            ✏️
          </button>
          {/* <button
            onClick={() => deleteMessage(index)}
            className="text-xs text-red-600 hover:text-red-800"
          >
            🗑️
          </button> */}
        </div>
      )}
    </div>
  ))
)}


          <div ref={messagesEndRef} />
        </div>

        {imageFile && (
          <div className="mb-2 p-2 bg-blue-50 rounded-lg flex items-center">
            <span className="text-sm text-blue-700 mr-2">
              Image ready to send ({imageFile.name}) {uploadProgress > 0 && `- Uploading ${Math.round(uploadProgress)}%`}
            </span>
            <button 
              onClick={() => {
                setImageFile(null);
                setUploadProgress(0);
              }} 
              className="text-red-500 text-sm ml-auto"
            >
              Remove
            </button>
          </div>
        )}

        <div className="message-input flex items-center gap-2">
          <input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-grow p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isSending}
          />
          
          <label
            htmlFor="image-upload"
            className={`cursor-pointer p-2 rounded-lg ${isSending ? 'bg-gray-300' : 'bg-blue-500 hover:bg-blue-600'} text-white`}
          >
            <GoFileSubmodule size={20} />
          </label>
          
          <input
            className="hidden"
            type="file"
            id="image-upload"
            accept="image/*"
            onChange={handleImageChange}
            disabled={isSending}
          />
          
          <button
            onClick={sendMessage}
            disabled={isSending || (newMessage.trim() === "" && !imageFile)}
            className={`p-2 px-4 rounded-lg text-white ${isSending || (newMessage.trim() === "" && !imageFile) 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-500 hover:bg-blue-600'}`}
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </div>

        {selectedImage && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
            onClick={closeImagePreview}
          >
            <button 
              onClick={closeImagePreview}
              className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 transition-colors"
            >
              <IoMdClose />
            </button>
            <div className="max-w-full max-h-full flex items-center justify-center">
              <img 
                src={selectedImage} 
                alt="Fullscreen preview" 
                className="max-w-full max-h-screen object-contain"
              />
            </div>
            <div className="absolute bottom-4 left-0 right-0 text-center text-white text-sm">
              Click anywhere or press ESC to close
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;