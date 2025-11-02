// src/components/CollaborationCard.js
import React from 'react';

// Added onViewProject prop
export default function CollaborationCard({ project, currentUserId, onUpdateProgress, onViewProject }) {
  const progressBarWidth = project.progress ? `${project.progress}%` : '0%';
  const progressBarColor = project.progress < 50 ? 'bg-orange-400' : project.progress < 100 ? 'bg-blue-500' : 'bg-green-500';

  const isLead = currentUserId === project.leadId;

  const handleProgressClick = () => {
    if (isLead) {
      const newProgress = prompt(`Enter new progress for "${project.title}" (0-100):`, project.progress);
      if (newProgress !== null) {
        onUpdateProgress(project.id, newProgress);
      }
    } else {
      alert(`Only the lead (${project.lead}) can update the progress for this project.`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200 font-spacegrotesk flex flex-col h-full">
      {/* Project Title */}
      <h2 className="text-2xl font-bold text-gray-900 mb-3">{project.title}</h2>

      {/* Project Description (now supports rich text) */}
      <div
        className="prose max-w-none text-gray-700 mb-4 flex-grow"
        dangerouslySetInnerHTML={{ __html: project.description }}
      ></div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {project.tags.map(tag => (
          <span key={tag} className="bg-teal-100 text-teal-800 text-xs font-semibold px-3 py-1 rounded-full">
            {tag}
          </span>
        ))}
      </div>

      {/* Collaborator & Progress Info */}
      <div className="flex justify-between items-center text-sm text-gray-500 mb-4 border-t pt-4">
        <div className="flex items-center space-x-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.755 15.094A5.972 5.972 0 004 18v3H1v-3a3 3 0 013.755-2.906z" />
          </svg>
          <span className="font-semibold text-gray-700">{project.numCollaborators} Collaborators</span>
        </div>
        <div className="text-right">
          <span className="font-semibold text-gray-700">
            {project.progress}% Complete
            {isLead && (
              <button
                onClick={handleProgressClick}
                className="ml-2 text-purple-600 hover:text-purple-800 text-xs font-bold focus:outline-none"
                title="Update Progress"
              >
                (Update)
              </button>
            )}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4 cursor-pointer" onClick={handleProgressClick} title={isLead ? "Click to update progress" : "Only the lead can update progress"}>
        <div className={`${progressBarColor} h-2.5 rounded-full`} style={{ width: progressBarWidth }}></div>
      </div>

      {/* Call to Action Button */}
      <div className="mt-auto flex justify-end">
        <button
          onClick={() => onViewProject(project.id, project.title)} // Call onViewProject
          className="px-5 py-2 bg-purple-600 text-white rounded-md font-semibold hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-colors duration-200"
        >
          View Project
        </button>
      </div>
    </div>
  );
}