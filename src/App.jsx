import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Admin from './pages/Admin';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    setIsAdminLoggedIn(loggedIn);
  }, []);

  return (
    <div className="App">
      <Header 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        isAdminLoggedIn={isAdminLoggedIn}
      />
      
      {currentPage === 'home' ? (
        <Home />
      ) : (
        <Admin 
          isAdminLoggedIn={isAdminLoggedIn}
          setIsAdminLoggedIn={setIsAdminLoggedIn}
        />
      )}
    </div>
  );
}

export default App;