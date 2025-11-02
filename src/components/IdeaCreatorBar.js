// src/components/IdeaCreatorBar.js
import React from 'react';

export default function IdeaCreatorBar({ onOpen }) {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-lg p-4 flex justify-center items-center z-20">
      <button
        onClick={onOpen}
        className="bg-purple-600 text-white font-semibold py-3 px-6 rounded-full shadow-lg hover:bg-purple-700 transition-colors duration-200 ease-in-out flex items-center space-x-2 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        <span>Spark a New Idea...</span>
      </button>
    </div>
  );
}