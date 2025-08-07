import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { EmojiPicker } from 'react-emoji-picker';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";  
import { v4 as uuidv4 } from 'uuid';
import { GoFileSubmodule } from "react-icons/go"; 
import './Chat.css';

const Chat = () => {
  const { sellerId, bidderId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatPartnerName, setChatPartnerName] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [imageFile, setImageFile] = useState(null); 

  const location = useLocation();
  const currentUserId = location.state?.currentUserId;

  const chatId = [sellerId, bidderId].sort().join("_");
  const chatPartnerId = currentUserId === sellerId ? bidderId : sellerId;

  useEffect(() => {
    const fetchChatPartnerName = async () => {
      console.log(currentUserId);
      
      try {
        const userDocRef = doc(db, "users", chatPartnerId);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setChatPartnerName(userDocSnap.data().name);
        } else {
          console.log("User not found!");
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
      } else {
        console.log("No chat found!");
      }
    });

    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    const chatBox = document.getElementById("chat-box");
    chatBox.scrollTop = chatBox.scrollHeight;
  }, [messages]);

  const sendMessage = async () => {
    if (newMessage.trim() === "" && !imageFile) return;

    const receiverId = currentUserId === sellerId ? bidderId : sellerId;
    try {
      let imageUrl = null;

      if (imageFile) {
       
        imageUrl = await storeImage(imageFile);
        setImageFile(null); 
      }

      const chatDocRef = doc(db, "chats", chatId);
      const updatedMessages = [
        ...messages,
        {
          text: newMessage,
          senderId: currentUserId,
          receiverId,
          timestamp: new Date(),
          imageUrl: imageUrl, 
        },
      ];

      await setDoc(chatDocRef, { messages: updatedMessages }, { merge: true });
      setNewMessage(""); 
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const storeImage = (image) => {
    return new Promise((resolve, reject) => {
      const storage = getStorage();
      const filename = `${currentUserId}-${image.name}-${uuidv4()}`;
      const storageRef = ref(storage, filename);
      const uploadTask = uploadBytesResumable(storageRef, image);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log('Upload is ' + progress + '% done');
        },
        (error) => {
          reject(error);
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            resolve(downloadURL);
          });
        }
      );
    });
  };

  const handleEmojiClick = (emoji) => {
    setNewMessage((prevMessage) => prevMessage + emoji.native);
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]); 
  };

  return (
    <div className="chat-page bg-gray-100 h-screen flex items-center justify-center">
      <div className="chat-container w-full max-w-2xl bg-white p-4 rounded-lg shadow-lg">
        <h4 className="text-2xl font-bold mb-4 text-center">
          Chat with {chatPartnerName || "Loading..."}
        </h4>

        <div className="chat-box overflow-y-auto h-96 mb-4 min-h-[300px] overflow-x-hidden" id="chat-box">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message mb-2 p-2 rounded-lg ${
                msg.senderId === currentUserId
                  ? "bg-blue-500 text-white ml-auto max-w-xs"
                  : "bg-gray-300 text-black mr-auto max-w-xs"
              }`}
            >
              <span className="message-text break-words">{msg.text}</span>
              {msg.imageUrl && (
                <div className="image-message mt-2">
                  <img src={msg.imageUrl} alt="sent" className="max-w-xs rounded-lg" />
                </div>
              )}
              <span className="message-info text-xs block text-gray-500 mt-1">
                {msg.senderId === currentUserId ? "You" : "Other"}:{" "}
                {new Date(msg.timestamp.seconds * 1000).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>

        <div className="message-input flex items-center">
          <input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-grow p-2 border rounded-l-lg"
          />
          <button
            onClick={sendMessage}
            className="p-2 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600"
          >
            Send
          </button>

          {/* File input for image upload */}
          <label htmlFor="file-upload" className="ml-2 cursor-pointer">
            <GoFileSubmodule size={24} />
          </label>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};

export default Chat;
