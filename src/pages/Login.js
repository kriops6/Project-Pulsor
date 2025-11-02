// pages/Login.js
import React, { useState, useContext } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase-config.js';
import { AuthContext } from '../context/AuthContext';

export default function Login({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext); // Destructure 'login' from AuthContext

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user; // This is the Firebase User object

      console.log("--- DEBUG: Login.js ---");
      console.log("1. Raw Firebase User Object:", firebaseUser);
      console.log("   -> firebaseUser.uid:", firebaseUser.uid); // Should show the unique ID
      console.log("   -> firebaseUser.email:", firebaseUser.email);
      console.log("   -> firebaseUser.displayName:", firebaseUser.displayName);


      const token = await firebaseUser.getIdToken(); // Get Firebase ID Token

      // Construct the userData object that your AuthContext expects
      const userDataForContext = {
        id: firebaseUser.uid, // <--- THIS IS THE KEY MAPPING
        email: firebaseUser.email,
        full_name: firebaseUser.displayName || firebaseUser.email, // Use displayName or fallback to email
      };

      console.log("2. UserData being passed to AuthContext.login:", userDataForContext);
      console.log("   -> userDataForContext.id:", userDataForContext.id);

      // Call the login function from AuthContext with the correctly structured userData
      login(userDataForContext, token);

      // Navigate to the profile page after successful login
      onNavigate('Profile'); // Assumes 'Profile' is the page name for authenticated users

    } catch (err) {
      console.error('Login error:', err.code, err.message);
      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          setError('Invalid email or password.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email format.');
          break;
        case 'auth/too-many-requests':
          setError('Too many login attempts. Please try again later.');
          break;
        default:
          setError('Login failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-spacegrotesk">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Welcome Back!</h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-semibold mb-2">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-md"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-semibold mb-2">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-md"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700"
          >
            Login
          </button>
        </form>
        <div className="mt-6 text-center">
          <button onClick={() => onNavigate('signup')} className="text-purple-600 hover:underline text-sm">
            Don't have an account? Sign Up
          </button>
          <span className="mx-2 text-gray-400">|</span>
          <button onClick={() => onNavigate('forgot-password')} className="text-purple-600 hover:underline text-sm">
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
}