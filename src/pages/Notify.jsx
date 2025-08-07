import axios from 'axios';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

const Notify= () => {
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    fcmToken: ''
  });

  const {title,body,fcmToken} = formData
  const [loading,setLoading] = useState(false)

  const onChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    console.log('Sending data:', formData);
    setLoading(true)
    try {
        var data = {
            title: title,
            body : body,
            deviceToken : fcmToken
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
        
    }finally{
        setLoading(false)
    }

    // Axios POST example (uncomment and edit URL to use)
    // try {
    //   const res = await axios.post('http://localhost:3001/api/firebase/send-notification', formData);
    //   console.log('Success:', res.data);
    // } catch (error) {
    //   console.error('Error sending notification:', error);
    // }
  };

  return (
    <div style={{ maxWidth: '400px', margin: 'auto', padding: '1rem' }}>
      <h2>Send Notification</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={onChange}
            required
          />
        </div>
        <div>
          <label>Body:</label>
          <input
            type="text"
            name="body"
            value={formData.body}
            onChange={onChange}
            required
          />
        </div>
        <div>
          <label>FCM Token:</label>
          <textarea
            name="fcmToken"
            value={formData.fcmToken}
            onChange={onChange}
            rows={4}
            required
          />
        </div>
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default Notify;
