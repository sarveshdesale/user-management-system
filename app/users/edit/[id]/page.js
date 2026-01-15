'use client';

import UserForm from '../../../../components/UserForm';
import { useParams, useRouter } from 'next/navigation';

export default function EditUserPage() {
    const params = useParams();
    const router = useRouter();
    // In Next.js App Router, dynamic params are strings, ensure we handle them correctly.
    const id = params?.id;

    if (!id) return <div>Invalid User ID</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem', color: '#333' }}>Edit User</h1>
            <UserForm userId={id} />
        </div>
    );
}
