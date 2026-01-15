'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { getUsers, deleteUser, updateUser, createDepartment, getDepartments, deleteDepartment } from '../services/api';
import ActionsMenu from '../components/ActionsMenu';
import * as XLSX from 'xlsx';
import styles from './page.module.css';

export default function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  // Modal State
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [isCreatingDept, setIsCreatingDept] = useState(false);
  const [departments, setDepartments] = useState([]); // List for Manage Departments

  // View Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch departments when modal opens
  useEffect(() => {
    if (isDeptModalOpen) {
      fetchDepartments();
    }
  }, [isDeptModalOpen]);

  const fetchDepartments = async () => {
    try {
      const data = await getDepartments();
      setDepartments(data || []);
    } catch (error) {
      console.error("Failed to fetch departments", error);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error(error);
    } finally {
      // Simulate a small delay to show the nice spinner
      setTimeout(() => setLoading(false), 500);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id);
        fetchUsers();
      } catch (error) {
        console.error(error);
        alert('Failed to delete user');
      }
    }
  };

  const handleView = (user) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
  };

  const handleToggleStatus = async (user) => {
    try {
      const updatedUser = { ...user, ECMUM_IsActive: !user.ECMUM_IsActive };
      await updateUser(updatedUser);

      // Update local state to reflect change
      setUsers(prevUsers => prevUsers.map(u => u.ECMUM_ID === user.ECMUM_ID ? updatedUser : u));
      setSelectedUser(updatedUser);

      // Optional: Refresh from server to ensure data consistency
      // fetchUsers(); 
    } catch (error) {
      console.error("Failed to toggle status", error);
      alert("Failed to update status");
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;

    setIsCreatingDept(true);
    try {
      await createDepartment({ DepartmentName: newDeptName });
      // alert('Department created successfully!'); // Optional: silent success is better for list view
      setNewDeptName('');
      fetchDepartments(); // Refresh list
    } catch (error) {
      console.error(error);
      alert('Failed to create department');
    } finally {
      setIsCreatingDept(false);
    }
  };

  const handleDeleteDepartment = async (id) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      await deleteDepartment(id);
      fetchDepartments(); // Refresh list
    } catch (error) {
      console.error(error);
      alert('Failed to delete department');
    }
  };

  const handleExport = () => {
    if (!sortedAndFilteredUsers || sortedAndFilteredUsers.length === 0) {
      alert("No data to export");
      return;
    }

    const exportData = sortedAndFilteredUsers.map(user => ({
      ID: user.ECMUM_ID,
      Username: user.ECMUM_UserName,
      Email: user.ECMUM_Email,
      "Role Name": user.ECMUM_RoleName,
      Department: user.DepartmentName,
      Remark: user.ECMUM_Remark,
      Status: user.ECMUM_IsActive ? "Active" : "Inactive"
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(workbook, "User_List.xlsx");
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedAndFilteredUsers = useMemo(() => {
    let sortedUsers = [...users];

    // Filter
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      sortedUsers = sortedUsers.filter(user =>
        (user.ECMUM_UserName?.toLowerCase().includes(lower)) ||
        (user.ECMUM_Email?.toLowerCase().includes(lower)) ||
        (user.DepartmentName?.toLowerCase().includes(lower))
      );
    }

    // Sort
    if (sortConfig.key) {
      sortedUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortedUsers;
  }, [users, searchTerm, sortConfig]);

  // Dashboard Stats
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.ECMUM_IsActive).length;
    const inactive = total - active;
    const depts = departments.length;
    return { total, active, inactive, depts };
  }, [users, departments]);

  const getSortIndicator = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'ascending' ? ' ↑' : ' ↓';
    }
    return '';
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1>Dashboard</h1>
        <div className={styles.headerActions}>
          <button
            onClick={() => setIsDeptModalOpen(true)}
            className={styles.secondaryButton}
          >
            Manage Departments
          </button>
          <button
            onClick={handleExport}
            className={styles.secondaryButton}
            style={{ marginLeft: '10px', backgroundColor: '#28a745', color: '#fff', border: 'none' }}
          >
            Export to Excel
          </button>
          <Link href="/users/create" className={styles.createButton}>
            <span>+</span> Add New User
          </Link>
        </div>
      </div>

      {/* Stats Summary Section */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>👤</div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Users</span>
            <span className={styles.statValue}>{stats.total}</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>✅</div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Active Users</span>
            <span className={styles.statValue}>{stats.active}</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>🚫</div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Inactive Users</span>
            <span className={styles.statValue}>{stats.inactive}</span>
          </div>
        </div>
      </div>

      <div className={styles.controls}>
        <input
          type="text"
          placeholder="Search users..."
          className={styles.searchInput}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th onClick={() => handleSort('ECMUM_ID')} className={styles.sortableHeader}>
                ID <span className={styles.sortIcon}>{getSortIndicator('ECMUM_ID')}</span>
              </th>
              <th onClick={() => handleSort('ECMUM_UserName')} className={styles.sortableHeader} style={{ width: '80%' }}>
                Username <span className={styles.sortIcon}>{getSortIndicator('ECMUM_UserName')}</span>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(Array.isArray(sortedAndFilteredUsers) && sortedAndFilteredUsers.length > 0) ? (
              sortedAndFilteredUsers.map((user) => (
                <tr key={user.ECMUM_ID}>
                  <td>
                    <span className={styles.idBadge}>#{user.ECMUM_ID}</span>
                  </td>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.avatar}>
                        {user.ECMUM_UserName?.charAt(0).toUpperCase()}
                      </div>
                      <div className={styles.userInfo}>
                        <span className={styles.userName}>{user.ECMUM_UserName}</span>
                        <span className={styles.userEmail}>{user.ECMUM_Email}</span>
                      </div>
                    </div>
                  </td>
                  <td className={styles.actions}>
                    <button
                      className={styles.viewButton}
                      onClick={() => handleView(user)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className={styles.emptyState}>
                  No users found matching "{searchTerm}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View User Modal */}
      {isViewModalOpen && selectedUser && (
        <div className={styles.modalOverlay} onClick={() => setIsViewModalOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>User Details</h2>
              <button className={styles.closeButton} onClick={() => setIsViewModalOpen(false)}>×</button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.detailRow}>
                <strong>ID:</strong> {selectedUser.ECMUM_ID}
              </div>
              <div className={styles.detailRow}>
                <strong>Username:</strong> {selectedUser.ECMUM_UserName}
              </div>
              <div className={styles.detailRow}>
                <strong>Email:</strong> {selectedUser.ECMUM_Email}
              </div>
              <div className={styles.detailRow}>
                <strong>Role Name:</strong> {selectedUser.ECMUM_RoleName}
              </div>
              <div className={styles.detailRow}>
                <strong>Department:</strong> {selectedUser.DepartmentName || '-'}
              </div>
              <div className={styles.detailRow}>
                <strong>Remark:</strong> {selectedUser.ECMUM_Remark || '-'}
              </div>
              <div className={styles.detailRow}>
                <strong>Status:</strong>
                <span
                  className={selectedUser.ECMUM_IsActive ? styles.activeToggle : styles.inactiveToggle}
                  style={{ marginLeft: '10px' }}
                  onClick={() => handleToggleStatus(selectedUser)}
                  title={`Click to ${selectedUser.ECMUM_IsActive ? 'Deactivate' : 'Activate'}`}
                >
                  {selectedUser.ECMUM_IsActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <Link href={`/users/edit/${selectedUser.ECMUM_ID}`} className={styles.saveButton} style={{ textDecoration: 'none' }}>
                Edit
              </Link>
              <button
                className={styles.deleteButton}
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this user?')) {
                    try {
                      await deleteUser(selectedUser.ECMUM_ID);
                      fetchUsers();
                      setIsViewModalOpen(false);
                    } catch (error) {
                      console.error(error);
                      alert('Failed to delete user');
                    }
                  }
                }}
              >
                Delete
              </button>
              <button className={styles.cancelButton} onClick={() => setIsViewModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Departments Modal */}
      {isDeptModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsDeptModalOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Manage Departments</h2>
              <button className={styles.closeButton} onClick={() => setIsDeptModalOpen(false)}>×</button>
            </div>

            <div className={styles.modalBody}>
              {/* List Existing Departments */}
              <ul className={styles.deptList}>
                {departments.map(dept => (
                  <li key={dept.DepartmentId} className={styles.deptItem}>
                    <span className={styles.deptName}>{dept.DepartmentName}</span>
                    <button
                      className={styles.deleteIconBtn}
                      onClick={() => handleDeleteDepartment(dept.DepartmentId)}
                      title="Delete Department"
                    >
                      ✕
                    </button>
                  </li>
                ))}
                {departments.length === 0 && (
                  <li className={styles.deptItem} style={{ justifyContent: 'center', color: '#888' }}>
                    No departments found
                  </li>
                )}
              </ul>

              {/* Add New Department Form */}
              <form onSubmit={handleCreateDepartment}>
                <div className={styles.inputGroup}>
                  <label htmlFor="deptName">Add New Department</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      id="deptName"
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      placeholder="Enter department name"
                      required
                      style={{ flex: 1 }}
                    />
                    <button
                      type="submit"
                      className={styles.saveButton}
                      disabled={isCreatingDept}
                      style={{ padding: '0.6rem 1rem' }}
                    >
                      {isCreatingDept ? '...' : 'Add'}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setIsDeptModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
