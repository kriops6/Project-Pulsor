// src/components/IdeaCard.js
import React, { useState } from 'react';

// Added onCollaborate prop
export default function IdeaCard({ idea, onAddFeedback, onCollaborate }) {
  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [showAllFeedback, setShowAllFeedback] = useState(false);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (newFeedbackText.trim()) {
      onAddFeedback(idea.id, newFeedbackText);
      setNewFeedbackText('');
    }
  };

  const displayedFeedback = showAllFeedback ? idea.feedback : idea.feedback.slice(0, 2);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 font-spacegrotesk">
      {/* Idea Content */}
      <h2 className="text-2xl font-bold mb-2 text-gray-800">{idea.title}</h2>

      {/* Display Image if Available */}
      {idea.imageUrl && (
        <div className="mb-4 rounded-lg overflow-hidden border border-gray-100">
          <img src={idea.imageUrl} alt={`Image for ${idea.title}`} className="w-full h-auto object-cover max-h-96" />
        </div>
      )}

      <p className="text-gray-700 mb-4">{idea.description}</p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {idea.tags.map(tag => (
          <span key={tag} className="bg-purple-100 text-purple-800 text-xs font-semibold px-3 py-1 rounded-full">
            {tag}
          </span>
        ))}
      </div>

      {/* Author & Date */}
      <div className="flex justify-between items-center text-sm text-gray-500 mb-4 border-t pt-4">
        <span>Posted by <span className="font-semibold text-gray-700">{idea.author}</span> on {new Date(idea.datePosted).toLocaleDateString()}</span>
        {/* Collaborate Button */}
        <button
          onClick={() => onCollaborate(idea.id, idea.authorId, idea.author)}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors duration-200 text-sm font-semibold flex items-center space-x-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>Collaborate</span>
        </button>
      </div>

      {/* Feedback Section */}
      <div className="mt-4">
        <h3 className="text-lg font-bold text-gray-800 mb-3">Feedback ({idea.feedback.length})</h3>

        {/* Display Existing Feedback */}
        {idea.feedback.length > 0 ? (
          <div className="space-y-3">
            {displayedFeedback.map((feedbackItem) => (
              <div key={feedbackItem.id} className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <p className="text-gray-800 text-sm mb-1">{feedbackItem.text}</p>
                <span className="text-xs text-gray-500">
                  By <span className="font-semibold">{feedbackItem.author}</span> on {new Date(feedbackItem.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
            {idea.feedback.length > 2 && (
              <button
                onClick={() => setShowAllFeedback(!showAllFeedback)}
                className="text-purple-600 hover:underline text-sm mt-2 focus:outline-none"
              >
                {showAllFeedback ? 'Show Less' : `Show All ${idea.feedback.length} Feedback`}
              </button>
            )}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No feedback yet. Be the first!</p>
        )}

        {/* Add New Feedback Form */}
        <form onSubmit={handleFeedbackSubmit} className="mt-4 pt-4 border-t border-gray-200">
          <textarea
            rows="3"
            value={newFeedbackText}
            onChange={(e) => setNewFeedbackText(e.target.value)}
            placeholder="Write your feedback here..."
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 text-gray-800"
            required
          ></textarea>
          <button
            type="submit"
            className="mt-2 px-4 py-2 bg-purple-600 text-white rounded-md font-semibold hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-colors duration-200 text-sm"
          >
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
}