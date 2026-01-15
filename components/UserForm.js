'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createUser, updateUser, getUser, getDepartments, createDepartment } from '../services/api';
import styles from './UserForm.module.css';

const UserForm = ({ userId }) => {
    const router = useRouter();
    const [user, setUser] = useState({
        ECMUM_UserName: '',
        ECMUM_Email: '',
        ECMUM_Password: '',
        ECMUM_RoleName: '',
        ECMUM_DepartmentID: '',
        ECMUM_Remark: '',
        ECMUM_IsActive: true,
    });
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // State for creating new department
    const [isAddingDepartment, setIsAddingDepartment] = useState(false);
    const [newDepartmentName, setNewDepartmentName] = useState('');

    useEffect(() => {
        // Fetch departments
        const fetchDepartments = async () => {
            try {
                const data = await getDepartments();
                setDepartments(data || []);
            } catch (err) {
                console.error('Failed to load departments', err);
            }
        };
        fetchDepartments();

        // Fetch user data if editing
        if (userId) {
            const fetchUser = async () => {
                try {
                    const data = await getUser(userId);
                    setUser(data);
                } catch (err) {
                    setError('Failed to load user data');
                    console.error(err);
                }
            };
            fetchUser();
        }
    }, [userId]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setUser((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleAddDepartment = async () => {
        if (!newDepartmentName.trim()) return;

        try {
            await createDepartment({ DepartmentName: newDepartmentName });

            // Refetch departments
            const data = await getDepartments();
            setDepartments(data || []);

            // Find the new department to select it (assuming it's the last one or by name)
            const newDept = data.find(d => d.DepartmentName === newDepartmentName);
            if (newDept) {
                setUser(prev => ({ ...prev, ECMUM_DepartmentID: newDept.DepartmentId }));
            }

            // Reset state
            setNewDepartmentName('');
            setIsAddingDepartment(false);
        } catch (err) {
            console.error('Failed to create department', err);
            alert('Failed to create department');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (userId) {
                await updateUser(user);
            } else {
                await createUser(user);
            }
            router.push('/');
        } catch (err) {
            setError('Failed to save user');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.formGroup}>
                <label htmlFor="ECMUM_UserName">Username</label>
                <input
                    type="text"
                    id="ECMUM_UserName"
                    name="ECMUM_UserName"
                    value={user.ECMUM_UserName || ''}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className={styles.formGroup}>
                <label htmlFor="ECMUM_Email">Email</label>
                <input
                    type="email"
                    id="ECMUM_Email"
                    name="ECMUM_Email"
                    value={user.ECMUM_Email || ''}
                    onChange={handleChange}
                    required
                />
            </div>

            {/* Department Selection with Add Feature */}
            <div className={styles.formGroup}>
                <label htmlFor="ECMUM_DepartmentID">Department</label>
                <div className={styles.inputWithButton}>
                    {!isAddingDepartment ? (
                        <>
                            <select
                                id="ECMUM_DepartmentID"
                                name="ECMUM_DepartmentID"
                                value={user.ECMUM_DepartmentID || ''}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.DepartmentId} value={dept.DepartmentId}>
                                        {dept.DepartmentName}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                className={`${styles.miniButton} ${styles.addButton}`}
                                onClick={() => setIsAddingDepartment(true)}
                                title="Add New Department"
                            >
                                +
                            </button>
                        </>
                    ) : (
                        <>
                            <input
                                type="text"
                                placeholder="Enter department name"
                                value={newDepartmentName}
                                onChange={(e) => setNewDepartmentName(e.target.value)}
                                autoFocus
                            />
                            <button
                                type="button"
                                className={`${styles.miniButton} ${styles.saveButton}`}
                                onClick={handleAddDepartment}
                                title="Save Department"
                            >
                                ✓
                            </button>
                            <button
                                type="button"
                                className={`${styles.miniButton} ${styles.cancelButton}`}
                                onClick={() => {
                                    setIsAddingDepartment(false);
                                    setNewDepartmentName('');
                                }}
                                title="Cancel"
                            >
                                ✕
                            </button>
                        </>
                    )}
                </div>
            </div>

            {!userId && (
                <div className={styles.formGroup}>
                    <label htmlFor="ECMUM_Password">Password</label>
                    <input
                        type="password"
                        id="ECMUM_Password"
                        name="ECMUM_Password"
                        value={user.ECMUM_Password || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
            )}
            <div className={styles.formGroup}>
                <label htmlFor="ECMUM_RoleName">Role Name</label>
                <input
                    type="text"
                    id="ECMUM_RoleName"
                    name="ECMUM_RoleName"
                    value={user.ECMUM_RoleName || ''}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className={styles.formGroup}>
                <label htmlFor="ECMUM_Remark">Remark</label>
                <input
                    type="text"
                    id="ECMUM_Remark"
                    name="ECMUM_Remark"
                    value={user.ECMUM_Remark || ''}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className={styles.checkboxGroup}>
                <label htmlFor="ECMUM_IsActive">
                    <input
                        type="checkbox"
                        id="ECMUM_IsActive"
                        name="ECMUM_IsActive"
                        checked={user.ECMUM_IsActive || false}
                        onChange={handleChange}
                    />
                    Is Active
                </label>
            </div>
            <div className={styles.formActions}>
                <button type="submit" disabled={loading} className={styles.submitButton}>
                    {loading ? 'Saving...' : (userId ? 'Update User' : 'Create User')}
                </button>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => router.back()}
                >
                    ← Go Back
                </button>
            </div>
        </form>
    );
};

export default UserForm;

