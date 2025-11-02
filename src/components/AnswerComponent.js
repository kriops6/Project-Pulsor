// src/components/AnswerComponent.js
import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebase-config.js';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  getDocs // Not strictly needed here anymore, but good to have if fetching nested replies explicitly
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

// Helper to format Firestore Timestamp for display (can be shared)
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate().toLocaleString();
  }
  if (typeof timestamp.toDate === 'function') {
    return timestamp.toDate().toLocaleString();
  }
  return new Date(timestamp).toLocaleString();
};

// Helper function to upload file to Firebase Storage (can be shared or moved to a utils file)
const uploadFile = async (file, path, setProgress, setIsUploading, setError) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null); // No file to upload
      return;
    }

    const storageRef = ref(storage, `${path}/${file.name}-${Date.now()}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setIsUploading(true);
    setError('');

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(progress);
      },
      (error) => {
        console.error("Upload failed:", error);
        setError(`Upload failed: ${error.message}`);
        setIsUploading(false);
        reject(error);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setIsUploading(false);
          resolve(downloadURL);
        }).catch(err => {
          setError(`Failed to get download URL: ${err.message}`);
          setIsUploading(false);
          reject(err);
        });
      }
    );
  });
};

function AnswerComponent({ answer, questionId, currentUser }) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [newReplyText, setNewReplyText] = useState('');
  const [replies, setReplies] = useState([]); // State to hold replies to this answer

  // State for image/video files for new reply
  const [newReplyImage, setNewReplyImage] = useState(null);
  const [newReplyVideo, setNewReplyVideo] = useState(null);
  const [replyUploadProgress, setReplyUploadProgress] = useState(0);
  const [isReplyUploading, setIsReplyUploading] = useState(false);
  const [replyUploadError, setReplyUploadError] = useState('');

  // Effect to fetch replies for *this specific answer*
  useEffect(() => {
    // Construct the path to the replies subcollection for THIS answer
    const repliesCollectionRef = collection(db, 'questions', questionId, 'answers', answer.id, 'replies');
    const q = query(repliesCollectionRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedReplies = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReplies(fetchedReplies);
    }, (error) => {
      console.error(`Error fetching replies for answer ${answer.id}:`, error);
    });

    return () => unsubscribe(); // Clean up listener when component unmounts or dependencies change
  }, [questionId, answer.id]); // Dependencies ensure listener updates if questionId or answer.id changes


  const handleReplySubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior

    if (!currentUser || !currentUser.id) { // Ensure user is logged in and has an ID
      setReplyUploadError('You must be logged in to reply.');
      return;
    }
    if (newReplyText.trim() === '' && !newReplyImage && !newReplyVideo) {
      setReplyUploadError('Please enter text or select an image/video for your reply.');
      return;
    }

    setIsReplyUploading(true);
    setReplyUploadError(''); // Clear previous error

    try {
      let imageUrl = null;
      let videoUrl = null;

      // Upload image if selected
      if (newReplyImage) {
        imageUrl = await uploadFile(newReplyImage, 'reply_images', setReplyUploadProgress, setIsReplyUploading, setReplyUploadError);
      }
      // Upload video if selected
      if (newReplyVideo) {
        videoUrl = await uploadFile(newReplyVideo, 'reply_videos', setReplyUploadProgress, setIsReplyUploading, setReplyUploadError);
      }

      // Add the reply document to the correct subcollection path
      // Path: questions/{questionId}/answers/{answerId}/replies/
      await addDoc(collection(db, 'questions', questionId, 'answers', answer.id, 'replies'), {
        text: newReplyText,
        repliedBy: currentUser.full_name,
        userId: currentUser.id, // Store Firebase User ID
        timestamp: serverTimestamp(), // Use server timestamp for consistency
        imageUrl: imageUrl,
        videoUrl: videoUrl,
        parentId: answer.id, // Explicitly link this reply to its parent answer
      });

      // Reset form states after successful submission
      setNewReplyText('');
      setNewReplyImage(null);
      setNewReplyVideo(null);
      setReplyUploadProgress(0);
      setIsReplyUploading(false);
      setShowReplyForm(false); // Hide the reply form
      // Safely clear file inputs visually by checking for their existence
      const replyImageInput = document.getElementById(`replyImageInput-${answer.id}`);
      if (replyImageInput) replyImageInput.value = '';
      const replyVideoInput = document.getElementById(`replyVideoInput-${answer.id}`);
      if (replyVideoInput) replyVideoInput.value = '';

    } catch (error) {
      console.error("Error adding reply: ", error);
      setReplyUploadError(`Failed to add reply: ${error.message}`);
      setIsReplyUploading(false);
    }
  };

  return (
    <div className="bg-gray-100 p-3 rounded-md border border-gray-200 mb-3">
      {/* Display Answer Content */}
      <p className="text-gray-700">{answer.text}</p>
      {answer.imageUrl && (
        <img src={answer.imageUrl} alt="Answer media" className="mt-2 mb-2 max-w-full h-auto rounded-md" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/300x200/cccccc/000000?text=Image+Error'; }} />
      )}
      {answer.videoUrl && (
        <video controls src={answer.videoUrl} className="mt-2 mb-2 max-w-full h-auto rounded-md">
          Your browser does not support the video tag.
        </video>
      )}
      <p className="text-xs text-gray-500 mt-1">
        Answered by: {answer.answeredBy} on {formatTimestamp(answer.timestamp)}
      </p>

      {/* Reply button for this answer */}
      <button
        onClick={() => {
          setShowReplyForm(!showReplyForm);
          // Clear reply form fields when toggling visibility
          setNewReplyText('');
          setNewReplyImage(null);
          setNewReplyVideo(null);
          setReplyUploadProgress(0);
          setIsReplyUploading(false);
          setReplyUploadError('');
          // Safely clear file inputs for this specific answer's reply form
          const replyImageInput = document.getElementById(`replyImageInput-${answer.id}`);
          if (replyImageInput) replyImageInput.value = '';
          const replyVideoInput = document.getElementById(`replyVideoInput-${answer.id}`);
          if (replyVideoInput) replyVideoInput.value = '';
        }}
        className="text-blue-500 hover:underline text-xs mt-2"
      >
        {showReplyForm ? 'Cancel Reply' : 'Reply'}
      </button>

      {/* Reply form for this answer */}
      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="mt-3 bg-white p-3 rounded-md border border-gray-300">
          <textarea
            className="w-full p-2 border border-gray-300 rounded-lg mb-2 text-sm focus:ring-blue-500 focus:border-blue-500"
            rows="1"
            placeholder="Write your reply..."
            value={newReplyText}
            onChange={(e) => setNewReplyText(e.target.value)}
          ></textarea>

          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <label htmlFor={`replyImageInput-${answer.id}`} className="flex-1 block text-xs font-medium text-gray-700">
              Image:
              <input
                id={`replyImageInput-${answer.id}`} // Unique ID for this answer's reply image input
                type="file"
                accept="image/*"
                onChange={(e) => setNewReplyImage(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-yellow-50 file:text-yellow-700 hover:file:bg-yellow-100"
              />
              {newReplyImage && <p className="text-xs text-gray-500 mt-1">Selected: {newReplyImage.name}</p>}
            </label>
            <label htmlFor={`replyVideoInput-${answer.id}`} className="flex-1 block text-xs font-medium text-gray-700">
              Video:
              <input
                id={`replyVideoInput-${answer.id}`} // Unique ID for this answer's reply video input
                type="file"
                accept="video/*"
                onChange={(e) => setNewReplyVideo(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-yellow-50 file:text-yellow-700 hover:file:bg-yellow-100"
              />
              {newReplyVideo && <p className="text-xs text-gray-500 mt-1">Selected: {newReplyVideo.name}</p>}
            </label>
          </div>

          {isReplyUploading && (
            <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
              <div
                className="bg-yellow-600 h-1.5 rounded-full"
                style={{ width: `${replyUploadProgress}%` }}
              ></div>
              <p className="text-xs text-gray-500 mt-1 text-right">{replyUploadProgress.toFixed(0)}%</p>
            </div>
          )}
          {replyUploadError && (
            <p className="text-red-500 text-xs mb-2">{replyUploadError}</p>
          )}

          <button
            type="submit"
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-1 px-2 rounded-lg shadow-sm text-xs transition duration-300 ease-in-out self-end disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isReplyUploading || !currentUser || !currentUser.id}
          >
            {isReplyUploading ? 'Uploading...' : 'Submit Reply'}
          </button>
        </form>
      )}

      {/* Display Replies to this Answer */}
      {replies.length > 0 && (
        <div className="mt-3 pl-4 border-l-2 border-gray-300">
          <p className="text-sm font-semibold text-gray-800 mb-2">Replies:</p>
          {replies.map(reply => (
            <div key={reply.id} className="bg-white p-2 rounded-md border border-gray-200 mb-2">
              <p className="text-gray-700 text-sm">{reply.text}</p>
              {reply.imageUrl && (
                <img src={reply.imageUrl} alt="Reply media" className="mt-1 mb-1 max-w-full h-auto rounded-md" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/200x150/cccccc/000000?text=Image+Error'; }} />
              )}
              {reply.videoUrl && (
                <video controls src={reply.videoUrl} className="mt-1 mb-1 max-w-full h-auto rounded-md">
                  Your browser does not support the video tag.
                </video>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Replied by: {reply.repliedBy} on {formatTimestamp(reply.timestamp)}
              </p>
              {/* If you wanted replies to replies, you would recursively render another component here
                  <NestedReplyComponent reply={reply} answerId={answer.id} questionId={questionId} currentUser={currentUser} />
              */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AnswerComponent;