import axios from 'axios';

const API_URL = 'http://localhost:5201/config';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        // 'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJOYW1lIjoiRXhoaWJpdGlvbiBVc2VyIiwidXNlcklkIjoiRXhoaWJpdGlvbiIsIm5iZiI6MTc2NzY5MTYyMywiZXhwIjoxNzY3NzIwNDIzLCJpYXQiOjE3Njc2OTE2MjN9.tmG4CtUgGZfjL_pyM63yIt8F521fxBB8ZB9NhLewAEE',
        // 'Signature': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJOYW1lIjoiRXhoaWJpdGlvbiBVc2VyIiwidXNlcklkIjoiRXhoaWJpdGlvbiIsIm5iZiI6MTc2NzY5MTYyMywiZXhwIjoxNzY3NzIwNDIzLCJpYXQiOjE3Njc2OTE2MjN9.tmG4CtUgGZfjL_pyM63yIt8F521fxBB8ZB9NhLewAEE'
    },
});

// ==================== USER MASTER APIs ====================

export const getUsers = async () => {
    try {
        const response = await api.get('/user-masters');
        return response.data.data;
    } catch (error) {
        console.error("Error fetching users", error);
        throw error;
    }
};

export const getUser = async (id) => {
    try {
        const response = await api.get(`/user-master/${id}`);
        return response.data.data;
    } catch (error) {
        console.error("Error fetching user", error);
        throw error;
    }
};

export const createUser = async (user) => {
    try {
        const response = await api.post('/user-master', user);
        return response.data;
    } catch (error) {
        console.error("Error creating user", error);
        throw error;
    }
};

export const updateUser = async (user) => {
    try {
        const response = await api.put('/user-master', user);
        return response.data;
    } catch (error) {
        console.error("Error updating user", error);
        throw error;
    }
};

export const deleteUser = async (id) => {
    try {
        const response = await api.delete(`/user-master/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting user", error);
        throw error;
    }
};

// ==================== DEPARTMENT MASTER APIs ====================

export const getDepartments = async () => {
    try {
        const response = await api.get('/departments');
        return response.data.data;
    } catch (error) {
        console.error("Error fetching departments", error);
        throw error;
    }
};

export const getDepartment = async (id) => {
    try {
        const response = await api.get(`/department/${id}`);
        return response.data.data;
    } catch (error) {
        console.error("Error fetching department", error);
        throw error;
    }
};

export const createDepartment = async (department) => {
    try {
        const response = await api.post('/department', department);
        return response.data;
    } catch (error) {
        console.error("Error creating department", error);
        throw error;
    }
};

export const updateDepartment = async (department) => {
    try {
        const response = await api.put('/department', department);
        return response.data;
    } catch (error) {
        console.error("Error updating department", error);
        throw error;
    }
};

export const deleteDepartment = async (id) => {
    try {
        const response = await api.delete(`/department/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting department", error);
        throw error;
    }
};

export default api;
