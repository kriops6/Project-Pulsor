import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios'; // Make sure you have axios installed: npm install axios
import { AuthContext } from '../context/AuthContext'; // Path to your AuthContext
import AnswerInput from './Answerinput.js';

export default function QuestionCard({ question, onAnswerSubmit }) {
  const [showAnswerInput, setShowAnswerInput] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);

  // --- State for Voting ---
  const [totalVotes, setTotalVotes] = useState(0); // To store the net score for THIS question
  const [userVoteStatus, setUserVoteStatus] = useState(0); // 1 for upvoted, -1 for downvoted, 0 for no vote

  // Access user and token from AuthContext
  const { user, token } = useContext(AuthContext);
  // --- End State ---

  console.log("QuestionCard: user from AuthContext", user);
  console.log("QuestionCard: token from AuthContext", token);

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // --- Effect to fetch voting data ---
  useEffect(() => {
    const fetchVotingData = async () => {
      // Ensure we have a question ID to fetch data for
      if (!question || !question.id) return;

      // Fetch total votes for the question
      try {
        const summaryRes = await axios.get(`http://localhost:5000/api/votes/summary/question/${question.id}`);
        setTotalVotes(summaryRes.data.total_votes);
      } catch (error) {
        console.error('Error fetching question vote summary:', error);
        setTotalVotes(0); // Default to 0 on error
      }

      // Fetch user's vote status for the question (only if user is logged in)
      if (user && token) {
        try {
          const userStatusRes = await axios.get(`http://localhost:5000/api/votes/user-status/question/${question.id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          setUserVoteStatus(userStatusRes.data.user_vote_status);
        } catch (error) {
          console.error('Error fetching user vote status for question:', error);
          setUserVoteStatus(0); // Assume no vote on error or if token is invalid/expired
        }
      } else {
        setUserVoteStatus(0); // No user logged in, so no active vote
      }
    };

    fetchVotingData();
  }, [question.id, user, token]); // Dependencies: re-run if question ID, user, or token changes

  // --- handleVote function ---
  const handleVote = async (voteType) => { // voteType will be 1 for upvote, -1 for downvote
    if (!user || !token) {
      alert('Please log in to vote!');
      return;
    }
    if (!question || !question.id) {
      console.error('No question ID available for voting.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/votes', {
        target_id: question.id,
        target_type: 'question',
        vote_type: voteType
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Optimistically update the UI based on the backend response
      // This formula correctly handles changing vote (e.g., from +1 to -1 is a -2 change)
      setTotalVotes(prevTotal => prevTotal + (response.data.newVoteStatus - userVoteStatus));
      setUserVoteStatus(response.data.newVoteStatus);

    } catch (error) {
      console.error('Error casting vote:', error.response ? error.response.data : error);
      alert(`Error voting: ${error.response ? error.response.data.message : 'An unexpected error occurred.'}`);
    }
  };

  const displayedAnswers = showAllAnswers ? question.answers : question.answers.slice(0, 2);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
      <div className="flex items-center mb-4">
        {/* Placeholder for author avatar */}
        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 font-semibold mr-3">
          {question.author.substring(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-gray-800">{question.author}</p>
          <p className="text-sm text-gray-500">{formatDateTime(question.datePosted)}</p>
        </div>
      </div>

      {/* --- VOTING CONTROLS FOR THE QUESTION --- */}
      <div className="flex items-center space-x-2 mb-4">
        <button
          onClick={() => handleVote(1)}
          className={`p-2 rounded-full transition-colors duration-200
                      ${userVoteStatus === 1 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                      ${!user ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          disabled={!user} // This disables the button if no user is logged in
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>

        <span className="text-xl font-bold text-gray-900">{totalVotes}</span>

        <button
          onClick={() => handleVote(-1)}
          className={`p-2 rounded-full transition-colors duration-200
                      ${userVoteStatus === -1 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                      ${!user ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          disabled={!user} // This disables the button if no user is logged in
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinecap="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      {/* --- END VOTING CONTROLS --- */}

      <h2 className="text-2xl font-bold text-gray-900 mb-3">{question.title}</h2>
      <div
        className="text-gray-700 leading-relaxed mb-4 prose"
        dangerouslySetInnerHTML={{ __html: question.content }}
      />

      {question.imageUrl && (
        <img
          src={question.imageUrl}
          alt="Question related visual"
          className="w-full h-auto rounded-lg mb-4 object-cover max-h-80"
          onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x300/CCCCCC/000000?text=Image+Not+Found`; }}
        />
      )}
      {question.videoUrl && (
        <video controls className="w-full h-auto rounded-lg mb-4 max-h-80">
          <source src={question.videoUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      )}
      {question.audioUrl && (
        <audio controls className="w-full mb-4">
          <source src={question.audioUrl} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      )}

      {question.tags && question.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {question.tags.map((tag, index) => (
            <span key={index} className="bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Answers ({question.answers.length})</h3>
        {question.answers.length === 0 ? (
          <p className="text-gray-500 italic">No answers yet. Be the first to answer!</p>
        ) : (
          <div className="space-y-4">
            {displayedAnswers.map((answer) => (
              <div key={answer.id} className="bg-gray-100 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 text-sm font-semibold mr-2">
                    {answer.author.substring(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{answer.author}</p>
                    <p className="text-xs text-gray-500">{formatDateTime(answer.datePosted)}</p>
                  </div>
                </div>
                <div
                  className="text-gray-700 leading-relaxed prose"
                  dangerouslySetInnerHTML={{ __html: answer.content }}
                />
                {/* TODO: Add voting controls for answers here */}
              </div>
            ))}
            {question.answers.length > 2 && !showAllAnswers && (
              <button
                onClick={() => setShowAllAnswers(true)}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium mt-2"
              >
                Show all {question.answers.length} answers
              </button>
            )}
            {question.answers.length > 2 && showAllAnswers && (
              <button
                onClick={() => setShowAllAnswers(false)}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium mt-2"
              >
                Show less
              </button>
            )}
          </div>
        )}

        <div className="mt-6">
          {!showAnswerInput ? (
            <button
              onClick={() => setShowAnswerInput(true)}
              className="w-full bg-purple-500 text-white font-semibold py-2 px-4 rounded-md hover:bg-purple-600 transition-colors duration-200 shadow-md flex items-center justify-center space-x-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>Answer this Question</span>
            </button>
          ) : (
            <AnswerInput
              questionId={question.id}
              onAnswerSubmit={onAnswerSubmit}
              onCancel={() => setShowAnswerInput(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}