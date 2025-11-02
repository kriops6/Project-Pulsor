// src/pages/IdeaSpace.js
import React, { useState } from 'react';
import IdeaCreatorBar from '../components/IdeaCreatorBar.js';
import IdeaModal from '../components/IdeaModal.js';
import IdeaCard from '../components/IdeaCard.js';

export default function IdeaSpace() {
  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false);
  const [ideas, setIdeas] = useState([
    // Initial dummy data for ideas - NOW WITH IMAGE URLS AND AUTHOR IDs
    {
      id: 'idea-1',
      title: 'Decentralized Energy Grid on Blockchain',
      description: 'A system where homes with solar panels can directly sell surplus energy to neighbors using smart contracts, optimizing local energy distribution and reducing reliance on central grids.',
      tags: ['Technology', 'Renewable Energy', 'Software Development'],
      datePosted: '2025-05-22T10:00:00Z',
      author: 'A. Innovator',
      authorId: 'user-innovator-1', // Added for future DM
      imageUrl: 'https://via.placeholder.com/600x400/9333ea/FFFFFF?text=Decentralized+Energy+Idea', // Example image
      feedback: [
        { id: 'f-1-1', author: 'Dr. Expert', text: 'Fascinating! How do you handle fluctuating energy prices in real-time?', timestamp: '2025-05-22T11:05:00Z' },
        { id: 'f-1-2', author: 'Tech Enthusiast', text: 'This sounds promising for urban areas. What about rural implementation?', timestamp: '2025-05-22T12:00:00Z' },
      ],
    },
    {
      id: 'idea-2',
      title: 'AI-Powered Personalized Learning Paths',
      description: 'An adaptive education platform that uses AI to analyze student learning styles and progress, generating customized curriculum and resource recommendations for optimal knowledge retention.',
      tags: ['Artificial Intelligence', 'Education', 'Technology'],
      datePosted: '2025-05-20T14:30:00Z',
      author: 'B. Educator',
      authorId: 'user-educator-2', // Added for future DM
      imageUrl: 'https://via.placeholder.com/600x400/6d28d9/FFFFFF?text=AI+Learning+Idea', // Example image
      feedback: [
        { id: 'f-2-1', author: 'Parent_123', text: 'My child struggles with math. Could this help identify specific gaps?', timestamp: '2025-05-20T15:00:00Z' },
      ],
    },
    {
      id: 'idea-3',
      title: 'Bio-Luminescent Street Lighting',
      description: 'Developing genetically engineered plants or bacteria that naturally emit light, creating sustainable, energy-efficient street lighting that reduces light pollution and carbon footprint.',
      tags: ['Biotechnology', 'Environmental Science', 'Renewable Energy'],
      datePosted: '2025-05-18T09:00:00Z',
      author: 'C. GreenTech',
      authorId: 'user-greentech-3', // Added for future DM
      imageUrl: null, // Example without image
      feedback: [
        { id: 'f-3-1', author: 'City Planner', text: 'The aesthetic benefits would be incredible!', timestamp: '2025-05-18T10:00:00Z' },
      ],
    },
  ]);

  const handleOpenIdeaModal = () => {
    setIsIdeaModalOpen(true);
  };

  const handleCloseIdeaModal = () => {
    setIsIdeaModalOpen(false);
  };

  // Modified handleSubmitIdea to handle imageFile
  const handleSubmitIdea = ({ title, description, tags, imageFile }) => {
    // Convert imageFile to a Data URL for display if it exists
    const imageUrl = imageFile ? URL.createObjectURL(imageFile) : null;

    const newIdea = {
      id: `idea-${Date.now()}`,
      title,
      description,
      tags,
      imageUrl, // Store the Data URL for display
      datePosted: new Date().toISOString(),
      author: 'You (Current User)', // Placeholder for current user
      authorId: 'current-user-id', // Placeholder for current user's ID
      feedback: [],
    };
    setIdeas([newIdea, ...ideas]);
    handleCloseIdeaModal();
    // IMPORTANT: If you were actually uploading files to a server,
    // you would send `imageFile` here, not `imageUrl`.
    // URL.revokeObjectURL(imageUrl) should be called when the idea is removed
    // or if the URL is no longer needed to prevent memory leaks for generated URLs.
  };

  const handleAddFeedback = (ideaId, feedbackText) => {
    setIdeas(prevIdeas =>
      prevIdeas.map(idea =>
        idea.id === ideaId
          ? {
              ...idea,
              feedback: [
                ...idea.feedback,
                {
                  id: `f-${ideaId}-${Date.now()}`,
                  author: 'Current User',
                  text: feedbackText,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : idea
      )
    );
  };

  const handleCollaborateClick = (ideaId, authorId, authorName) => {
    console.log(`Collaborate button clicked for Idea ID: ${ideaId}`);
    console.log(`Intending to DM ${authorName} (ID: ${authorId})`);
    // In a real application, you would navigate to the DM page/modal here.
    // Example: history.push(`/dms/${authorId}`); or open a DM modal
    alert(`Collaborate with ${authorName}! (DM feature coming soon...)`);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      <div className="flex-grow p-6 overflow-y-auto pb-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-6 font-spacegrotesk">Idea Space</h1>

        {/* Placeholder for Filter & Tag Display (will be built later) */}
        <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200 text-blue-800">
          <p className="font-semibold">Filters and Tag selection will go here!</p>
        </div>

        <div className="space-y-6">
          {ideas.map((idea) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              onAddFeedback={handleAddFeedback}
              onCollaborate={handleCollaborateClick} // Pass the new handler
            />
          ))}
        </div>
      </div>

      <IdeaCreatorBar onOpen={handleOpenIdeaModal} />
      <IdeaModal isOpen={isIdeaModalOpen} onClose={handleCloseIdeaModal} onSubmit={handleSubmitIdea} />
    </div>
  );
}