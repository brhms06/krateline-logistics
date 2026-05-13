'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    Package, RefreshCw, CheckCircle, PauseCircle, 
    ArrowRight, TrendingUp, Users, MessageSquare,
    PlusCircle, Search, Calendar, Edit, MapPin, User
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        total: 0,
        inTransit: 0,
        delivered: 0,
        onHold: 0
    });
    const [recentShipments, setRecentShipments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const { data: shipments, error } = await supabase
                .from('shipments')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (shipments) {
                setStats({
                    total: shipments.length,
                    inTransit: shipments.filter(s => s.status === 'in-transit').length,
                    delivered: shipments.filter(s => s.status === 'delivered').length,
                    onHold: shipments.filter(s => ['on-hold', 'pending', 'picked-up'].includes(s.status)).length
                });
                setRecentShipments(shipments.slice(0, 6));
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchDashboardData();
    }, [fetchDashboardData]);

    const formatStatus = (status) => {
        const options = {
            'pending': 'Pending',
            'picked-up': 'Picked Up',
            'in-transit': 'In Transit',
            'out-for-delivery': 'Out for Delivery',
            'delivered': 'Delivered',
            'on-hold': 'On Hold',
            'returned': 'Returned',
            'cancelled': 'Cancelled'
        };
        return options[status] || status;
    };

    return (
        <div className="admin-section active">
            <div className="dashboard-welcome">
                <div>
                    <h1 className="welcome-title">
                        Welcome back, Admin
                    </h1>
                    <p className="welcome-subtitle">
                        Monitoring Heritage Freight Cargo operations in real-time.
                    </p>
                </div>
                <div className="dashboard-actions">
                    <Link href="/admin/add-shipment" className="btn-premium">
                        <PlusCircle size={18} /> <span>New Shipment</span>
                    </Link>
                </div>
            </div>

            <div className="admin-stats-grid">
                <div className="admin-stat-card glass-stat">
                    <div className="stat-content">
                        <p className="stat-label">Total Shipments</p>
                        <h3 className="stat-value">{stats.total}</h3>
                        <div className="stat-trend positive">
                            <div className="trend-dot"></div>
                            <span>Live Database</span>
                        </div>
                    </div>
                    <div className="stat-icon-wrapper blue">
                        <Package size={24} />
                    </div>
                </div>
                <div className="admin-stat-card glass-stat">
                    <div className="stat-content">
                        <p className="stat-label">In Transit</p>
                        <h3 className="stat-value">{stats.inTransit}</h3>
                        <div className="stat-trend neutral">
                            <RefreshCw size={12} className="spin" /> 
                            <span>Active Logistics</span>
                        </div>
                    </div>
                    <div className="stat-icon-wrapper yellow">
                        <RefreshCw size={24} />
                    </div>
                </div>
                <div className="admin-stat-card glass-stat">
                    <div className="stat-content">
                        <p className="stat-label">Delivered</p>
                        <h3 className="stat-value">{stats.delivered}</h3>
                        <div className="stat-trend positive">
                            <CheckCircle size={12} /> 
                            <span>Successfully Completed</span>
                        </div>
                    </div>
                    <div className="stat-icon-wrapper green">
                        <CheckCircle size={24} />
                    </div>
                </div>
                <div className="admin-stat-card glass-stat">
                    <div className="stat-content">
                        <p className="stat-label">Hold / Pending</p>
                        <h3 className="stat-value">{stats.onHold}</h3>
                        <div className="stat-trend warning">
                            <PauseCircle size={12} /> 
                            <span>Requires Attention</span>
                        </div>
                    </div>
                    <div className="stat-icon-wrapper red">
                        <PauseCircle size={24} />
                    </div>
                </div>
            </div>

            <div className="dashboard-main-grid">
                <div className="admin-card glass-panel">
                    <div className="admin-card-header">
                        <div className="header-title">
                            <TrendingUp size={18} className="header-icon" />
                            <h3>Recent Activity</h3>
                        </div>
                        <Link href="/admin/shipments" className="view-all-btn">
                            View Registry <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Tracking ID</th>
                                    <th>Route Details</th>
                                    <th>Current Status</th>
                                    <th>Created At</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" className="table-loader">
                                        <div className="premium-loader"></div>
                                        <p>Fetching active shipments...</p>
                                    </td></tr>
                                ) : recentShipments.length > 0 ? (
                                    recentShipments.map(s => (
                                        <tr key={s.tracking_id} className="shipment-row-card">
                                            <td data-label="Shipment ID">
                                                <div className="id-cell">
                                                    <span className="tracking-code">{s.tracking_id}</span>
                                                    <span className="timestamp">{new Date(s.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                </div>
                                            </td>
                                            <td data-label="Route Details">
                                                <div className="route-cell">
                                                    <div className="loc-box">
                                                        <MapPin size={12} className="loc-icon" />
                                                        <span>{s.origin?.split(',')[0]}</span>
                                                    </div>
                                                    <ArrowRight size={12} className="route-arrow" />
                                                    <div className="loc-box">
                                                        <MapPin size={12} className="loc-icon" />
                                                        <span>{s.destination?.split(',')[0]}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td data-label="Status">
                                                <span className={`status-pill ${s.status}`}>
                                                    {formatStatus(s.status)}
                                                </span>
                                            </td>
                                            <td data-label="Sender">
                                                <div className="party">
                                                    <User size={12} /> <span>{s.sender}</span>
                                                </div>
                                            </td>
                                            <td data-label="Actions">
                                                <div className="actions-cell">
                                                    <Link href={`/admin/add-shipment?edit=${s.tracking_id}`} className="action-btn-circle edit" title="Edit Shipment">
                                                        <Edit size={16} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="empty-table-state">
                                            <Package size={48} className="empty-icon" />
                                            <p>No shipment records found in database.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="side-panels">
                    <div className="quick-actions-card glass-panel">
                        <div className="panel-header">
                            <h3>Quick Shortcuts</h3>
                        </div>
                        <div className="shortcuts-modern">
                            <Link href="/admin/add-shipment" className="modern-shortcut">
                                <div className="icon-box"><PlusCircle /></div>
                                <span>Add Record</span>
                            </Link>
                            <Link href="/admin/shipments" className="modern-shortcut">
                                <div className="icon-box"><Search /></div>
                                <span>Registry</span>
                            </Link>
                            <Link href="/admin/messages" className="modern-shortcut">
                                <div className="icon-box"><MessageSquare /></div>
                                <span>Messages</span>
                            </Link>
                            <div className="modern-shortcut disabled">
                                <div className="icon-box"><Users /></div>
                                <span>Customers</span>
                            </div>
                        </div>
                    </div>

                    <div className="health-card glass-panel">
                        <div className="panel-header">
                            <h3>System Intelligence</h3>
                        </div>
                        <div className="intelligence-grid">
                            <div className="intel-item">
                                <div className="intel-info">
                                    <span className="intel-label">Database Cluster</span>
                                    <span className="intel-status">Supabase Cloud</span>
                                </div>
                                <div className="pulse-indicator online"></div>
                            </div>
                            <div className="intel-item">
                                <div className="intel-info">
                                    <span className="intel-label">Edge Network</span>
                                    <span className="intel-status">Vercel Global</span>
                                </div>
                                <div className="pulse-indicator online"></div>
                            </div>
                            <div className="intel-item">
                                <div className="intel-info">
                                    <span className="intel-label">API Gateway</span>
                                    <span className="intel-status">Healthy (24ms)</span>
                                </div>
                                <div className="pulse-indicator online"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .dashboard-welcome {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 40px;
                }
                .welcome-title {
                    font-size: 2.2rem;
                    font-weight: 800;
                    margin: 0 0 8px 0;
                    color: #1a1a1a;
                }
                .welcome-subtitle {
                    color: #6b7280;
                    margin: 0;
                    font-size: 1rem;
                    font-weight: 500;
                }
                .btn-premium {
                    background: #2196F3;
                    color: white;
                    padding: 12px 28px;
                    border-radius: 14px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    text-decoration: none;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 4px 15px rgba(33, 150, 243, 0.3);
                }
                .btn-premium:hover {
                    transform: translateY(-3px) scale(1.02);
                    box-shadow: 0 8px 25px rgba(33, 150, 243, 0.4);
                }

                .glass-stat {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 24px;
                    padding: 24px;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    transition: all 0.3s ease;
                }
                .glass-stat:hover {
                    background: #f8f9fa;
                    border-color: #2196F3;
                    transform: translateY(-5px);
                }
                .stat-label {
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 1.5px;
                    color: #6b7280;
                    font-weight: 700;
                    margin: 0 0 10px 0;
                }
                .stat-value {
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin: 0 0 12px 0;
                    color: #1a1a1a;
                }
                .stat-trend {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    padding: 4px 12px;
                    background: #f3f4f6;
                    border-radius: 20px;
                    width: fit-content;
                }
                .stat-trend.positive { color: #10b981; }
                .stat-trend.neutral { color: #3b82f6; }
                .stat-trend.warning { color: #f59e0b; }
                .trend-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: currentColor;
                }
                .stat-icon-wrapper {
                    width: 50px;
                    height: 50px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }
                .stat-icon-wrapper.blue { background: #e3f2fd; color: #2196F3; }
                .stat-icon-wrapper.yellow { background: #fef3c7; color: #f59e0b; }
                .stat-icon-wrapper.green { background: #d1fae5; color: #10b981; }
                .stat-icon-wrapper.red { background: #fee2e2; color: #ef4444; }

                .dashboard-main-grid {
                    display: grid;
                    grid-template-columns: 1fr 350px;
                    gap: 30px;
                    margin-top: 40px;
                }
                .glass-panel {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 24px;
                    padding: 30px;
                }
                .header-title {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .header-icon { color: #2196F3; }
                .view-all-btn {
                    color: #2196F3;
                    font-size: 0.85rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 16px;
                    background: #e3f2fd;
                    border-radius: 10px;
                    transition: all 0.2s;
                }
                .view-all-btn:hover { background: #bbdefb; transform: translateX(3px); }

                .admin-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                }
                .admin-table th {
                    padding: 15px;
                    text-align: left;
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    color: #6b7280;
                    font-weight: 700;
                    background: #f8f9fa;
                    border-bottom: 1px solid #e5e7eb;
                }
                .admin-table td {
                    padding: 15px;
                    background: #ffffff;
                    vertical-align: middle;
                    border-bottom: 1px solid #e5e7eb;
                }
                .admin-table tr:nth-child(even) td {
                    background: #fafafa;
                }
                .admin-table tr:hover td {
                    background: #f3f4f6;
                }
                
                .id-cell { display: flex; flex-direction: column; gap: 4px; }
                .tracking-code {
                    font-family: 'monospace';
                    font-weight: 700;
                    color: #1a1a1a;
                    background: #f3f4f6;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.85rem;
                    display: inline-block;
                }
                .timestamp {
                    font-size: 0.75rem;
                    color: #6b7280;
                }
                .route-cell { display: flex; align-items: center; gap: 8px; }
                .loc-box {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 0.85rem;
                    color: #1a1a1a;
                    font-weight: 500;
                }
                .loc-icon { color: #6b7280; }
                .route-arrow { color: #6b7280; }
                .status-pill {
                    padding: 6px 14px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    display: inline-block;
                }
                .status-pill.pending { background: #f3f4f6; color: #6b7280; }
                .status-pill.delivered { background: #d1fae5; color: #10b981; }
                .status-pill.in-transit { background: #e3f2fd; color: #2196F3; }
                .status-pill.on-hold { background: #fee2e2; color: #ef4444; }
                .status-pill.picked-up { background: #fef3c7; color: #f59e0b; }

                .party { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: #1a1a1a; font-weight: 500; }
                .party svg { color: #6b7280; }
                .actions-cell { display: flex; align-items: center; }
                .action-btn-circle {
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    background: #e3f2fd;
                    color: #2196F3;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                    text-decoration: none;
                }
                .action-btn-circle:hover { background: #2196F3; color: white; transform: scale(1.1); }

                .side-panels { display: flex; flex-direction: column; gap: 30px; }
                .panel-header h3 { font-size: 1.1rem; font-weight: 700; margin: 0 0 20px 0; color: #1a1a1a; }
                .shortcuts-modern {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                }
                .modern-shortcut {
                    background: #f8f9fa;
                    border: 1px solid #e5e7eb;
                    border-radius: 18px;
                    padding: 20px 10px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 12px;
                    text-decoration: none;
                    transition: all 0.3s ease;
                    color: #1a1a1a;
                }
                .modern-shortcut:hover {
                    background: #e3f2fd;
                    border-color: #2196F3;
                    transform: translateY(-3px);
                }
                .icon-box {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: #e5e7eb;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #1a1a1a;
                }
                .modern-shortcut:hover .icon-box { background: #2196F3; color: white; }
                .modern-shortcut span { font-size: 0.8rem; font-weight: 600; color: #6b7280; }
                .modern-shortcut:hover span { color: #2196F3; }
                .modern-shortcut.disabled { opacity: 0.4; cursor: not-allowed; }

                .intelligence-grid { display: flex; flex-direction: column; gap: 15px; }
                .intel-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #f8f9fa;
                    border-radius: 14px;
                }
                .intel-info { display: flex; flex-direction: column; gap: 2px; }
                .intel-label { font-size: 0.7rem; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
                .intel-status { font-size: 0.85rem; font-weight: 600; color: #1a1a1a; }
                .pulse-indicator {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    position: relative;
                }
                .pulse-indicator.online { background: #10b981; }
                .pulse-indicator.online::after {
                    content: '';
                    position: absolute;
                    inset: -4px;
                    border-radius: 50%;
                    border: 2px solid #10b981;
                    animation: pulse 2s infinite;
                }
                @keyframes pulse { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(2.5); opacity: 0; } }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .spin { animation: spin 3s linear infinite; }

                .table-loader { text-align: center; padding: 60px 0; }
                .premium-loader {
                    width: 30px;
                    height: 30px;
                    border: 3px solid rgba(33, 150, 243, 0.1);
                    border-top-color: #2196F3;
                    border-radius: 50%;
                    margin: 0 auto 15px;
                    animation: spin 0.8s linear infinite;
                }
                .empty-table-state { text-align: center; padding: 60px 0; color: #6b7280; }
                .empty-icon { opacity: 0.3; margin-bottom: 15px; color: #9ca3af; }

                @media (max-width: 1200px) {
                    .dashboard-main-grid { grid-template-columns: 1fr; }
                    .side-panels { flex-direction: row; }
                    .side-panels > div { flex: 1; }
                }
                @media (max-width: 768px) {
                    .side-panels { flex-direction: column; }
                    .dashboard-welcome { flex-direction: column; align-items: flex-start; gap: 20px; }
                }
            `}</style>
        </div>
    );
}
