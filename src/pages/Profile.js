import React, { useState, useEffect } from 'react';
// Removed: import { useSettings } from '../context/SettingsContext.js'; // No longer needed

export default function Profile() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        return {
          full_name: parsedUser.full_name || 'New User',
          email: parsedUser.email || 'user@example.com',
          bio: parsedUser.bio || 'Passionate about quantum mechanics, astronomy, and building collaborative tools.',
          interests: parsedUser.interests || ['Quantum Physics', 'Astrophysics', 'AI/ML', 'Web Development'],
          profilePictureUrl: parsedUser.profilePictureUrl || null,
        };
      } catch (e) {
        console.error("Failed to parse user data from localStorage, using defaults.", e);
        return {
          full_name: 'New User',
          email: 'user@example.com',
          bio: 'Passionate about quantum mechanics, astronomy, and building collaborative tools.',
          interests: ['Quantum Physics', 'Astrophysics', 'AI/ML', 'Web Development'],
          profilePictureUrl: null,
        };
      }
    }
    return {
      full_name: 'Guest User',
      email: 'guest@example.com',
      bio: 'Explore the world of Pulsor!',
      interests: [],
      profilePictureUrl: null,
    };
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [tempProfilePicture, setTempProfilePicture] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [generalMessage, setGeneralMessage] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [notifications, setNotifications] = useState({
    email: true,
    inApp: true,
    collaborations: true,
  });
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    contactInfoVisibility: 'friends',
  });

  // Removed: const { theme, textSize, toggleTheme, changeTextSize } = useSettings();
  // Re-introducing textSize and changeTextSize locally, without relying on context for now.
  const [textSize, setTextSize] = useState(() => {
    return localStorage.getItem('textSize') || 'medium';
  });

  useEffect(() => {
    document.body.classList.remove('text-small', 'text-medium', 'text-large');
    document.body.classList.add(`text-${textSize}`);
    localStorage.setItem('textSize', textSize);
  }, [textSize]);

  const changeTextSize = (size) => {
    setTextSize(size);
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleInterestsChange = (e) => {
    setUser({ ...user, interests: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag !== '') });
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setUploadMessage('Image size exceeds 2MB. Please choose a smaller image.');
        setTempProfilePicture(null);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempProfilePicture(reader.result);
        setUploadMessage('Looks good! Click "Save Changes" to make it official.');
      };
      reader.readAsDataURL(file);
    } else {
      setTempProfilePicture(null);
      setUploadMessage('');
    }
  };

  const handleRemoveProfilePicture = () => {
    setTempProfilePicture(null);
    setUser(prevUser => ({ ...prevUser, profilePictureUrl: null }));
    setUploadMessage('Profile picture removed. Save changes to confirm.');
  };

  const handleSaveChanges = () => {
    setGeneralMessage('');
    setUploadMessage('');

    setTimeout(() => {
      let updatedUser = { ...user };
      if (tempProfilePicture !== null) {
        updatedUser.profilePictureUrl = tempProfilePicture;
        setTempProfilePicture(null);
      }
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setGeneralMessage('Profile updated successfully!');
      setActiveTab('overview');
      console.log('Profile saved:', updatedUser);
    }, 1000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setGeneralMessage('');
    if (newPassword.length < 8) {
      setGeneralMessage('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setGeneralMessage('New passwords do not match.');
      return;
    }
    setTimeout(() => {
      setGeneralMessage('Password changed successfully!');
      setNewPassword('');
      setConfirmNewPassword('');
      console.log('Password changed.');
    }, 1000);
  };

  const getProfileDisplay = () => {
    const currentPicture = tempProfilePicture || user.profilePictureUrl;
    if (currentPicture) {
      return (
        <img
          src={currentPicture}
          alt={user.full_name || 'User'}
          className="w-40 h-40 rounded-full object-cover border-4 border-gray-500 shadow-lg transition-all duration-300"
        />
      );
    } else if (user.full_name) {
      const initials = user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
      return (
        <div className="w-40 h-40 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-6xl border-4 border-gray-500 shadow-lg transition-all duration-300">
          {initials}
        </div>
      );
    }
    return (
      <div className="w-40 h-40 rounded-full bg-gray-400 flex items-center justify-center text-white text-6xl border-4 border-gray-500 shadow-lg transition-all duration-300">
        ?
      </div>
    );
  };

  return (
    <div className="flex justify-center items-start h-full min-h-screen p-8 font-spacegrotesk">
      {/* Main profile container background and text color */}
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-4xl transform transition-all duration-300">
        {/* Heading */}
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Your Profile
        </h2>

        {/* General Messages */}
        {generalMessage && (
          <p className={`text-center mb-6 px-4 py-2 rounded-md ${generalMessage.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} text-lg`}>
            {generalMessage}
          </p>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            className={`py-3 px-6 text-lg font-semibold transition-colors duration-200
              ${activeTab === 'overview'
                ? 'border-b-4 border-gray-600 text-gray-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`py-3 px-6 text-lg font-semibold transition-colors duration-200
              ${activeTab === 'edit'
                ? 'border-b-4 border-gray-600 text-gray-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
            onClick={() => setActiveTab('edit')}
          >
            Edit Profile
          </button>
          <button
            className={`py-3 px-6 text-lg font-semibold transition-colors duration-200
              ${activeTab === 'settings'
                ? 'border-b-4 border-gray-600 text-gray-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
            onClick={() => setActiveTab('settings')}
          >
            Account Settings
          </button>
          <button
            className={`py-3 px-6 text-lg font-semibold transition-colors duration-200
              ${activeTab === 'contributions'
                ? 'border-b-4 border-gray-600 text-gray-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
            onClick={() => setActiveTab('contributions')}
          >
            My Contributions
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in">
            <div className="flex flex-col items-center mb-8">
              {getProfileDisplay()}
              <h3 className="text-3xl font-bold text-gray-900 mt-4">{user.full_name}</h3>
              <p className="text-gray-600 text-lg">{user.email}</p>
            </div>

            <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-xl font-semibold text-gray-800 mb-3">
                About Me
              </h4>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {user.bio}
              </p>
              {user.interests.length > 0 && (
                <div className="mt-4">
                  <h5 className="text-md font-semibold text-gray-700 mb-2">
                    Interests:
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.map((interest, index) => (
                      <span key={index} className="bg-gray-200 text-gray-800 text-sm px-3 py-1 rounded-full font-medium">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'edit' && (
          <div className="animate-fade-in">
            <div className="flex flex-col items-center mb-8">
              <div className="relative group mb-4">
                {getProfileDisplay()}
                <label htmlFor="profile-picture-upload" className="absolute bottom-0 right-0 p-2 bg-gray-500 text-white rounded-full cursor-pointer hover:bg-gray-600 transition-colors duration-200 shadow-md transform translate-x-1 translate-y-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.38-2.827-2.828z" />
                  </svg>
                  <input
                    id="profile-picture-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleProfilePictureChange}
                  />
                </label>
                {(user.profilePictureUrl || tempProfilePicture) && (
                  <button
                    onClick={handleRemoveProfilePicture}
                    className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full cursor-pointer hover:bg-red-600 transition-colors duration-200 shadow-md transform translate-x-1 -translate-y-1"
                    title="Remove Profile Picture"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              {uploadMessage && (
                <p className={`text-sm ${uploadMessage.includes('successfully') ? 'text-green-500' : (uploadMessage.includes('exceeds') ? 'text-red-500' : 'text-gray-500')} italic text-center max-w-xs`}>
                  {uploadMessage}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-8">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Full Name:
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={user.full_name}
                  onChange={handleInputChange}
                  className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Email:
                </label>
                <input
                  type="email"
                  id="email"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors duration-200"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Email cannot be changed here. Contact support if needed.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Bio:
                </label>
                <textarea
                  name="bio"
                  value={user.bio}
                  onChange={handleInputChange}
                  rows="4"
                  className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors duration-200"
                ></textarea>
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Interests (comma-separated):
                </label>
                <input
                  type="text"
                  name="interests"
                  value={user.interests.join(', ')}
                  onChange={handleInterestsChange}
                  className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors duration-200"
                  placeholder="e.g., Quantum Physics, AI, Astronomy"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate interests with commas (e.g., "AI, Robotics, Space").
                </p>
              </div>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={handleSaveChanges}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 shadow-md"
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setGeneralMessage('');
                  setUploadMessage('');
                  setTempProfilePicture(null);
                  const storedUser = localStorage.getItem('user');
                  if (storedUser) setUser(JSON.parse(storedUser));
                  setActiveTab('overview');
                }}
                className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 shadow-md"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="animate-fade-in">
            <div className="mb-8 p-6 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="text-xl font-semibold text-gray-800 mb-4">
                Change Password
              </h4>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    New Password:
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-purple-400"
                    placeholder="Enter new password"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Confirm New Password:
                  </label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-purple-400"
                    placeholder="Confirm new password"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-200 shadow-md"
                >
                  Update Password
                </button>
              </form>
            </div>

            <div className="mb-8 p-6 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="text-xl font-semibold text-gray-800 mb-4">
                Notification Preferences
              </h4>
              <div className="space-y-3">
                <label className="flex items-center space-x-2 cursor-pointer text-gray-700">
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                    className="form-checkbox h-5 w-5 text-yellow-600 rounded"
                  />
                  <span>Email Notifications</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer text-gray-700">
                  <input
                    type="checkbox"
                    checked={notifications.inApp}
                    onChange={(e) => setNotifications({ ...notifications, inApp: e.target.checked })}
                    className="form-checkbox h-5 w-5 text-yellow-600 rounded"
                  />
                  <span>In-App Notifications</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer text-gray-700">
                  <input
                    type="checkbox"
                    checked={notifications.collaborations}
                    onChange={(e) => setNotifications({ ...notifications, collaborations: e.target.checked })}
                    className="form-checkbox h-5 w-5 text-yellow-600 rounded"
                  />
                  <span>Collaboration Updates</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Changes are saved automatically.
              </p>
            </div>

            {/* Global Display Settings - ONLY Text Size Options remain */}
            <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-xl font-semibold text-gray-800 mb-4">Global Display Settings</h4>
              <div className="space-y-4">
                {/* Theme Toggle has been removed */}

                {/* Text Size Options */}
                <div>
                  <span className="block text-gray-700 font-medium mb-2">Text Size:</span>
                  <div className="flex justify-around space-x-2">
                    <button
                      onClick={() => changeTextSize('small')}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${textSize === 'small' ? 'bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                    >
                      Small
                    </button>
                    <button
                      onClick={() => changeTextSize('medium')}
                      className={`px-4 py-2 rounded-lg text-base font-semibold transition-colors duration-200 ${textSize === 'medium' ? 'bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                    >
                      Medium
                    </button>
                    <button
                      onClick={() => changeTextSize('large')}
                      className={`px-4 py-2 rounded-lg text-lg font-semibold transition-colors duration-200 ${textSize === 'large' ? 'bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                    >
                      Large
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contributions' && (
          <div className="animate-fade-in">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">My Contributions</h3>
            <div className="bg-gray-100 p-6 rounded-lg border border-gray-200 text-gray-700 text-center italic">
              <p className="mb-3 text-lg">This section will showcase all your amazing contributions!</p>
              <p className="mb-2">Here you'll find:</p>
              <ul className="list-disc list-inside text-left mx-auto max-w-md space-y-1">
                <li>Ideas you've sparked in the Idea Space.</li>
                <li>Questions you've asked on The Chalkboard.</li>
                <li>Posts you've shared on the Discovery Feed.</li>
                <li>Collaborations you're leading or participating in.</li>
              </ul>
              <p className="mt-4">Keep creating and collaborating!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
