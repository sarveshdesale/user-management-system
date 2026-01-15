'use client';

import UserForm from '../../../components/UserForm';
import { useRouter } from 'next/navigation';

export default function CreateUserPage() {
    const router = useRouter();

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem', color: '#333' }}>Create New User</h1>
            <UserForm />
        </div>
    );
}
