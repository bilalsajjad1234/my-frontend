import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { getAuth, createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { Mail, Lock, User, Loader2, LogIn } from 'lucide-react';

const Signup = () => {
  const nav = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const { name, email, password, confirmPassword } = formData;

  function onChange(e) {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
    if (e.target.id === "confirmPassword" || e.target.id === "password") {
      setPasswordError(false);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError(true);
      return;
    }

    const auth = getAuth();
    setLoading(true);
    try {
      const userCre = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(auth.currentUser, { displayName: name });

      const formCopy = { ...formData };
      delete formCopy.password;
      delete formCopy.confirmPassword;
      formCopy.timestamp = serverTimestamp();

      const user = userCre.user;
      await setDoc(doc(db, "users", user.uid), { ...formCopy, uid: user.uid });

      toast.success("User Created Successfully!");
      nav("/");
    } catch (error) {
      toast.error("Error Occurred: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function googleSubmit() {
    setLoading(true);
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        await setDoc(docRef, {
          name: user.displayName,
          email: user.email,
          timestamp: serverTimestamp(),
        });
      }

      toast.success("Google Sign-In Successful!");
      nav("/");
    } catch (error) {
      toast.error("Error Occurred: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 space-y-6">
        <h1 className="text-3xl font-extrabold text-center text-blue-700">Create an Account</h1>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" />
            <input
              onChange={onChange}
              id="name"
              value={name}
              type="text"
              placeholder="Full Name"
              required
              className="w-full pl-10 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" />
            <input
              onChange={onChange}
              id="email"
              value={email}
              type="email"
              placeholder="Email"
              required
              className="w-full pl-10 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" />
            <input
              onChange={onChange}
              id="password"
              value={password}
              type="password"
              placeholder="Password"
              required
              className={`w-full pl-10 py-3 rounded-md border ${passwordError ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 ${
                passwordError ? "focus:ring-red-500" : "focus:ring-blue-500"
              }`}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" />
            <input
              onChange={onChange}
              id="confirmPassword"
              value={confirmPassword}
              type="password"
              placeholder="Confirm Password"
              required
              className={`w-full pl-10 py-3 rounded-md border ${passwordError ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 ${
                passwordError ? "focus:ring-red-500" : "focus:ring-blue-500"
              }`}
            />
          </div>

          {passwordError && (
            <p className="text-sm text-red-500 -mt-2">Passwords do not match!</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md font-semibold flex items-center justify-center gap-2 transition duration-300"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <LogIn className="h-5 w-5" />}
            {loading ? "Signing Up..." : "Sign Up"}
          </button>

          <button
            type="button"
            onClick={googleSubmit}
            disabled={loading}
            className="w-full border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 py-3 rounded-md font-semibold transition duration-300"
          >
            {loading ? "Processing..." : "Sign in with Google"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/signin" className="text-blue-600 hover:underline font-medium">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
