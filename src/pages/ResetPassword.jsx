import React, { useState } from 'react';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Mail } from 'lucide-react'; // lucide-react icon

const ResetPassword = () => {
  const [formData, setFormData] = useState({ email: '' });
  const { email } = formData;

  const onChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const onSubmit = async () => {
    try {
      const auth = getAuth();
      await sendPasswordResetEmail(auth, email);
      toast.success('Password Reset Email Sent!');
    } catch (error) {
      toast.error('Error Occurred');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 w-full max-w-md space-y-6">
        <h1 className="text-center font-extrabold text-3xl text-blue-700">Reset Password</h1>

        <div className="flex items-center justify-center">
          <img
            className="w-2/3 rounded-lg"
            src="https://plus.unsplash.com/premium_photo-1664301939396-90cfdcfee181?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Reset Password"
          />
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-500 w-5 h-5" />
            <input
              onChange={onChange}
              id="email"
              type="email"
              value={email}
              className="w-full py-3 pl-10 pr-4 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your email"
            />
          </div>

          <button
            onClick={onSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md font-semibold transition duration-300"
          >
            Send Password Reset Email
          </button>

          <div className="flex justify-between items-center text-sm text-gray-600 mt-3">
            <Link to="/signin" className="text-blue-600 hover:underline font-medium">
              Go Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
