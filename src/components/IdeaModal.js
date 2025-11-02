// src/components/IdeaModal.js
import React, { useState, useEffect } from 'react'; // Added useEffect for object URL cleanup
import Select from 'react-select';
import { ALL_IDEA_TAGS } from '../utils/ideaTags.js';

const tagOptions = ALL_IDEA_TAGS.map(tag => ({ value: tag, label: tag }));

export default function IdeaModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [imageFile, setImageFile] = useState(null); // New state for image file
  const [imagePreviewUrl, setImagePreviewUrl] = useState(''); // New state for image preview

  // Effect to create and revoke object URL for image preview
  useEffect(() => {
    if (imageFile) {
      const objectUrl = URL.createObjectURL(imageFile);
      setImagePreviewUrl(objectUrl);
      // Clean up the object URL when component unmounts or imageFile changes
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setImagePreviewUrl('');
    }
  }, [imageFile]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill in both title and description.');
      return;
    }
    onSubmit({
      title,
      description,
      tags: selectedTags.map(tag => tag.value),
      imageFile: imageFile, // Pass the image file
    });
    // Reset all fields after submission
    setTitle('');
    setDescription('');
    setSelectedTags([]);
    setImageFile(null);
    setImagePreviewUrl('');
    onClose();
  };

  const handleClose = () => {
    // Reset all fields on close without submitting
    setTitle('');
    setDescription('');
    setSelectedTags([]);
    setImageFile(null);
    setImagePreviewUrl('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-lg mx-4 relative font-spacegrotesk">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Spark a New Idea</h2>

        <form onSubmit={handleSubmit}>
          {/* Title Input */}
          <div className="mb-4">
            <label htmlFor="ideaTitle" className="block text-gray-700 text-sm font-semibold mb-2">
              Idea Title
            </label>
            <input
              type="text"
              id="ideaTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Self-healing concrete"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
              required
            />
          </div>

          {/* Description Textarea */}
          <div className="mb-4">
            <label htmlFor="ideaDescription" className="block text-gray-700 text-sm font-semibold mb-2">
              Description
            </label>
            <textarea
              id="ideaDescription"
              rows="6"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your idea in detail..."
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
              required
            ></textarea>
          </div>

          {/* Tags Multi-select */}
          <div className="mb-4">
            <label htmlFor="ideaTags" className="block text-gray-700 text-sm font-semibold mb-2">
              Tags/Classifications
            </label>
            <Select
              id="ideaTags"
              isMulti
              options={tagOptions}
              value={selectedTags}
              onChange={setSelectedTags}
              className="basic-multi-select"
              classNamePrefix="select"
              placeholder="Select relevant tags..."
              styles={{
                control: (provided) => ({
                  ...provided,
                  borderColor: '#D1D5DB', // gray-300
                  '&:hover': { borderColor: '#A78BFA' }, // purple-400
                  boxShadow: 'none',
                  minHeight: '48px', // p-3 equivalent
                }),
                multiValue: (provided) => ({
                  ...provided,
                  backgroundColor: '#EDE9FE', // purple-100
                  borderRadius: '9999px', // rounded-full
                  padding: '2px 8px',
                }),
                multiValueLabel: (provided) => ({
                  ...provided,
                  color: '#6D28D9', // purple-800
                  fontWeight: 'semibold',
                }),
                multiValueRemove: (provided) => ({
                  ...provided,
                  color: '#6D28D9',
                  '&:hover': {
                    backgroundColor: '#A78BFA',
                    color: 'white',
                  },
                }),
                option: (provided, state) => ({
                  ...provided,
                  backgroundColor: state.isSelected ? '#DDD6FE' : state.isFocused ? '#F5F3FF' : null,
                  color: '#4C1D95',
                }),
              }}
            />
          </div>

          {/* Image Upload Input */}
          <div className="mb-6">
            <label htmlFor="ideaImage" className="block text-gray-700 text-sm font-semibold mb-2">
              Upload Image (Optional)
            </label>
            <input
              type="file"
              id="ideaImage"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="w-full p-2 border border-gray-300 rounded-md text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
            />
            {imagePreviewUrl && (
              <div className="mt-4 border border-gray-200 rounded-md overflow-hidden">
                <img src={imagePreviewUrl} alt="Image Preview" className="max-w-full h-auto object-cover" />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 text-white rounded-md font-semibold hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-colors duration-200"
            >
              Submit Idea
            </button>
          </div>
        </form>

        {/* Close button at top right */}
        <button
          onClick={handleClose}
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