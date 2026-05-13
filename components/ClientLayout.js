'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';
import LiveChat from './LiveChat';
import Preloader from './Preloader';

export default function ClientLayout({ children }) {
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    // For SEO and initial render, we can still do a basic check
    // But we use mounted to ensure consistency
    const isAdminPage = pathname?.startsWith('/admin');

    if (!mounted) {
        return <main>{children}</main>;
    }

    if (isAdminPage) {
        return <>{children}</>;
    }

    return (
        <>
            <Preloader />
            <Navbar />
            <main>{children}</main>
            <Footer />
            <LiveChat />
        </>
    );
}
