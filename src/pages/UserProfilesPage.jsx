import { useState, useEffect, useCallback, useRef } from 'react';
import DataGrid, {
  Column,
  Paging,
  Editing,
  Selection,
  SearchPanel,
} from 'devextreme-react/data-grid';
import { Button } from 'devextreme-react/button';
import Popup from 'devextreme-react/popup';

import '../styles/UserProfilesPage.css';
import {
  loadUserProfiles,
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
  const [departmentPopupVisible, setDepartmentPopupVisible] = useState(false);

  const gridRef = useRef(null);

  const departments = [
    { id: '1', name: 'IT Department' },
    { id: '2', name: 'Sales Department' },
    { id: '3', name: 'HR Department' },
    { id: '4', name: 'Finance Department' },
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = useCallback(() => {
    setLoading(true);
    try {
      const data = loadUserProfiles();
      setUsers(data);
    } catch (error) {
      console.error(error);
      alert('Failed to load user profiles');
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // INSERT
  // =========================
  const handleRowInserting = (e) => {
    const username = e.data.username?.trim();
    const email = e.data.email?.trim();

    // 1. Check thiếu dữ liệu
    if (
      !username ||
      !e.data.fullName ||
      !email ||
      !e.data.department ||
      !e.data.position ||
      !e.data.status
    ) {
      alert('Please enter full information!');
      e.cancel = true;
      return;
    }

    // 2. Check email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Vui lòng nhập đúng định dạng email!');
      e.cancel = true;
      return;
    }

    // 3. Check duplicate username
    const isUsernameDuplicate = users.some(
      (u) => u.username?.toLowerCase() === username.toLowerCase()
    );

    if (isUsernameDuplicate) {
      alert('Username đã tồn tại!');
      e.cancel = true;
      return;
    }

    // 4. Insert
    addUserProfile(e.data);

    // reload
    loadUsers();
  };

  // =========================
  // UPDATE (FIXED FULL)
  // =========================
  const handleRowUpdated = (e) => {
    const newUsername = e.data.username?.trim();
    const newPhone = e.data.phone?.trim();
    const newEmail = e.data.email?.trim();

    const isDuplicate = users.some((u) => {
      if (u.id === e.key) return false;

      return (
        u.username?.toLowerCase() === newUsername?.toLowerCase() ||
        u.phone === newPhone ||
        u.email?.toLowerCase() === newEmail?.toLowerCase()
      );
    });

    // ❌ nếu trùng → chặn update + rollback UI
    if (isDuplicate) {
      alert('Username / Phone / Email already exists!');

      e.cancel = true;

      // rollback grid về dữ liệu cũ (KHÔNG reload page)
      gridRef.current?.instance?.cancelEditData();

      return;
    }

    // ✔ update bình thường
    updateUserProfile(e.key, e.data);

    // update user hiện tại nếu cần
    if (currentUser && e.key === currentUser.id && onUserUpdated) {
      onUserUpdated({ ...currentUser, ...e.data });
    }

    loadUsers();
  };

  // =========================
  // DELETE
  // =========================
  const handleRowRemoved = (e) => {
    deleteUserProfile(e.key);
    loadUsers();
  };

  const handleSelectionChanged = (e) => {
    setSelectedRows(e.selectedRowKeys);
  };

  const handleExport = () => {
    exportUserProfiles();
    alert('Exported successfully!');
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
        alert('Imported successfully!');
      } catch (err) {
        alert('Import error: ' + err.message);
      }
    };

    input.click();
  };

  const handleDeleteSelected = () => {
    if (!selectedRows.length) return;

    if (window.confirm(`Delete ${selectedRows.length} users?`)) {
      selectedRows.forEach((id) => deleteUserProfile(id));
      setSelectedRows([]);
      loadUsers();
    }
  };

  return (
    <div className="user-profiles-container">
      <div className="profiles-header">
        <h2>User Profiles Management</h2>

        <div className="action-buttons">
          <Button text="Department Popup" icon="search"
            onClick={() => setDepartmentPopupVisible(true)} />

          <Button icon="refresh" text="Refresh" onClick={loadUsers} />
          <Button icon="export" text="Export" onClick={handleExport} />
          <Button icon="upload" text="Import" onClick={handleImport} />

          {selectedRows.length > 0 && (
            <Button
              icon="trash"
              text={`Delete ${selectedRows.length}`}
              onClick={handleDeleteSelected}
            />
          )}
        </div>
      </div>

      {/* POPUP */}
      <Popup
        visible={departmentPopupVisible}
        onHiding={() => setDepartmentPopupVisible(false)}
        showTitle={true}
        title="Department Master"
        width={600}
        height={450}
      >
        <DataGrid
          dataSource={departments}
          keyExpr="id"
          showBorders={true}
          onRowDblClick={(e) => {
            alert(`Selected: ${e.data.name}`);
            setDepartmentPopupVisible(false);
          }}
        >
          <SearchPanel visible={true} />
          <Paging defaultPageSize={5} />

          <Column dataField="id" width={80} />
          <Column dataField="name" />
        </DataGrid>
      </Popup>

      {/* MAIN GRID */}
      <div className="grid-container">
        <DataGrid
          ref={gridRef}
          dataSource={users}
          keyExpr="id"
          showBorders={true}
          height={600}
          rowAlternationEnabled={true}
          onRowInserting={handleRowInserting}
          onRowUpdated={handleRowUpdated}
          onRowRemoved={handleRowRemoved}
          onSelectionChanged={handleSelectionChanged}
        >
          <Selection mode="multiple" showCheckBoxesMode="always" />
          <SearchPanel visible={true} />
          <Paging defaultPageSize={10} />

          <Editing
            mode="row"
            allowAdding={true}
            allowUpdating={true}
            allowDeleting={true}
            useIcons={true}
          />

          <Column type="buttons" buttons={['edit', 'delete']} width={100} />

          <Column dataField="id" width={60} />
          <Column dataField="username" />
          <Column dataField="fullName" />
          <Column dataField="email" />

          <Column
            dataField="department"
            lookup={{
              dataSource: departments,
              valueExpr: 'name',
              displayExpr: 'name',
            }}
          />

          <Column dataField="position" />
          <Column dataField="status" />
          <Column dataField="joinDate" dataType="date" />
          <Column dataField="phone" />
        </DataGrid>
      </div>

      <div className="profiles-info">
        <p>
          Total: <b>{users.length}</b> | Selected: <b>{selectedRows.length}</b>
        </p>
      </div>
    </div>
  );
}

export default UserProfilesPage;