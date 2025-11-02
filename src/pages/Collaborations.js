// src/pages/Collaborations.js
import React, { useState } from 'react';
import CollaborationCard from '../components/CollaborationCard.js';
import StartCollaborationModal from '../components/StartCollaborationModal.js'; // Import the new modal

export default function Collaborations() {
  const currentUserId = 'user-alice'; // Simulating a current user ID
  const currentUserName = 'Alice Smith'; // Simulating current user's name

  const [isStartCollabModalOpen, setIsStartCollabModalOpen] = useState(false); // New state for modal
  const [collaborationProjects, setCollaborationProjects] = useState([
    {
      id: 'collab-1',
      title: 'AI-Driven Predictive Maintenance for Smart Cities',
      description: '<p>Developing a machine learning model to predict failures in urban infrastructure (e.g., water pipes, traffic lights) before they occur, using sensor data and historical maintenance records.</p>',
      tags: ['AI/ML', 'Smart Cities', 'Data Science', 'Engineering'],
      numCollaborators: 4,
      progress: 65, // in percentage
      startDate: '2025-04-15',
      lead: 'Dr. Emily Chen',
      leadId: 'user-emily',
    },
    {
      id: 'collab-2',
      title: 'Open-Source VR Education Platform',
      description: '<p>Creating an accessible virtual reality platform for remote learning, focusing on interactive science experiments and historical simulations.</p>',
      tags: ['Virtual Reality', 'Education', 'Software Development', 'UI/UX'],
      numCollaborators: 7,
      progress: 30,
      startDate: '2025-05-01',
      lead: 'Prof. David Lee',
      leadId: 'user-david',
    },
    {
      id: 'collab-3',
      title: 'Sustainable Textile Innovation (Bio-Fabrics)',
      description: '<p>Researching and developing new biodegradable textile materials from organic waste to reduce environmental impact in the fashion industry.</p>',
      tags: ['Sustainability', 'Biotechnology', 'Materials Science', 'Fashion'],
      numCollaborators: 3,
      progress: 90,
      startDate: '2025-03-01',
      lead: 'Ms. Anya Sharma',
      leadId: 'user-alice', // Set to currentUserId for testing!
    },
    {
      id: 'collab-4',
      title: 'Community-Driven Urban Greening Initiative',
      description: '<p>A local project to transform neglected urban spaces into community gardens and green areas, using citizen science data for optimal plant selection and care.</p>',
      tags: ['Community', 'Environmental Science', 'Urban Planning', 'Local Projects'],
      numCollaborators: 12,
      progress: 15,
      startDate: '2025-05-10',
      lead: 'Mr. Carlos Ruiz',
      leadId: 'user-carlos',
    },
  ]);

  // Functions for Start Collaboration Modal
  const handleOpenStartCollabModal = () => {
    setIsStartCollabModalOpen(true);
  };

  const handleCloseStartCollabModal = () => {
    setIsStartCollabModalOpen(false);
  };

  const handleSubmitNewCollaboration = (newProjectData) => {
    const newProject = {
      id: `collab-${Date.now()}`,
      title: newProjectData.title,
      description: newProjectData.description, // HTML string
      tags: newProjectData.tags,
      numCollaborators: newProjectData.numCollaborators,
      progress: 0, // New projects start at 0%
      startDate: new Date().toISOString().split('T')[0], // Current date
      lead: currentUserName, // Lead is the current user
      leadId: currentUserId, // Lead ID is current user's ID
    };
    setCollaborationProjects([newProject, ...collaborationProjects]); // Add to top
    handleCloseStartCollabModal();
  };

  // Function to update a project's progress
  const handleUpdateProgress = (projectId, newProgress) => {
    const progressValue = parseInt(newProgress);
    if (isNaN(progressValue) || progressValue < 0 || progressValue > 100) {
      alert('Please enter a valid number between 0 and 100 for progress.');
      return;
    }

    setCollaborationProjects(prevProjects =>
      prevProjects.map(project =>
        project.id === projectId
          ? { ...project, progress: progressValue }
          : project
      )
    );
  };

  // NEW: Handle "View Project" button click
  const handleViewProject = (projectId, projectTitle) => {
    alert(`Navigating to details for project: "${projectTitle}" (ID: ${projectId})\n\nThis would be a dedicated project page.`);
    console.log(`View Project clicked for: ${projectTitle} (ID: ${projectId})`);
    // In a real app, you'd use React Router here:
    // navigate(`/collaborations/${projectId}`);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      <div className="flex-grow p-6 overflow-y-auto pb-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-6 font-spacegrotesk">Collaborations</h1>

        {/* Call to Action for new collaboration */}
        <div className="mb-8 flex justify-center">
          <button
            onClick={handleOpenStartCollabModal} // Open the new modal
            className="bg-green-600 text-white font-semibold py-3 px-6 rounded-full shadow-lg hover:bg-green-700 transition-colors duration-200 ease-in-out flex items-center space-x-2 text-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>Start a New Collaboration</span>
          </button>
        </div>

        {/* Collaboration Projects Grid/List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collaborationProjects.map((project) => (
            <CollaborationCard
              key={project.id}
              project={project}
              currentUserId={currentUserId}
              onUpdateProgress={handleUpdateProgress}
              onViewProject={handleViewProject} // Pass the new handler
            />
          ))}
        </div>
      </div>
      {/* Start Collaboration Modal (Conditionally rendered) */}
      <StartCollaborationModal
        isOpen={isStartCollabModalOpen}
        onClose={handleCloseStartCollabModal}
        onSubmit={handleSubmitNewCollaboration}
      />
    </div>
  );
}