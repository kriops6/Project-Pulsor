// src/components/StartCollaborationModal.js
import React, { useState } from 'react';
import ReactQuill from 'react-quill'; // For rich text description
import 'react-quill/dist/quill.snow.css'; // Quill's CSS
import Select from 'react-select'; // For multi-select tags
import { ALL_COLLABORATION_TAGS } from '../utils/collaborationTags.js'; // Our new tags

// Prepare tag options for react-select
const tagOptions = ALL_COLLABORATION_TAGS.map(tag => ({ value: tag, label: tag }));

export default function StartCollaborationModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState(''); // Rich text content from Quill
  const [selectedTags, setSelectedTags] = useState([]);
  const [numCollaborators, setNumCollaborators] = useState(1); // Default to 1

  // Quill editor modules (toolbar options)
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link'], // Keeping it simple for description
      [{ 'color': [] }, { 'background': [] }],
      ['clean']
    ],
  };

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'link', 'color', 'background'
  ];

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill in the project title and description.');
      return;
    }
    onSubmit({
      title,
      description, // HTML string from Quill
      tags: selectedTags.map(tag => tag.value),
      numCollaborators: parseInt(numCollaborators, 10), // Ensure it's a number
    });
    // Reset fields
    setTitle('');
    setDescription('');
    setSelectedTags([]);
    setNumCollaborators(1);
    onClose();
  };

  const handleClose = () => {
    // Reset fields on close without submitting
    setTitle('');
    setDescription('');
    setSelectedTags([]);
    setNumCollaborators(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl mx-4 relative font-spacegrotesk max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Start a New Collaboration</h2>

        <form onSubmit={handleSubmit}>
          {/* Title Input */}
          <div className="mb-4">
            <label htmlFor="projectTitle" className="block text-gray-700 text-sm font-semibold mb-2">
              Project Title
            </label>
            <input
              type="text"
              id="projectTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Decentralized Identity System"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
              required
            />
          </div>

          {/* Tags Multi-select */}
          <div className="mb-4">
            <label htmlFor="projectTags" className="block text-gray-700 text-sm font-semibold mb-2">
              Key Skills / Tags
            </label>
            <Select
              id="projectTags"
              isMulti
              options={tagOptions}
              value={selectedTags}
              onChange={setSelectedTags}
              className="basic-multi-select"
              classNamePrefix="select"
              placeholder="Select relevant skills or project categories..."
              styles={{
                control: (provided) => ({
                  ...provided,
                  borderColor: '#D1D5DB',
                  '&:hover': { borderColor: '#A78BFA' },
                  boxShadow: 'none',
                  minHeight: '48px',
                }),
                multiValue: (provided) => ({
                  ...provided,
                  backgroundColor: '#EDE9FE',
                  borderRadius: '9999px',
                  padding: '2px 8px',
                }),
                multiValueLabel: (provided) => ({
                  ...provided,
                  color: '#6D28D9',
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

          {/* Description (Rich Text Editor) */}
          <div className="mb-4">
            <label htmlFor="projectDescription" className="block text-gray-700 text-sm font-semibold mb-2">
              Project Description
            </label>
            <ReactQuill
              theme="snow"
              value={description}
              onChange={setDescription}
              modules={modules}
              formats={formats}
              placeholder="Describe your collaboration project, goals, and what you're looking for..."
              className="bg-white rounded-md border border-gray-300"
            />
          </div>

          {/* Number of Collaborators Input */}
          <div className="mb-6">
            <label htmlFor="numCollaborators" className="block text-gray-700 text-sm font-semibold mb-2">
              Target Number of Collaborators
            </label>
            <input
              type="number"
              id="numCollaborators"
              value={numCollaborators}
              onChange={(e) => setNumCollaborators(e.target.value)}
              min="1"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
              required
            />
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
              className="px-6 py-2 bg-green-600 text-white rounded-md font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-colors duration-200"
            >
              Create Project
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