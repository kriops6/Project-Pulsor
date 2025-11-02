import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebase-config.js'; // Import Firestore and Storage instances
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  getDocs,
  serverTimestamp,
  doc, // Import doc for specific document reference
  updateDoc // Import updateDoc to update the parent question's answers array
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

export default function Chalkboard({ currentUser }) {
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);
  const [newAnswerText, setNewAnswerText] = useState('');

  // State for image/video files for new question
  const [newQuestionImage, setNewQuestionImage] = useState(null);
  const [newQuestionVideo, setNewQuestionVideo] = useState(null);
  const [questionUploadProgress, setQuestionUploadProgress] = useState(0);
  const [isQuestionUploading, setIsQuestionUploading] = useState(false);
  const [questionUploadError, setQuestionUploadError] = useState('');

  // State for image/video files for new answer
  const [newAnswerImage, setNewAnswerImage] = useState(null);
  const [newAnswerVideo, setNewAnswerVideo] = useState(null);
  const [answerUploadProgress, setAnswerUploadProgress] = useState(0);
  const [isAnswerUploading, setIsAnswerUploading] = useState(false);
  const [answerUploadError, setAnswerUploadError] = useState('');

  // Debugging: Log currentUser when Chalkboard mounts or currentUser changes
  useEffect(() => {
    console.log('Chalkboard: currentUser prop received:', currentUser);
    if (currentUser) {
      console.log('Chalkboard: currentUser.uid:', currentUser.uid);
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
      // You might want to show an error message to the user here
    });

    return () => unsubscribe();
  }, []);

  // Function to toggle question expansion and fetch answers
  const toggleExpand = async (questionId) => {
    if (expandedQuestionId === questionId) {
      setExpandedQuestionId(null); // Collapse if already expanded
      setNewAnswerImage(null); // Clear answer media inputs
      setNewAnswerVideo(null);
      setNewAnswerText('');
    } else {
      setExpandedQuestionId(questionId);
      setNewAnswerImage(null); // Clear answer media inputs for new question
      setNewAnswerVideo(null);
      setNewAnswerText('');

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

          setQuestions(prevQuestions => {
            const updatedQuestions = [...prevQuestions];
            // Ensure the specific question in the state gets its answers updated
            if (updatedQuestions[qIndex].id === questionId) {
                updatedQuestions[qIndex].answers = fetchedAnswers;
            }
            return updatedQuestions;
          });
        } catch (error) {
          console.error("Error fetching answers:", error);
          // Handle error, e.g., show a message to the user
        }
      }
    }
  };

  // Helper function to upload file to Firebase Storage
  const uploadFile = (file, path, setProgress, setIsUploading, setError) => {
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

  // Handle submitting a new question to Firestore
  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setQuestionUploadError('You must be logged in to ask a question.');
      return;
    }
    if (newQuestionText.trim() === '' && !newQuestionImage && !newQuestionVideo) {
      setQuestionUploadError('Please enter text or select an image/video for your question.');
      return;
    }

    setIsQuestionUploading(true);
    setQuestionUploadError('');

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
        userId: currentUser.uid, // Assuming currentUser.uid is the Firebase User ID
        timestamp: serverTimestamp(),
        imageUrl: imageUrl,
        videoUrl: videoUrl
      });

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

  // Handle submitting an answer to Firestore
  const handleAnswerSubmit = async (questionId) => {
    console.log('Attempting to submit answer for question ID:', questionId);
    console.log('Current Answer Text:', newAnswerText);
    console.log('Current Answer Image:', newAnswerImage);
    console.log('Current Answer Video:', newAnswerVideo);
    console.log('Current User:', currentUser);

    if (!currentUser) {
      setAnswerUploadError('You must be logged in to submit an answer.');
      console.error('Answer submission failed: currentUser is null.');
      return;
    }

    if (newAnswerText.trim() === '' && !newAnswerImage && !newAnswerVideo) {
      setAnswerUploadError('Please enter text or select an image/video for your answer.');
      console.error('Answer submission failed: No content provided.');
      return;
    }

    setIsAnswerUploading(true);
    setAnswerUploadError('');

    try {
      let imageUrl = null;
      let videoUrl = null;

      if (newAnswerImage) {
        imageUrl = await uploadFile(newAnswerImage, 'answer_images', setAnswerUploadProgress, setIsAnswerUploading, setAnswerUploadError);
      }
      if (newAnswerVideo) {
        videoUrl = await uploadFile(newAnswerVideo, 'answer_videos', setAnswerUploadProgress, setIsAnswerUploading, setAnswerUploadError);
      }

      const newAnswerRef = await addDoc(collection(db, 'questions', questionId, 'answers'), {
        text: newAnswerText,
        answeredBy: currentUser.full_name,
        userId: currentUser.uid, // Assuming currentUser.uid is the Firebase User ID
        timestamp: serverTimestamp(),
        imageUrl: imageUrl,
        videoUrl: videoUrl
      });
      console.log('Answer successfully added to Firestore:', newAnswerRef.id);

      // Optimistically update the UI with the new answer
      // Find the question and update its answers array
      setQuestions(prevQuestions => prevQuestions.map(q => {
        if (q.id === questionId) {
          // Add the new answer to the existing answers array
          // Note: timestamp will be a local client-side timestamp for immediate display,
          // but Firestore will overwrite with serverTimestamp
          return {
            ...q,
            answers: [...(q.answers || []), {
              id: newAnswerRef.id, // Use the ID generated by addDoc
              text: newAnswerText,
              answeredBy: currentUser.full_name,
              userId: currentUser.uid,
              timestamp: new Timestamp(Math.floor(Date.now() / 1000), 0), // Client-side timestamp for immediate display
              imageUrl: imageUrl,
              videoUrl: videoUrl
            }].sort((a, b) => a.timestamp.seconds - b.timestamp.seconds) // Keep sorted by timestamp
          };
        }
        return q;
      }));


      setNewAnswerText('');
      setNewAnswerImage(null);
      setNewAnswerVideo(null);
      setAnswerUploadProgress(0);
      setIsAnswerUploading(false);
      // Clear file inputs visually
      document.getElementById('answerImageInput').value = '';
      document.getElementById('answerVideoInput').value = '';

    } catch (error) {
      console.error("Error adding answer: ", error);
      setAnswerUploadError(`Failed to add answer: ${error.message}`);
      setIsAnswerUploading(false);
    }
  };

  // Helper to format Firestore Timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    if (timestamp instanceof Timestamp) {
      return timestamp.toDate().toLocaleString();
    }
    // Fallback for non-Timestamp objects (e.g., if you console log immediately after addDoc)
    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleString();
    }
    return new Date(timestamp).toLocaleString();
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
            disabled={isQuestionUploading || !currentUser} // Disable if uploading or no user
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
                        <div key={answer.id} className="bg-gray-100 p-3 rounded-md border border-gray-200">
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
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 text-sm">No answers yet. Be the first to answer!</p>
                  )}

                  {/* Input for new answer */}
                  <form onSubmit={(e) => { e.preventDefault(); handleAnswerSubmit(question.id); }} className="mt-4 flex flex-col">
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
                      disabled={isAnswerUploading || !currentUser} // Disable if uploading or no user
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