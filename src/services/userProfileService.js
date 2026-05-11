// User Profile Service - Handle save/load operations
const STORAGE_KEY = 'userProfiles';

// Mock user data
const mockUserData = [
  {
    id: 1,
    username: 'admin',
    fullName: 'Nguyễn Văn Trỗi',
    email: 'admin@company.com',
    department: 'IT Department',
    position: 'System Administrator',
    status: 'Active',
    joinDate: '2020-01-15',
    phone: '0912345678'
  },
  {
    id: 2,
    username: 'user',
    fullName: 'Trần Văn Giàu',
    email: 'user@company.com',
    department: 'Sales Department',
    position: 'Sales Executive',
    status: 'Active',
    joinDate: '2021-03-20',
    phone: '0987654321'
  },
  {
    id: 3,
    username: 'dev_user',
    fullName: 'Lê Văn C',
    email: 'dev@company.com',
    department: 'IT Department',
    position: 'Developer',
    status: 'Active',
    joinDate: '2021-06-10',
    phone: '0912111111'
  },
  {
    id: 4,
    username: 'sales_user',
    fullName: 'Trần Thị B',
    email: 'sales@company.com',
    department: 'Sales Department',
    position: 'Sales Manager',
    status: 'Active',
    joinDate: '2020-08-05',
    phone: '0912222222'
  },
  {
    id: 5,
    username: 'support_user',
    fullName: 'Phạm Thị D',
    email: 'support@company.com',
    department: 'IT Department',
    position: 'IT Support',
    status: 'Inactive',
    joinDate: '2022-01-12',
    phone: '0912333333'
  }
];

// Load user profiles from localStorage
export const loadUserProfiles = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    // If no stored data, return mock data and save it
    saveUserProfiles(mockUserData);
    return mockUserData;
  } catch (error) {
    console.error('Error loading user profiles:', error);
    return mockUserData;
  }
};

// Save user profiles to localStorage
export const saveUserProfiles = (profiles) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    return true;
  } catch (error) {
    console.error('Error saving user profiles:', error);
    return false;
  }
};

// Add new user profile
export const addUserProfile = (profile) => {
  const profiles = loadUserProfiles();
  const newId = Math.max(...profiles.map(p => p.id), 0) + 1;
  const newProfile = { ...profile, id: newId };
  profiles.push(newProfile);
  saveUserProfiles(profiles);
  return newProfile;
};

// Update user profile
export const updateUserProfile = (id, updates) => {
  const profiles = loadUserProfiles();
  const index = profiles.findIndex(p => p.id === id);
  if (index !== -1) {
    profiles[index] = { ...profiles[index], ...updates };
    saveUserProfiles(profiles);
    return profiles[index];
  }
  return null;
};

// Delete user profile
export const deleteUserProfile = (id) => {
  const profiles = loadUserProfiles();
  const filtered = profiles.filter(p => p.id !== id);
  saveUserProfiles(filtered);
  return true;
};

// Export user profiles as JSON
export const exportUserProfiles = () => {
  const profiles = loadUserProfiles();
  const dataStr = JSON.stringify(profiles, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `user-profiles-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

// Import user profiles from JSON
export const importUserProfiles = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const profiles = JSON.parse(e.target.result);
        if (Array.isArray(profiles)) {
          saveUserProfiles(profiles);
          resolve(profiles);
        } else {
          reject(new Error('Invalid file format'));
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Error reading file'));
    reader.readAsText(file);
  });
};
