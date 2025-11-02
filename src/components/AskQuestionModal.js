// src/components/AskQuestionModal.js
import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Select from 'react-select'; // Import react-select
import { ALL_CHALKBOARD_TAGS } from '../utils/chalkboardTags.js'; // Import Chalkboard tags

// Prepare tag options for react-select
const tagOptions = ALL_CHALKBOARD_TAGS.map(tag => ({ value: tag, label: tag }));


export default function AskQuestionModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState([]); // New state for selected tags
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');

  // Effect to create and revoke object URL for image/video preview
  useEffect(() => {
    if (imageFile) {
      const objectUrl = URL.createObjectURL(imageFile);
      setImagePreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setImagePreviewUrl('');
    }
  }, [imageFile]);

  useEffect(() => {
    if (videoFile) {
      const objectUrl = URL.createObjectURL(videoFile);
      setVideoPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setVideoPreviewUrl('');
    }
  }, [videoFile]);

  // Quill editor modules (toolbar options)
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link', 'image', 'video'],
      [{ 'color': [] }, { 'background': [] }],
      ['clean']
    ],
  };

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'link', 'image', 'video', 'color', 'background'
  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
    } else {
      setImageFile(null);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
    } else {
      setVideoFile(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Please fill in the question title and content.');
      return;
    }
    onSubmit({
      title,
      content, // HTML string from Quill
      tags: selectedTags.map(tag => tag.value), // Pass only the tag values
      imageFile,
      videoFile,
    });
    // Reset fields
    setTitle('');
    setContent('');
    setSelectedTags([]); // Reset tags
    setImageFile(null);
    setVideoFile(null);
    onClose();
  };

  const handleClose = () => {
    // Reset fields on close without submitting
    setTitle('');
    setContent('');
    setSelectedTags([]); // Reset tags
    setImageFile(null);
    setVideoFile(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl mx-4 relative font-spacegrotesk max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Ask a New Question</h2>

        <form onSubmit={handleSubmit}>
          {/* Title Input */}
          <div className="mb-4">
            <label htmlFor="questionTitle" className="block text-gray-700 text-sm font-semibold mb-2">
              Question Title
            </label>
            <input
              type="text"
              id="questionTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Explain quantum entanglement simply"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
              required
            />
          </div>

          {/* Tags Multi-select */}
          <div className="mb-4">
            <label htmlFor="questionTags" className="block text-gray-700 text-sm font-semibold mb-2">
              Tags/Classifications
            </label>
            <Select
              id="questionTags"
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

          {/* Question Content (Rich Text Editor) */}
          <div className="mb-4">
            <label htmlFor="questionContent" className="block text-gray-700 text-sm font-semibold mb-2">
              Details
            </label>
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              formats={formats}
              placeholder="Provide more details, context, or background for your question..."
              className="bg-white rounded-md border border-gray-300"
            />
          </div>

          {/* Media Uploads */}
          <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="questionImage" className="block text-gray-700 text-sm font-semibold mb-2">
                Attach Image (Optional)
              </label>
              <input
                type="file"
                id="questionImage"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {imagePreviewUrl && (
                <img src={imagePreviewUrl} alt="Image Preview" className="mt-2 max-w-full h-auto object-cover rounded-md max-h-48" />
              )}
            </div>
            <div>
              <label htmlFor="questionVideo" className="block text-gray-700 text-sm font-semibold mb-2">
                Attach Video (Optional)
              </label>
              <input
                type="file"
                id="questionVideo"
                accept="video/*"
                onChange={handleVideoChange}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {videoPreviewUrl && (
                <video src={videoPreviewUrl} controls className="mt-2 max-w-full h-auto object-cover rounded-md max-h-48" />
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-6">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 text-white rounded-md font-semibold hover:bg-purple-700 focus:outline-none focus:ring-2 focus из:ring-purple-500 focus:ring-opacity-50 transition-colors duration-200"
            >
              Ask Question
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