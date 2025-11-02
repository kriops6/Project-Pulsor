// src/components/PostModal.js
import React, { useState } from 'react';

export default function PostModal({ isOpen, onClose, onSubmit }) {
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreviewUrl('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(imageFile, caption);
    setCaption('');
    setImageFile(null);
    setImagePreviewUrl('');
  };

  return (
    // Overlay
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
      {/* Modal Content */}
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-lg mx-4 relative font-spacegrotesk">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Create New Post</h2>

        <form onSubmit={handleSubmit}>
          {/* Image Upload */}
          <div className="mb-6">
            <label htmlFor="imageUpload" className="block text-gray-700 text-sm font-semibold mb-2">
              Upload Image (Optional)
            </label>
            <input
              type="file"
              id="imageUpload"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
            {imagePreviewUrl && (
              <div className="mt-4 flex justify-center">
                <img src={imagePreviewUrl} alt="Image Preview" className="max-h-48 rounded-md shadow-sm border border-gray-200" />
              </div>
            )}
          </div>

          {/* Caption Textarea */}
          <div className="mb-6">
            <label htmlFor="caption" className="block text-gray-700 text-sm font-semibold mb-2">
              Caption
            </label>
            <textarea
              id="caption"
              rows="5"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What insights do you want to share?"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 text-gray-800"
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors duration-200"
            >
              Post
            </button>
          </div>
        </form>

        {/* Close button at top right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 focus:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}