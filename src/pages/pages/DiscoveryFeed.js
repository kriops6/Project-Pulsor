// src/pages/DiscoveryFeed.js
import React, { useState } from 'react';
import PostCreatorBar from '../components/PostCreatorBar.js'; // <= Check this import path
import PostModal from '../components/PostModal.js'; // <= Check this import path

export default function DiscoveryFeed() { // <= MUST have 'export default' here
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmitPost = (imageFile, caption) => {
    console.log("Submitting Post:");
    console.log("Image File:", imageFile ? imageFile.name : "No image");
    console.log("Caption:", caption);
    handleCloseModal();
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      <div className="flex-grow p-6 overflow-y-auto pb-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-6 font-spacegrotesk">Discovery Feed</h1>
        <div className="space-y-6">
          {/* ... example feed items ... */}
        </div>
      </div>
      <PostCreatorBar onOpen={handleOpenModal} />
      <PostModal isOpen={isModalOpen} onClose={handleCloseModal} onSubmit={handleSubmitPost} />
    </div>
  );
}