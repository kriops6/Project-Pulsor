// src/pages/DiscoveryFeed.js
import React, { useState } from 'react';
import PostCreatorBar from '../components/PostCreatorBar.js'; // This import is now active
import PostModal from '../components/PostModal.js';           // This import is now active

export default function DiscoveryFeed() {
  const [isModalOpen, setIsModalOpen] = useState(false); // This state is now active

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // This function would typically send data to a backend or update global state
  const handleSubmitPost = (imageFile, caption) => {
    console.log("Submitting Post:");
    console.log("Image File:", imageFile ? imageFile.name : "No image");
    console.log("Caption:", caption);
    // Here you would add logic to upload the image, save the caption, etc.
    // For now, it just logs to the console.
    handleCloseModal(); // Close modal after submission
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative"> {/* Use flex-col and h-full for layout */}
      {/* Main Content Area - Scrollable */}
      <div className="flex-grow p-6 overflow-y-auto pb-20"> {/* pb-20 adds space for the fixed bottom bar */}
        <h1 className="text-4xl font-bold text-gray-900 mb-6 font-spacegrotesk">Discovery Feed</h1>

        {/* Example Feed Items (replace with actual data later) */}
        <div className="space-y-6">
          {/* Feed Item 1 */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Quantum Computing Breakthrough</h2>
            <p className="text-gray-600 mb-4">
              Researchers at CERN have announced a significant leap in qubit stability, paving the way for more robust quantum processors. This could revolutionize data encryption and AI development.
            </p>
            <span className="text-sm text-gray-400">Posted by Dr. Alice Smith</span>
          </div>

          {/* Feed Item 2 */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Sustainable Energy Innovation</h2>
            <p className="text-gray-600 mb-4">
              New advancements in perovskite solar cells demonstrate unprecedented efficiency under low-light conditions, promising wider adoption of solar technology in urban environments.
            </p>
            <span className="text-sm text-gray-400">Posted by EcoTech Insights</span>
          </div>

          {/* Feed Item 3 */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Neuroscience of Learning</h2>
            <p className="text-gray-600 mb-4">
              A recent study published in 'Nature Neuroscience' identifies novel neural pathways involved in skill acquisition, offering new insights for educational strategies.
            </p>
            <span className="text-sm text-gray-400">Posted by Brain_Mapper</span>
          </div>

          {/* Add more placeholder feed items as needed */}
           <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-2 text-gray-800">AI in Drug Discovery</h2>
            <p className="text-gray-600 mb-4">
              The latest AI algorithms are dramatically accelerating the process of identifying potential drug compounds, significantly reducing the time and cost associated with pharmaceutical research.
            </p>
            <span className="text-sm text-gray-400">Posted by PharmaInnovate</span>
          </div>
        </div>
      </div>

      {/* Post Creator Bar (Fixed at the bottom) */}
      <PostCreatorBar onOpen={handleOpenModal} /> {/* This component is now active */}

      {/* Post Modal (Conditionally rendered) */}
      <PostModal isOpen={isModalOpen} onClose={handleCloseModal} onSubmit={handleSubmitPost} /> {/* This component is now active */}
    </div>
  );
}