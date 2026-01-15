'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import styles from './ActionsMenu.module.css';

export default function ActionsMenu({ editLink, onDelete, onView }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className={styles.container} ref={menuRef}>
            <button
                className={styles.trigger}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Actions"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="12" cy="5" r="1" />
                    <circle cx="12" cy="19" r="1" />
                </svg>
            </button>

            {isOpen && (
                <div className={styles.menu}>
                    <button
                        className={styles.menuItem}
                        onClick={() => {
                            setIsOpen(false);
                            onView();
                        }}
                    >
                        View
                    </button>
                    <Link href={editLink} className={styles.menuItem} onClick={() => setIsOpen(false)}>
                        Edit
                    </Link>
                    <button
                        className={`${styles.menuItem} ${styles.deleteItem}`}
                        onClick={() => {
                            setIsOpen(false);
                            onDelete();
                        }}
                    >
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}
