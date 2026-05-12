import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

import DataGrid, {
  Column,
  Paging,
  Editing,
  Selection,
  SearchPanel,
  RequiredRule,
  EmailRule,
  PatternRule,
} from 'devextreme-react/data-grid';

import { Button } from 'devextreme-react/button';
import DropDownBox from 'devextreme-react/drop-down-box';

import '../styles/UserProfilesPage.css';

import {
  loadUserProfiles,
  addUserProfile,
  updateUserProfile,
  deleteUserProfile,
  exportUserProfiles,
  importUserProfiles,
} from '../services/userProfileService';

// =========================
// DEPARTMENT EDITOR COMPONENT
// Tách riêng để cell.setValue() không destroy DropDownBox
// Cấu trúc form giữ nguyên 100%: DropDownBox + DataGrid bên trong
// =========================
function DepartmentCellEditor({ cell, departments }) {
  const [value, setValue] = useState(cell.value);

  return (
    <DropDownBox
      value={value}
      valueExpr="name"
      displayExpr="name"
      dataSource={departments}
      placeholder="Select department..."
      showClearButton={true}
      deferRendering={false}
      dropDownOptions={{
        width: 800,
        height: 500,
      }}

      onValueChanged={(e) => {
        setValue(e.value);
        cell.setValue(e.value);
      }}

      contentRender={(dropDown) => {
        return (
          <DataGrid
            dataSource={departments}
            keyExpr="id"
            showBorders={true}
            hoverStateEnabled={true}
            focusedRowEnabled={true}
            height={430}

            selectedRowKeys={
              value
                ? departments
                  .filter((d) => d.name === value)
                  .map((d) => d.id)
                : []
            }

            // CLICK CHỌN
            onSelectionChanged={(e) => {
              const selected = e.selectedRowsData[0];

              if (!selected) return;

              // SET VALUE
              setValue(selected.name);
              cell.setValue(selected.name);

              // UPDATE DROPDOWN UI
              dropDown.component.option(
                'value',
                selected.name
              );

              // ĐÓNG DROPDOWN
              dropDown.component.close();
            }}

            // DOUBLE CLICK
            onRowDblClick={(e) => {
              setValue(e.data.name);
              cell.setValue(e.data.name);

              dropDown.component.option(
                'value',
                e.data.name
              );

              dropDown.component.close();
            }}

            // ENTER
            onKeyDown={(e) => {
              if (e.event.key === 'Enter') {
                const row =
                  e.component.getSelectedRowsData()[0];

                if (!row) return;

                setValue(row.name);
                cell.setValue(row.name);

                dropDown.component.option(
                  'value',
                  row.name
                );

                dropDown.component.close();
              }
            }}
          >
            <SearchPanel visible={true} />

            <Paging defaultPageSize={6} />

            <Selection mode="single" />

            <Column
              dataField="id"
              width={100}
            />

            <Column dataField="name" />
          </DataGrid>
        );
      }}
    />
  );
}

