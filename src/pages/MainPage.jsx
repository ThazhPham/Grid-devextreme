import { useState } from 'react';
import '../styles/MainPage.css';
import UserProfilesPage from './UserProfilesPage';

function MainPage({ user, onLogout, onUserUpdate }) {
  const [selectedTab, setSelectedTab] = useState('profile');

  // Mock department data
  const departmentMembers = {
    'IT Department': [
      { id: 1, name: 'Nguyễn Văn Trỗi ',position: 'System Administrator', email: 'admin@company.com' },
      { id: 2, name: 'Lê Văn C', position: 'Developer', email: 'dev@company.com' },
      { id: 3, name: 'Phạm Thị D', position: 'IT Support', email: 'support@company.com' }
    ],
    'Sales Department': [
      { id: 4, name: 'Trần Thị B', position: 'Sales Executive', email: 'user@company.com' },
      { id: 5, name: 'Hoàng Văn E', position: 'Sales Manager', email: 'manager@company.com' },
      { id: 6, name: 'Võ Thị F', position: 'Sales Representative', email: 'rep@company.com' }
    ]
  };

  const departmentInfo = {
    'IT Department': {
      code: 'IT-001',
      headcount: 15,
      budget: '$500,000',
      description: 'Manages all IT infrastructure and systems'
    },
    'Sales Department': {
      code: 'SALES-001',
      headcount: 20,
      budget: '$1,000,000',
      description: 'Responsible for sales and customer relations'
    }
  };

  const members = departmentMembers[user.department] || [];
  const deptInfo = departmentInfo[user.department] || {};

  return (
    <div className="main-container">
      <header className="main-header">
        <div className="header-content">
          <h1>ISC System</h1>
          <div className="user-info">
            <span>Welcome, {user.fullName}</span>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      <div className="main-content">
        <div className="tabs">
          <button
            className={`tab-btn ${selectedTab === 'profile' || selectedTab === 'profiles' ? 'active' : ''}`}
            onClick={() => setSelectedTab('profile')}
          >
            User Profile
          </button>
          <button
            className={`tab-btn ${selectedTab === 'department' ? 'active' : ''}`}
            onClick={() => setSelectedTab('department')}
          >
            Department Info
          </button>
          <button
            className={`tab-btn ${selectedTab === 'members' ? 'active' : ''}`}
            onClick={() => setSelectedTab('members')}
          >
            Department Members
          </button>
        </div>

        <div className="tab-content">
          {selectedTab === 'profile' && (
            <div className="profile-section">
              <h2>User Profile</h2>
              <div className="profile-grid">
                <div className="profile-card profile-card-clickable" onClick={() => setSelectedTab('profiles')} title="Click to edit in User Profiles grid">
                  <div className="avatar">
                    <div className="avatar-placeholder">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="profile-details">
                    <div className="detail-item">
                      <label>Full Name</label>
                      <p>{user.fullName}</p>
                    </div>
                    <div className="detail-item">
                      <label>Username</label>
                      <p>{user.username}</p>
                    </div>
                    <div className="detail-item">
                      <label>Email</label>
                      <p>{user.email}</p>
                    </div>
                    <div className="detail-item">
                      <label>Position</label>
                      <p>{user.position}</p>
                    </div>
                    <div className="detail-item">
                      <label>Department</label>
                      <p>{user.department}</p>
                    </div>
                    <div className="detail-item">
                      <label>User ID</label>
                      <p>#{String(user.id).padStart(4, '0')}</p>
                    </div>
                  </div>
                  <div className="profile-edit-hint">
                    <span>✏️ Click to edit in User Profiles</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Department Info Tab */}
          {selectedTab === 'department' && (
            <div className="department-section">
              <h2>Department Information</h2>
              <div className="department-card">
                <div className="dept-header">
                  <h3>{user.department}</h3>
                  <span className="dept-code">Code: {deptInfo.code}</span>
                </div>
                <div className="dept-details">
                  <div className="detail-row">
                    <span className="label">Description:</span>
                    <span className="value">{deptInfo.description}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Total Headcount:</span>
                    <span className="value">{deptInfo.headcount} employees</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Annual Budget:</span>
                    <span className="value">{deptInfo.budget}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Your Position:</span>
                    <span className="value">{user.position}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Department Members Tab */}
          {selectedTab === 'members' && (
            <div className="members-section">
              <h2>Department Members - {user.department}</h2>
              <div className="members-table">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Position</th>
                      <th>Email</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member, index) => (
                      <tr key={member.id}>
                        <td>#{String(index + 1).padStart(3, '0')}</td>
                        <td>
                          <strong>
                            {member.name}
                            {member.id === user.id && <span className="you-badge">(You)</span>}
                          </strong>
                        </td>
                        <td>{member.position}</td>
                        <td>{member.email}</td>
                        <td><span className="status active">Active</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* User Profiles Management - sub-view of User Profile */}
          {selectedTab === 'profiles' && (
            <div className="profiles-section">
              <button className="back-to-profile-btn" onClick={() => setSelectedTab('profile')}>
                ← Back to User Profile
              </button>
              <UserProfilesPage currentUser={user} onUserUpdated={onUserUpdate} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MainPage;
