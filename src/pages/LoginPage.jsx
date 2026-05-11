import { useState } from 'react';
import '../styles/LoginPage.css';

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Simple validation
    if ( username.trim() === '' && password.trim() === '') {
      setError('Please fill in all fields');
      return;
    }
    if (!username || username.trim() === '') {
      setError('Please check your username');
      return;
    }
    if (!password || password.trim() === '') {
      setError('Please check your password');
      return;
    }

    // Mock user data - trong thực tế sẽ gọi API
    const mockUsers = {
      'admin': {
        id: 1,
        username: 'admin',
        fullName: 'Nguyễn Văn Trỗi',
        department: 'IT Department',
        position: 'System Administrator',
        email: 'admin@company.com'
      },
      'user': {
        id: 2,
        username: 'user',
        fullName: 'Trần Văn Giàu',
        department: 'Sales Department',
        position: 'Sales Executive',
        email: 'user@company.com'
      }
    };

    if (mockUsers[username] && password === '123') {
      alert('Login successful!');
      onLogin(mockUsers[username]);
    } else {
      setError('Invalid username or password. Try: admin/123 or user/123');
    };
  };
  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>ISC System</h1>
          <p>Login to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          

          <button type="submit" className="login-btn">
            Login
          </button>

          <div className="login-hint">
            <p><strong>Demo credentials:</strong></p>
            <p>Username: admin | Password: 123</p>
            <p>Username: user | Password: 123</p>
          </div>
        </form>
      </div>
    </div>
  );
}


export default LoginPage;