function UserProfilesPage({ currentUser, onUserUpdated }) {
  const [users, setUsers] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const gridRef = useRef(null);

  // =========================
  // MASTER DATA
  // =========================
  const departments = [
    { id: '1', name: 'IT Department' },
    { id: '2', name: 'Sales Department' },
    { id: '3', name: 'HR Department' },
    { id: '4', name: 'Finance Department' },
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  // =========================
  // LOAD USERS
  // =========================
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

    // Required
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

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      alert('Please enter valid email!');
      e.cancel = true;
      return;
    }

    // Duplicate username
    const isUsernameDuplicate = users.some(
      (u) =>
        u.username?.toLowerCase() ===
        username.toLowerCase()
    );

    if (isUsernameDuplicate) {
      alert('Username already exists!');
      e.cancel = true;
      return;
    }

    // Insert
    addUserProfile(e.data);

    loadUsers();
  };

  // =========================
  // UPDATE
  // =========================
  const handleRowUpdated = (e) => {
    const newUsername = e.data.username?.trim();
    const newPhone = e.data.phone?.trim();
    const newEmail = e.data.email?.trim();

    const isDuplicate = users.some((u) => {
      if (u.id === e.key) return false;

      return (
        u.username?.toLowerCase() ===
        newUsername?.toLowerCase() ||
        u.phone === newPhone ||
        u.email?.toLowerCase() ===
        newEmail?.toLowerCase()
      );
    });

    // Duplicate validation
    if (isDuplicate) {
      alert(
        'Username / Phone / Email already exists!'
      );

      e.cancel = true;

      gridRef.current?.instance?.cancelEditData();

      return;
    }

    // Update
    updateUserProfile(e.key, e.data);

    // Update current user
    if (
      currentUser &&
      e.key === currentUser.id &&
      onUserUpdated
    ) {
      onUserUpdated({
        ...currentUser,
        ...e.data,
      });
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

  // =========================
  // SELECTION
  // =========================
  const handleSelectionChanged = (e) => {
    setSelectedRows(e.selectedRowKeys);
  };

  // =========================
  // EXPORT
  // =========================
  const handleExport = () => {
    exportUserProfiles();
    alert('Exported successfully!');
  };

  // =========================
  // IMPORT
  // =========================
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

  // =========================
  // DELETE SELECTED
  // =========================
  const handleDeleteSelected = () => {
    if (!selectedRows.length) return;

    if (
      window.confirm(
        `Delete ${selectedRows.length} users?`
      )
    ) {
      selectedRows.forEach((id) =>
        deleteUserProfile(id)
      );

      setSelectedRows([]);

      loadUsers();
    }
  };

  return (
    <div
      className={`user-profiles-container ${loading ? 'loading' : ''
        }`}
    >
      {/* HEADER */}
      <div className="profiles-header">
        <h2>User Profiles Management</h2>

        <div className="action-buttons">
          <Button
            icon="refresh"
            text="Refresh"
            onClick={loadUsers}
          />

          <Button
            icon="export"
            text="Export"
            onClick={handleExport}
          />

          <Button
            icon="upload"
            text="Import"
            onClick={handleImport}
          />

          {selectedRows.length > 0 && (
            <Button
              icon="trash"
              text={`Delete ${selectedRows.length}`}
              onClick={handleDeleteSelected}
            />
          )}
        </div>
      </div>

      {/* GRID */}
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
          onSelectionChanged={
            handleSelectionChanged
          }
        >
          <Selection
            mode="multiple"
            showCheckBoxesMode="always"
          />

          <SearchPanel visible={true} />

          <Paging defaultPageSize={10} />

          <Editing
            mode="row"
            allowAdding={true}
            allowUpdating={true}
            allowDeleting={true}
            useIcons={true}
          />

          {/* BUTTONS */}
          <Column
            type="buttons"
            buttons={['edit', 'delete']}
            width={100}
          />

          {/* ID */}
          <Column
            dataField="id"
            width={50}
            allowEditing={false}
          />

          {/* USERNAME */}
          <Column dataField="username">
            <RequiredRule message="Please enter username" />
          </Column>

          {/* FULL NAME */}
          <Column dataField="fullName">
            <RequiredRule message="Please enter full name" />
          </Column>

          {/* EMAIL */}
          <Column dataField="email">
            <RequiredRule message="Please enter email" />

            <EmailRule message="Please enter valid email" />
          </Column>

          {/* DEPARTMENT */}
          <Column
            dataField="department"
            width={220}
            editCellRender={(cell) => (
              <DepartmentCellEditor
                cell={cell}
                departments={departments}
              />
            )}
          >
            <RequiredRule message="Please select department" />
          </Column>

          {/* POSITION */}
          <Column dataField="position">
            <RequiredRule message="Please enter position" />
          </Column>

          {/* STATUS */}
          <Column dataField="status">
            <RequiredRule message="Please enter status" />
          </Column>

          {/* JOIN DATE */}
          <Column
            dataField="joinDate"
            dataType="date"
          >
            <RequiredRule message="Please enter join date" />
          </Column>

          {/* PHONE */}
          <Column dataField="phone">
            <RequiredRule message="Please enter phone number" />

            <PatternRule
              pattern={/^[0-9]{10}$/}
              message="Phone number must be 10 digits"
            />
          </Column>
        </DataGrid>
      </div>

      {/* INFO */}
      {/* <div className="profiles-info">
        <p>
          Total: <b>{users.length}</b> |
          Selected: <b>{selectedRows.length}</b>
        </p>
      </div> */}
    </div>
  );
}

export default UserProfilesPage;