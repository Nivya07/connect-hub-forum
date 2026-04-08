import React from 'react';
import { FaHome, FaPlus, FaUser, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaComments } from 'react-icons/fa';

const Navbar = ({ navigate, isLoggedIn, currentUser, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="container">
        <button 
          onClick={() => navigate('home')}
          className="navbar-brand"
        >
          <FaComments /> Connect Hub
        </button>
        
        <div className="nav-links">
          <button 
            onClick={() => navigate('home')}
            className="nav-link"
          >
            <FaHome /> Home
          </button>
          
          {isLoggedIn ? (
            <>
              <button 
                onClick={() => navigate('create')}
                className="nav-link"
              >
                <FaPlus /> Create Topic
              </button>
              <button 
                onClick={() => navigate('profile')}
                className="nav-link"
              >
                <FaUser /> {currentUser?.name || 'Profile'}
              </button>
              <button 
                onClick={onLogout}
                className="nav-link"
              >
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => navigate('login')}
                className="nav-link"
              >
                <FaSignInAlt /> Login
              </button>
              <button 
                onClick={() => navigate('register')}
                className="nav-link"
              >
                <FaUserPlus /> Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;