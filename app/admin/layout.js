'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { LayoutDashboard, Package, PlusCircle, MessageSquare, LogOut, Menu, X, Bell, User } from 'lucide-react';

export default function AdminLayout({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push('/admin/login');
            } else {
                setIsAuthenticated(true);
                setLoading(false);
            }
        };
        
        checkAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT' || !session) {
                router.push('/admin/login');
            } else {
                setIsAuthenticated(true);
            }
        });

        return () => subscription.unsubscribe();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/admin/login');
    };

    // Allow login page to render without authentication
    if (pathname === '/admin/login') {
        return children;
    }

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', color: '#1a1a1a' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="loader" style={{ margin: '0 auto 20px' }}></div>
                    <p style={{ fontWeight: 600, color: '#6b7280' }}>Authenticating Portal Access...</p>
                </div>
                <style jsx>{`
                    .loader {
                        width: 48px;
                        height: 48px;
                        border: 3px solid rgba(33,150,243,0.1);
                        border-top: 3px solid #2196F3;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                    }
                    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                `}</style>
            </div>
        );
    }

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
        { id: 'shipments', label: 'Shipments', icon: Package, href: '/admin/shipments' },
        { id: 'add-shipment', label: 'Add Shipment', icon: PlusCircle, href: '/admin/add-shipment' },
        { id: 'messages', label: 'Messages', icon: MessageSquare, href: '/admin/messages' },
    ];

    return (
        <div className="admin-layout">
            <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`} id="adminSidebar">
                <div className="sidebar-header">
                    <Link href="/" className="nav-logo">
                        <div className="logo-box" style={{ width: '36px', height: '36px', fontSize: '1.2rem', borderRadius: '10px' }}>K</div>
                        <div className="logo-text" style={{ fontSize: '1.1rem', color: '#1a1a1a', fontWeight: 800, letterSpacing: '0.5px' }}>KRATE<span>LINE</span></div>
                    </Link>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <a 
                                key={item.id}
                                href={item.href} 
                                className={`sidebar-link ${isActive ? 'active' : ''}`}
                            >
                                <span className="sidebar-icon"><Icon size={18} /></span> {item.label}
                                {isActive && <div className="active-indicator"></div>}
                            </a>
                        );
                    })}
                </nav>
                <div className="sidebar-footer">
                    <button 
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} /> <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-header glass-header">
                    <div className="admin-header-left">
                        <button 
                            className="admin-menu-toggle" 
                            onClick={() => setSidebarOpen(!isSidebarOpen)}
                        >
                            {isSidebarOpen ? <X /> : <Menu />}
                        </button>
                        <div className="header-page-title">
                            <span className="breadcrumb">Admin /</span>
                            <h2>{navItems.find(item => item.href === pathname)?.label || 'Panel'}</h2>
                        </div>
                    </div>
                    <div className="admin-header-right">
                        <div className="header-actions">
                            <button className="header-icon-btn">
                                <Bell size={20} />
                                <span className="notif-dot"></span>
                            </button>
                            <div className="divider"></div>
                            <div className="admin-user-profile">
                                <div className="user-info">
                                    <span className="user-name">Administrator</span>
                                    <span className="user-role">System Root</span>
                                </div>
                                <div className="user-avatar">
                                    <User size={20} />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="admin-content-wrapper">
                    {children}
                </div>
            </main>

            <style jsx>{`
                .admin-layout {
                    background: #f5f5f5;
                }
                .admin-sidebar {
                    background: #f8f9fa;
                    border-right: 1px solid #e5e7eb;
                }
                .sidebar-link {
                    position: relative;
                    margin: 4px 12px;
                    border-radius: 12px;
                    transition: all 0.2s;
                    color: #1a1a1a;
                }
                .sidebar-link:hover {
                    background: #e5e7eb;
                    color: #1a1a1a;
                }
                .sidebar-link.active {
                    background: rgba(33, 150, 243, 0.1);
                    color: #2196F3;
                }
                .active-indicator {
                    position: absolute;
                    left: -12px;
                    width: 4px;
                    height: 20px;
                    background: #2196F3;
                    border-radius: 0 4px 4px 0;
                }
                .logout-btn {
                    width: calc(100% - 24px);
                    margin: 0 12px;
                    padding: 12px;
                    border-radius: 12px;
                    background: #fee2e2;
                    border: 1px solid #fecaca;
                    color: #dc2626;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s;
                }
                .logout-btn:hover {
                    background: #dc2626;
                    color: #fff;
                    transform: translateY(-2px);
                }
                .glass-header {
                    background: #ffffff;
                    border-bottom: 1px solid #e5e7eb;
                    height: 80px;
                    padding: 0 30px;
                }
                .header-page-title {
                    margin-left: 15px;
                }
                .breadcrumb {
                    font-size: 0.75rem;
                    color: #6b7280;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    display: block;
                    margin-bottom: 2px;
                }
                .header-page-title h2 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin: 0;
                    color: #1a1a1a;
                }
                .header-actions {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                }
                .header-icon-btn {
                    background: none;
                    border: none;
                    color: #6b7280;
                    cursor: pointer;
                    position: relative;
                    padding: 8px;
                    border-radius: 50%;
                    transition: all 0.2s;
                }
                .header-icon-btn:hover {
                    background: #f3f4f6;
                    color: #1a1a1a;
                }
                .notif-dot {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    width: 8px;
                    height: 8px;
                    background: #2196F3;
                    border-radius: 50%;
                    border: 2px solid #ffffff;
                }
                .divider {
                    width: 1px;
                    height: 30px;
                    background: #e5e7eb;
                }
                .user-info {
                    text-align: right;
                }
                .user-name {
                    display: block;
                    font-size: 0.88rem;
                    font-weight: 700;
                    color: #1a1a1a;
                }
                .user-role {
                    display: block;
                    font-size: 0.75rem;
                    color: #6b7280;
                }
                .user-avatar {
                    width: 40px;
                    height: 40px;
                    background: #e3f2fd;
                    border: 1px solid #bbdefb;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #2196F3;
                }
                @media (max-width: 768px) {
                    .glass-header {
                        height: 70px;
                        padding: 0 16px;
                    }
                    .user-info {
                        display: none;
                    }
                    .header-actions {
                        gap: 12px;
                    }
                    .divider {
                        height: 20px;
                    }
                }
            `}</style>
        </div>
    );
}
