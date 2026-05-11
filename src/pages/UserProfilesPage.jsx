import { useState, useEffect, useCallback, useRef } from 'react';
import DataGrid, {
  Column,
  Paging,
  Editing,
  Selection,
  SearchPanel,
} from 'devextreme-react/data-grid';
import { Button } from 'devextreme-react/button';
import '../styles/UserProfilesPage.css';
import {
  loadUserProfiles,
  saveUserProfiles,
  addUserProfile,
  updateUserProfile,
  deleteUserProfile,
  exportUserProfiles,
  importUserProfiles,
} from '../services/userProfileService';

function UserProfilesPage({ currentUser, onUserUpdated }) {
  const [users, setUsers] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const gridRef = useRef(null);

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = useCallback(() => {
    setLoading(true);
    try {
      const data = loadUserProfiles();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      alert('Failed to load user profiles');
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle row inserted (new user added)
  const handleRowInserted = (e) => {
    const newUser = addUserProfile(e.data);
    // Reload to sync with localStorage
    loadUsers();
  };

  // Handle row updated (user edited)
  const handleRowUpdated = (e) => {
    updateUserProfile(e.key, e.data);
    // If the edited user is the currently logged-in user, sync back to parent
    if (currentUser && e.key === currentUser.id && onUserUpdated) {
      const updatedUser = { ...currentUser, ...e.data };
      onUserUpdated(updatedUser);
    }
    // Reload to sync with localStorage
    loadUsers();
  };

  // Handle row removed (user deleted)
  const handleRowRemoved = (e) => {
    deleteUserProfile(e.key);
    // Reload to sync with localStorage
    loadUsers();
  };

  const handleSelectionChanged = (e) => {
    setSelectedRows(e.selectedRowKeys);
  };

  const handleExport = () => {
    exportUserProfiles();
    alert('User profiles exported successfully!');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      try {
        const file = e.target.files[0];
        await importUserProfiles(file);
        loadUsers();
        alert('User profiles imported successfully!');
      } catch (error) {
        alert('Error importing file: ' + error.message);
      }
    };
    input.click();
  };

  const handleDeleteSelected = () => {
    if (selectedRows.length === 0) {
      alert('Please select users to delete');
      return;
    }
    if (window.confirm(`Delete ${selectedRows.length} selected user(s)?`)) {
      selectedRows.forEach(id => deleteUserProfile(id));
      setSelectedRows([]);
      loadUsers();
    }
  };

  const handleRefresh = () => {
    loadUsers();
    alert('User profiles reloaded!');
  };

  return (
    <div className="user-profiles-container">
      <div className="profiles-header">
        <h2>User Profiles Management</h2>
        <div className="action-buttons">
          <Button
            icon="refresh"
            text="Refresh"
            onClick={handleRefresh}
            className="action-btn"
          />
          <Button
            icon="export"
            text="Export"
            onClick={handleExport}
            className="action-btn"
          />
          <Button
            icon="upload"
            text="Import"
            onClick={handleImport}
            className="action-btn"
          />
          {selectedRows.length > 0 && (
            <Button
              icon="trash"
              text={`Delete ${selectedRows.length} Selected`}
              onClick={handleDeleteSelected}
              className="action-btn delete-btn"
            />
          )}
        </div>
      </div>

      <div className="grid-container">
        <DataGrid
          ref={gridRef}
          dataSource={users}
          keyExpr="id"
          showBorders={true}
          rowAlternationEnabled={true}
          allowColumnReordering={true}
          allowColumnResizing={true}
          columnAutoWidth={true}
          height="600px"
          onRowInserted={handleRowInserted}
          onRowUpdated={handleRowUpdated}
          onRowRemoved={handleRowRemoved}
          onSelectionChanged={handleSelectionChanged}
        >
          <Selection mode="multiple" showCheckBoxesMode="always" allowSelectAll={true} />
          
          <SearchPanel visible={true} placeholder="Search users..." />
          
          <Paging defaultPageSize={10} />
          
          <Editing
            mode="row"
            allowUpdating={true}
            allowDeleting={true}
            allowAdding={true}
            useIcons={true}
            confirmDelete={true}
          />

          <Column
            type="buttons"
            width={110}
            buttons={['edit', 'delete']}
          />

          <Column
            dataField="id"
            caption="ID"
            width={60}
            allowEditing={false}
            dataType="number"
          />
          <Column
            dataField="username"
            caption="Username"
            width={120}
            dataType="string"
          />
          <Column
            dataField="fullName"
            caption="Full Name"
            width={150}
            dataType="string"
          />
          <Column
            dataField="email"
            caption="Email"
            width={180}
            dataType="string"
          />
          <Column
            dataField="department"
            caption="Department"
            width={150}
            dataType="string"
            lookup={{
              dataSource: [
                { id: 'IT Department', text: 'IT Department' },
                { id: 'Sales Department', text: 'Sales Department' },
                { id: 'HR Department', text: 'HR Department' },
                { id: 'Finance Department', text: 'Finance Department' },
              ],
              valueExpr: 'id',
              displayExpr: 'text',
            }}
          />
          <Column
            dataField="position"
            caption="Position"
            width={150}
            dataType="string"
          />
          <Column
            dataField="status"
            caption="Status"
            width={100}
            dataType="string"
            lookup={{
              dataSource: [
                { id: 'Active', text: 'Active' },
                { id: 'Inactive', text: 'Inactive' },
                { id: 'On Leave', text: 'On Leave' },
              ],
              valueExpr: 'id',
              displayExpr: 'text',
            }}
          />
          <Column
            dataField="joinDate"
            caption="Join Date"
            width={120}
            dataType="date"
          />
          <Column
            dataField="phone"
            caption="Phone"
            width={130}
            dataType="string"
          />
        </DataGrid>
      </div>

      <div className="profiles-info">
        <p>
          Total Users: <strong>{users.length}</strong> | Selected:{' '}
          <strong>{selectedRows.length}</strong>
        </p>
      </div>
    </div>
  );
}

export default UserProfilesPage;
