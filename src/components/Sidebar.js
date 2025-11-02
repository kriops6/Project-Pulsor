import React from 'react';
// Import Lucide icons, including 'User' for the Profile tab
import { Atom, Lightbulb, MessageSquare, Users, Rss, User } from 'lucide-react';

export default function Sidebar({ activePage, onMenuClick }) {
  const menuItems = [
    // Added Profile tab here
    { name: 'Profile', icon: User },
    { name: 'Collaborations', icon: Users },
    { name: 'Discovery Feed', icon: Rss },
    { name: 'IdeaSpace', icon: Lightbulb },
    { name: 'Chalkboard', icon: MessageSquare },
  ];

  return (
    <div className="w-64 flex-shrink-0 bg-white shadow-lg p-6 flex flex-col justify-between transition-colors duration-300 text-gray-900">
      <div>
        <div className="flex flex-col items-center mb-10">
          {/* Professional Atom Logo with enhanced animation */}
          <div className="relative w-20 h-20 mb-2">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Nucleus - Gray, with a subtle pulse */}
              <circle cx="50" cy="50" r="8" fill="#6B7280" className="nucleus-glow" /> {/* gray-500 */}

              {/* Orbit 1 - slightly tilted, with an electron */}
              <g className="orbit-group" style={{ transform: 'rotateX(60deg) rotateY(0deg)', transformOrigin: 'center' }}>
                <ellipse cx="50" cy="50" rx="35" ry="15" fill="none" stroke="#9CA3AF" strokeWidth="1.5" className="orbit-spin" style={{ animationDuration: '15s' }} /> {/* gray-400 */}
                <circle cx="85" cy="50" r="4" fill="#EF4444" className="electron-on-path electron-pulse" style={{ animationDuration: '15s' }} /> {/* Red electron */}
              </g>

              {/* Orbit 2 - differently tilted, with another electron */}
              <g className="orbit-group" style={{ transform: 'rotateX(0deg) rotateY(60deg)', transformOrigin: 'center' }}>
                <ellipse cx="50" cy="50" rx="15" ry="35" fill="none" stroke="#9CA3AF" strokeWidth="1.5" className="orbit-spin" style={{ animationDuration: '12s', animationDirection: 'reverse' }} /> {/* gray-400 */}
                <circle cx="50" cy="15" r="4" fill="#EF4444" className="electron-on-path electron-pulse" style={{ animationDuration: '12s', animationDirection: 'reverse' }} /> {/* Red electron */}
              </g>

              {/* Orbit 3 - for a more complex look */}
              <g className="orbit-group" style={{ transform: 'rotateX(30deg) rotateY(-30deg)', transformOrigin: 'center' }}>
                <ellipse cx="50" cy="50" rx="30" ry="20" fill="none" stroke="#9CA3AF" strokeWidth="1.5" className="orbit-spin" style={{ animationDuration: '18s', animationDelay: '-3s' }} /> {/* gray-400 */}
                <circle cx="20" cy="50" r="4" fill="#EF4444" className="electron-on-path electron-pulse" style={{ animationDuration: '18s' }} /> {/* Red electron */}
              </g>

            </svg>
          </div>
          {/* Spin State Text - adjusted font weight for professionalism */}
          <div className="text-3xl font-bold text-gray-800 text-center">
            Spin State
          </div>
        </div>
        <nav className="space-y-4">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => onMenuClick(item.name)}
                className={`
                  w-full flex items-center p-3 rounded-lg text-lg font-medium transition-colors duration-200
                  ${activePage === item.name
                    ? 'bg-gray-100 text-gray-700 shadow-md' // Active state: light gray background, dark gray text
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900' // Inactive state: default gray text, light gray hover
                  }
                `}
              >
                <IconComponent
                  className={`h-6 w-6 mr-3 ${activePage === item.name ? 'text-gray-700' : 'text-gray-500'}`} // Icon colors
                />
                {/* Ensure text does not wrap or overflow */}
                <span className="flex-grow text-left whitespace-nowrap overflow-hidden text-ellipsis">{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between text-gray-700 text-md">
          Settings controlled in Profile
        </div>
      </div>
    </div>
  );
}
