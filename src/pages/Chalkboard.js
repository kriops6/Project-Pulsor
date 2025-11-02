// src/Chalkboard.js
import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebase-config.js';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  getDocs,
  serverTimestamp,
  doc, // Keep doc and updateDoc in case you need them later, though not directly used for this feature right now
  updateDoc
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
// Import the new AnswerComponent
import AnswerComponent from '../components/AnswerComponent.js';

// Helper to format Firestore Timestamp for display (moved here for reusability)
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  // Check if it's a Firestore Timestamp object
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate().toLocaleString();
  }
  // Fallback for objects that might have a .toDate() method but aren't strictly Timestamp instances
  if (typeof timestamp.toDate === 'function') {
    return timestamp.toDate().toLocaleString();
  }
  // Last resort for anything else that might resemble a date
  return new Date(timestamp).toLocaleString();
};

// Helper function to upload file to Firebase Storage (moved here for reusability)
const uploadFile = (file, path, setProgress, setIsUploading, setError) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null); // No file to upload, resolve with null URL
      return;
    }

    const storageRef = ref(storage, `${path}/${file.name}-${Date.now()}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setIsUploading(true);
    setError(''); // Clear previous errors

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(progress);
      },
      (error) => {
        console.error("Upload failed:", error);
        setError(`Upload failed: ${error.message}`);
        setIsUploading(false);
        reject(error); // Reject the promise on error
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setIsUploading(false);
          resolve(downloadURL); // Resolve with the download URL
        }).catch(err => {
          setError(`Failed to get download URL: ${err.message}`);
          setIsUploading(false);
          reject(err); // Reject if getting URL fails
        });
      }
    );
  });
};


export default function Chalkboard({ currentUser }) {
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);

  // States for the top-level answer form in Chalkboard.js
  const [newAnswerText, setNewAnswerText] = useState('');
  const [newAnswerImage, setNewAnswerImage] = useState(null);
  const [newAnswerVideo, setNewAnswerVideo] = useState(null);
  const [answerUploadProgress, setAnswerUploadProgress] = useState(0);
  const [isAnswerUploading, setIsAnswerUploading] = useState(false);
  const [answerUploadError, setAnswerUploadError] = useState('');

  // States for new question media uploads
  const [newQuestionImage, setNewQuestionImage] = useState(null);
  const [newQuestionVideo, setNewQuestionVideo] = useState(null);
  const [questionUploadProgress, setQuestionUploadProgress] = useState(0);
  const [isQuestionUploading, setIsQuestionUploading] = useState(false);
  const [questionUploadError, setQuestionUploadError] = useState('');

  // Debugging: Log currentUser when Chalkboard mounts or currentUser changes
  useEffect(() => {
    console.log('Chalkboard: currentUser prop received:', currentUser);
    if (currentUser) {
      console.log('Chalkboard: currentUser.id:', currentUser.id); // Should be the user's UID
      console.log('Chalkboard: currentUser.full_name:', currentUser.full_name);
    }
  }, [currentUser]);

  // Effect to fetch questions and listen for real-time updates from Firestore
  useEffect(() => {
    const q = query(collection(db, 'questions'), orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const questionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        answers: [] // Initialize answers array, will be populated on expand
      }));
      setQuestions(questionsData);
    }, (error) => {
      console.error("Error fetching questions:", error);
    });

    return () => unsubscribe();
  }, []);

  // Function to toggle question expansion and fetch answers
  const toggleExpand = async (questionId) => {
    if (expandedQuestionId === questionId) {
      // If already expanded, collapse it
      setExpandedQuestionId(null);
      // Clear top-level answer form inputs
      setNewAnswerText('');
      setNewAnswerImage(null);
      setNewAnswerVideo(null);
      setAnswerUploadProgress(0);
      setIsAnswerUploading(false);
      setAnswerUploadError('');
      // Safely clear file inputs, checking if elements exist
      const answerImageInput = document.getElementById('answerImageInput');
      if (answerImageInput) answerImageInput.value = '';
      const answerVideoInput = document.getElementById('answerVideoInput');
      if (answerVideoInput) answerVideoInput.value = '';

    } else {
      // Expand the new question
      setExpandedQuestionId(questionId);
      // Clear top-level answer form inputs for the new question
      setNewAnswerText('');
      setNewAnswerImage(null);
      setNewAnswerVideo(null);
      setAnswerUploadProgress(0);
      setIsAnswerUploading(false);
      setAnswerUploadError('');
      // Safely clear file inputs, checking if elements exist
      const answerImageInput = document.getElementById('answerImageInput');
      if (answerImageInput) answerImageInput.value = '';
      const answerVideoInput = document.getElementById('answerVideoInput');
      if (answerVideoInput) answerVideoInput.value = '';


      const qIndex = questions.findIndex(q => q.id === questionId);
      if (qIndex > -1) {
        const answersRef = collection(db, 'questions', questionId, 'answers');
        const answersQuery = query(answersRef, orderBy('timestamp', 'asc'));
        try {
          const answersSnapshot = await getDocs(answersQuery);
          const fetchedAnswers = answersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          // Update the specific question in the state with its fetched answers
          setQuestions(prevQuestions => {
            const updatedQuestions = [...prevQuestions];
            if (updatedQuestions[qIndex].id === questionId) {
                updatedQuestions[qIndex].answers = fetchedAnswers;
            }
            return updatedQuestions;
          });
        } catch (error) {
          console.error("Error fetching answers:", error);
          // You might want to display an error to the user here
        }
      }
    }
  };

  // Handle submitting a new question to Firestore
  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    if (!currentUser || !currentUser.id) {
      setQuestionUploadError('You must be logged in to ask a question.');
      return;
    }
    if (newQuestionText.trim() === '' && !newQuestionImage && !newQuestionVideo) {
      setQuestionUploadError('Please enter text or select an image/video for your question.');
      return;
    }

    setIsQuestionUploading(true);
    setQuestionUploadError(''); // Clear previous errors

    try {
      let imageUrl = null;
      let videoUrl = null;

      if (newQuestionImage) {
        imageUrl = await uploadFile(newQuestionImage, 'question_images', setQuestionUploadProgress, setIsQuestionUploading, setQuestionUploadError);
      }
      if (newQuestionVideo) {
        videoUrl = await uploadFile(newQuestionVideo, 'question_videos', setQuestionUploadProgress, setIsQuestionUploading, setQuestionUploadError);
      }

      await addDoc(collection(db, 'questions'), {
        text: newQuestionText,
        askedBy: currentUser.full_name,
        userId: currentUser.id,
        timestamp: serverTimestamp(),
        imageUrl: imageUrl,
        videoUrl: videoUrl
      });

      // Reset form states
      setNewQuestionText('');
      setNewQuestionImage(null);
      setNewQuestionVideo(null);
      setQuestionUploadProgress(0);
      setIsQuestionUploading(false);
      // Clear file inputs visually
      document.getElementById('questionImageInput').value = '';
      document.getElementById('questionVideoInput').value = '';

    } catch (error) {
      console.error("Error adding question: ", error);
      setQuestionUploadError(`Failed to add question: ${error.message}`);
      setIsQuestionUploading(false);
    }
  };

  // Handle submitting a new top-level answer to Firestore (still in Chalkboard.js)
  const handleTopLevelAnswerSubmit = async (questionId) => {
    if (!currentUser || !currentUser.id) {
      setAnswerUploadError('You must be logged in to submit an answer.');
      return;
    }
    if (newAnswerText.trim() === '' && !newAnswerImage && !newAnswerVideo) {
      setAnswerUploadError('Please enter text or select an image/video for your answer.');
      return;
    }

    setIsAnswerUploading(true);
    setAnswerUploadError(''); // Clear previous errors

    try {
      let imageUrl = null;
      let videoUrl = null;

      if (newAnswerImage) {
        imageUrl = await uploadFile(newAnswerImage, 'answer_images', setAnswerUploadProgress, setIsAnswerUploading, setAnswerUploadError);
      }
      if (newAnswerVideo) {
        videoUrl = await uploadFile(newAnswerVideo, 'answer_videos', setAnswerUploadProgress, setIsAnswerUploading, setAnswerUploadError);
      }

      await addDoc(collection(db, 'questions', questionId, 'answers'), {
        text: newAnswerText,
        answeredBy: currentUser.full_name,
        userId: currentUser.id,
        timestamp: serverTimestamp(),
        imageUrl: imageUrl,
        videoUrl: videoUrl
      });

      // Reset form states
      setNewAnswerText('');
      setNewAnswerImage(null);
      setNewAnswerVideo(null);
      setAnswerUploadProgress(0);
      setIsAnswerUploading(false);
      // Clear file inputs visually
      const answerImageInput = document.getElementById('answerImageInput');
      if (answerImageInput) answerImageInput.value = '';
      const answerVideoInput = document.getElementById('answerVideoInput');
      if (answerVideoInput) answerVideoInput.value = '';

    } catch (error) {
      console.error("Error adding answer: ", error);
      setAnswerUploadError(`Failed to add answer: ${error.message}`);
      setIsAnswerUploading(false);
    }
  };


  return (
    <div className="container mx-auto p-4 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Chalkboard</h1>

      {/* Input for new question */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <form onSubmit={handleSubmitQuestion} className="flex flex-col">
          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:ring-blue-500 focus:border-blue-500"
            rows="3"
            placeholder="Ask a new question..."
            value={newQuestionText}
            onChange={(e) => setNewQuestionText(e.target.value)}
          ></textarea>

          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <label htmlFor="questionImageInput" className="flex-1 block text-sm font-medium text-gray-700">
              Upload Image:
              <input
                id="questionImageInput"
                type="file"
                accept="image/*"
                onChange={(e) => setNewQuestionImage(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {newQuestionImage && <p className="text-xs text-gray-500 mt-1">Selected: {newQuestionImage.name}</p>}
            </label>
            <label htmlFor="questionVideoInput" className="flex-1 block text-sm font-medium text-gray-700">
              Upload Video:
              <input
                id="questionVideoInput"
                type="file"
                accept="video/*"
                onChange={(e) => setNewQuestionVideo(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {newQuestionVideo && <p className="text-xs text-gray-500 mt-1">Selected: {newQuestionVideo.name}</p>}
            </label>
          </div>

          {isQuestionUploading && (
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{ width: `${questionUploadProgress}%` }}
              ></div>
              <p className="text-xs text-gray-500 mt-1 text-right">{questionUploadProgress.toFixed(0)}%</p>
            </div>
          )}
          {questionUploadError && (
            <p className="text-red-500 text-sm mb-4">{questionUploadError}</p>
          )}

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300 ease-in-out self-end disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isQuestionUploading || !currentUser || !currentUser.id}
          >
            {isQuestionUploading ? 'Uploading...' : 'Ask Question'}
          </button>
        </form>
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {questions.length === 0 ? (
          <p className="text-center text-gray-600">No questions asked yet. Be the first!</p>
        ) : (
          questions.map((question) => (
            <div key={question.id} className="bg-white p-6 rounded-lg shadow-md">
              <div
                className="cursor-pointer"
                onClick={() => toggleExpand(question.id)}
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{question.text}</h3>
                {question.imageUrl && (
                  <img src={question.imageUrl} alt="Question media" className="mt-2 mb-2 max-w-full h-auto rounded-md" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/300x200/cccccc/000000?text=Image+Error'; }} />
                )}
                {question.videoUrl && (
                  <video controls src={question.videoUrl} className="mt-2 mb-2 max-w-full h-auto rounded-md">
                    Your browser does not support the video tag.
                  </video>
                )}
                <p className="text-sm text-gray-500 mb-2">
                  Asked by: {question.askedBy} on {formatTimestamp(question.timestamp)}
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleExpand(question.id); }}
                  className="text-blue-500 hover:underline text-sm focus:outline-none"
                >
                  {expandedQuestionId === question.id ? 'Collapse' : `View/Add Answers (${question.answers ? question.answers.length : 0})`}
                </button>
              </div>

              {expandedQuestionId === question.id && (
                <div className="mt-4 border-t border-gray-200 pt-4">
                  <h4 className="text-lg font-medium text-gray-800 mb-3">Answers:</h4>
                  {question.answers && question.answers.length > 0 ? (
                    <div className="space-y-3">
                      {question.answers.map((answer) => (
                        <AnswerComponent
                          key={answer.id}
                          answer={answer}
                          questionId={question.id}
                          currentUser={currentUser}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 text-sm">No answers yet. Be the first to answer!</p>
                  )}

                  {/* Form for adding a new top-level answer to the current question */}
                  <form onSubmit={(e) => { e.preventDefault(); handleTopLevelAnswerSubmit(question.id); }} className="mt-4 flex flex-col">
                      <textarea
                          className="w-full p-2 border border-gray-300 rounded-lg mb-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                          rows="2"
                          placeholder="Add your answer..."
                          value={newAnswerText}
                          onChange={(e) => setNewAnswerText(e.target.value)}
                      ></textarea>

                      <div className="flex flex-col sm:flex-row gap-4 mb-4">
                          <label htmlFor="answerImageInput" className="flex-1 block text-sm font-medium text-gray-700">
                              Upload Image:
                              <input
                                  id="answerImageInput"
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setNewAnswerImage(e.target.files[0])}
                                  className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                              />
                              {newAnswerImage && <p className="text-xs text-gray-500 mt-1">Selected: {newAnswerImage.name}</p>}
                          </label>
                          <label htmlFor="answerVideoInput" className="flex-1 block text-sm font-medium text-gray-700">
                              Upload Video:
                              <input
                                  id="answerVideoInput"
                                  type="file"
                                  accept="video/*"
                                  onChange={(e) => setNewAnswerVideo(e.target.files[0])}
                                  className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                              />
                              {newAnswerVideo && <p className="text-xs text-gray-500 mt-1">Selected: {newAnswerVideo.name}</p>}
                          </label>
                      </div>

                      {isAnswerUploading && (
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                              <div
                                  className="bg-green-600 h-2.5 rounded-full"
                                  style={{ width: `${answerUploadProgress}%` }}
                              ></div>
                              <p className="text-xs text-gray-500 mt-1 text-right">{answerUploadProgress.toFixed(0)}%</p>
                          </div>
                      )}
                      {answerUploadError && (
                          <p className="text-red-500 text-sm mb-4">{answerUploadError}</p>
                      )}

                      <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-1.5 px-3 rounded-lg shadow-sm text-sm transition duration-300 ease-in-out self-end disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={isAnswerUploading || !currentUser || !currentUser.id}
                      >
                          {isAnswerUploading ? 'Uploading...' : 'Submit Answer'}
                      </button>
                  </form>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}