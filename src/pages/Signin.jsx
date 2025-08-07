import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { toast } from 'react-toastify';

const Signin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { email, password } = formData;

  const onChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const onSubmit = async () => {
    setLoading(true);
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Signed In Successfully');
      navigate('/profile');
    } catch (error) {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 space-y-6">
        <h1 className="text-3xl font-extrabold text-center text-blue-700">Welcome Back</h1>

        <div className="flex items-center justify-center">
          <img
            className="w-2/3 rounded-lg"
            src="https://plus.unsplash.com/premium_photo-1664301939396-90cfdcfee181?q=80&w=2070&auto=format&fit=crop"
            alt="Sign In"
          />
        </div>

        <div className="space-y-4">
          {/* Email Input */}
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              id="email"
              type="email"
              value={email}
              onChange={onChange}
              className="w-full py-3 pl-10 pr-4 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter email"
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={onChange}
              className="w-full py-3 pl-10 pr-10 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter password"
              required
            />
            {showPassword ? (
              <EyeOff
                onClick={() => setShowPassword(false)}
                className="absolute right-3 top-3.5 text-gray-500 cursor-pointer"
                size={20}
              />
            ) : (
              <Eye
                onClick={() => setShowPassword(true)}
                className="absolute right-3 top-3.5 text-gray-500 cursor-pointer"
                size={20}
              />
            )}
          </div>

          {/* Links */}
          <div className="flex justify-between items-center text-sm text-gray-600">
            <p>
              Don’t have an account?{' '}
              <Link to="/signup" className="text-blue-600 hover:underline font-medium">
                Register Here
              </Link>
            </p>
            <Link to="/forgotpassword" className="text-blue-600 hover:underline font-medium">
              Reset Password?
            </Link>
          </div>

          {/* Sign In Button */}
          <button
            onClick={onSubmit}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md font-semibold flex items-center justify-center gap-2 transition duration-300"
          >
            <LogIn size={20} />
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signin;
