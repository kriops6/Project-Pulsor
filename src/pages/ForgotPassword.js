import React, { useState } from 'react';
import { auth } from '../firebase-config.js'; // Import the auth instance
import { sendPasswordResetEmail } from 'firebase/auth'; // Import Firebase auth function

export default function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false); // To track success for message styling

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); // Clear previous messages
    setIsSuccess(false);

    if (!email) {
      setMessage('Please enter your email address.');
      return;
    }

    try {
      // Use Firebase sendPasswordResetEmail
      await sendPasswordResetEmail(auth, email);

      setMessage('If an account with that email exists, a password reset link has been sent to it. Please check your inbox.');
      setIsSuccess(true);
      setEmail(''); // Clear the email field
      // Optionally, navigate back to login after a delay
      setTimeout(() => {
        onNavigate('Login');
      }, 5000); // Navigate after 5 seconds
    } catch (error) {
      console.error('Firebase Password Reset Error:', error.code, error.message);
      setIsSuccess(false);
      // Firebase generally doesn't reveal if an email exists for security reasons,
      // so the message is usually generic whether email exists or not.
      setMessage('Failed to send password reset email. Please ensure the email is correct.');
      // You might refine error messages based on 'error.code' if needed
      // e.g., 'auth/invalid-email': 'Please enter a valid email address.'
    }
  };

  return (
    <div className="flex justify-center items-center h-full">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Forgot Password</h2>

        {message && (
          <p className={`text-center mb-4 ${isSuccess ? 'text-green-500' : 'text-red-500'}`}>
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
            >
              Send Reset Link
            </button>
          </div>
        </form>

        {/* Back to Login button */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('Login')}
            className="text-blue-500 hover:text-blue-700 font-bold focus:outline-none focus:shadow-outline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
