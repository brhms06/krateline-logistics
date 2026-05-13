'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    ClipboardList, Edit, Trash2, Package, 
    Search, X, MapPin, Eye, PlusCircle,
    Truck, User, RefreshCw, ChevronLeft, ChevronRight,
    SlidersHorizontal, XCircle
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import Link from 'next/link';
import ConfirmModal from '@/components/ConfirmModal';

const ITEMS_PER_PAGE = 15;

export default function AdminShipments() {
    const showToast = useToast();
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    
    const [currentPage, setCurrentPage] = useState(1);
    
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [currentShipment, setCurrentShipment] = useState(null);
    
    const [modalStatus, setModalStatus] = useState('');
    const [modalEvent, setModalEvent] = useState('');
    const [modalLocation, setModalLocation] = useState('');

    const filteredShipments = useMemo(() => {
        let result = [...shipments];
        
        if (filterStatus !== 'all') {
            result = result.filter(s => s.status === filterStatus);
        }
        
        if (filterType !== 'all') {
            result = result.filter(s => s.type === filterType);
        }
        
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            result = result.filter(s =>
                s.tracking_id.toLowerCase().includes(q) ||
                (s.sender && s.sender.toLowerCase().includes(q)) ||
                (s.receiver && s.receiver.toLowerCase().includes(q)) ||
                (s.origin && s.origin.toLowerCase().includes(q)) ||
                (s.destination && s.destination.toLowerCase().includes(q)) ||
                (s.type && s.type.toLowerCase().includes(q)) ||
                (s.carrier && s.carrier.toLowerCase().includes(q))
            );
        }
        
        return result;
    }, [shipments, filterStatus, filterType, searchTerm]);

    const paginatedShipments = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredShipments.slice(startIndex, endIndex);
    }, [filteredShipments, currentPage]);

    const totalPages = Math.ceil(filteredShipments.length / ITEMS_PER_PAGE);
    const startItem = filteredShipments.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, filteredShipments.length);

    const fetchShipments = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('shipments')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            showToast('Error fetching shipments: ' + error.message, 'error');
        } else {
            setShipments(data || []);
        }
        setLoading(false);
    }, [showToast]);

    useEffect(() => {
        fetchShipments();
    }, [fetchShipments]);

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

    const handleDelete = async () => {
        if (!deleteTarget) return;
        
        setIsDeleting(true);
        const { error } = await supabase.from('shipments').delete().eq('tracking_id', deleteTarget.tracking_id);
        
        if (error) {
            showToast('Error: ' + error.message, 'error');
        } else {
            showToast('Shipment deleted successfully.', 'success');
            setIsDeleteModalOpen(false);
            setDeleteTarget(null);
            fetchShipments();
        }
        setIsDeleting(false);
    };

    const openDeleteModal = (s) => {
        setDeleteTarget(s);
        setIsDeleteModalOpen(true);
    };

    const openStatusModal = (s) => {
        setCurrentShipment(s);
        setModalStatus(s.status);
        setModalEvent('');
        setModalLocation('');
        setIsStatusModalOpen(true);
    };

    const openDetailModal = (s) => {
        setCurrentShipment(s);
        setIsDetailModalOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (!currentShipment) return;

        const timeline = currentShipment.timeline || [];
        const now = new Date();
        const suggestions = {
            'pending': 'Shipment created - Awaiting pickup',
            'picked-up': 'Package picked up from sender',
            'in-transit': 'Shipment in transit',
            'out-for-delivery': 'Package out for delivery',
            'delivered': 'Package delivered successfully',
            'on-hold': 'Shipment placed on hold',
            'returned': 'Package returned to sender',
            'cancelled': 'Shipment cancelled'
        };

        const newEvent = {
            date: now.toISOString().split('T')[0],
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
            event: modalEvent || suggestions[modalStatus] || `Status changed to ${formatStatus(modalStatus)}`,
            location: modalLocation || ''
        };

        const updatedTimeline = [newEvent, ...timeline];

        const { error } = await supabase
            .from('shipments')
            .update({ status: modalStatus, timeline: updatedTimeline })
            .eq('tracking_id', currentShipment.tracking_id);

        if (error) {
            showToast('Error: ' + error.message, 'error');
        } else {
            showToast(`Status updated for ${currentShipment.tracking_id}`, 'success');
            setIsStatusModalOpen(false);
            fetchShipments();
        }
    };

    const clearAllFilters = () => {
        setFilterStatus('all');
        setFilterType('all');
        setSearchTerm('');
    };

    const hasActiveFilters = filterStatus !== 'all' || filterType !== 'all' || searchTerm !== '';

    return (
        <div className="admin-section active">
            <div className="admin-view-header glass-header">
                <div className="header-left">
                    <div className="title-area">
                        <div className="title-icon-box">
                            <Package size={24} />
                        </div>
                        <div>
                            <h1>Shipment Registry</h1>
                            <p>Manage and monitor all freight movements</p>
                        </div>
                    </div>
                </div>
                <div className="header-right">
                    <Link href="/admin/add-shipment" className="btn-add-record">
                        <PlusCircle size={18} /> <span>New Shipment</span>
                    </Link>
                </div>
            </div>

            <div className="filter-panel glass-panel">
                <div className="search-box">
                    <Search size={18} className="search-icon" />
                    <input 
                        type="text" 
                        placeholder="Search by Tracking ID, Name, City, Carrier..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <button className="search-clear" onClick={() => setSearchTerm('')}>
                            <X size={16} />
                        </button>
                    )}
                </div>
                <div className="filter-group">
                    <div className="select-wrapper">
                        <SlidersHorizontal size={16} className="select-icon" />
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="picked-up">Picked Up</option>
                            <option value="in-transit">In Transit</option>
                            <option value="out-for-delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="on-hold">On Hold</option>
                            <option value="returned">Returned</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div className="select-wrapper">
                        <Truck size={16} className="select-icon" />
                        <select 
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                        >
                            <option value="all">All Types</option>
                            <option value="Air Freight">Air Freight</option>
                            <option value="Sea Freight">Sea Freight</option>
                            <option value="Land Transport">Land Transport</option>
                            <option value="Express Courier">Express Courier</option>
                        </select>
                    </div>
                    {hasActiveFilters && (
                        <button className="btn-clear-filters" onClick={clearAllFilters} title="Clear all filters">
                            <XCircle size={18} />
                            <span>Clear</span>
                        </button>
                    )}
                    <button className="btn-refresh" onClick={fetchShipments} title="Refresh Data">
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                </div>
            </div>

            <div className="results-info">
                <div className="results-count">
                    <span className="count-badge">{filteredShipments.length}</span>
                    <span className="count-label">
                        {filteredShipments.length === shipments.length 
                            ? 'Total Shipments' 
                            : `of ${shipments.length} Shipments`
                        }
                    </span>
                </div>
                {hasActiveFilters && (
                    <div className="active-filters">
                        {filterStatus !== 'all' && (
                            <span className="filter-chip">
                                Status: {formatStatus(filterStatus)}
                                <button onClick={() => setFilterStatus('all')}><X size={12} /></button>
                            </span>
                        )}
                        {filterType !== 'all' && (
                            <span className="filter-chip">
                                Type: {filterType}
                                <button onClick={() => setFilterType('all')}><X size={12} /></button>
                            </span>
                        )}
                        {searchTerm && (
                            <span className="filter-chip">
                                Search: &quot;{searchTerm}&quot;
                                <button onClick={() => setSearchTerm('')}><X size={12} /></button>
                            </span>
                        )}
                    </div>
                )}
            </div>

            <div className="table-container glass-panel">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Shipment ID</th>
                            <th>Service Details</th>
                            <th>Origin / Destination</th>
                            <th>Status</th>
                            <th>Parties</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="table-loader">
                                    <div className="premium-loader"></div>
                                    <p>Synchronizing registry...</p>
                                </td>
                            </tr>
                        ) : paginatedShipments.length > 0 ? (
                            paginatedShipments.map(s => (
                                <tr key={s.tracking_id} className="shipment-row-card">
                                    <td data-label="Shipment ID">
                                        <div className="id-cell">
                                            <span className="tracking-code">{s.tracking_id}</span>
                                            <span className="timestamp">{new Date(s.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        </div>
                                    </td>
                                    <td data-label="Service Details">
                                        <div className="service-cell">
                                            <span className="service-tag">{s.type || 'General'}</span>
                                            <span className="mode-label">{s.shipment_mode || 'Standard'}</span>
                                        </div>
                                    </td>
                                    <td data-label="Origin / Destination">
                                        <div className="route-cell">
                                            <div className="loc-box">
                                                <MapPin size={12} className="loc-icon" />
                                                <span>{s.origin?.split(',')[0]}</span>
                                            </div>
                                            <span className="route-arrow">→</span>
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
                                    <td data-label="Parties">
                                        <div className="parties-cell">
                                            <div className="party">
                                                <User size={12} /> <span>{s.sender}</span>
                                            </div>
                                            <div className="party">
                                                <User size={12} /> <span>{s.receiver}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td data-label="Actions">
                                        <div className="actions-cell">
                                            <button className="action-btn-circle view" title="View Details" onClick={() => openDetailModal(s)}>
                                                <Eye size={18} />
                                            </button>
                                            <button className="action-btn-circle status" title="Update Status" onClick={() => openStatusModal(s)}>
                                                <ClipboardList size={18} />
                                            </button>
                                            <Link href={`/admin/add-shipment?edit=${s.tracking_id}`} className="action-btn-circle edit" title="Edit Full Record">
                                                <Edit size={18} />
                                            </Link>
                                            <button className="action-btn-circle delete" title="Delete Permanent" onClick={() => openDeleteModal(s)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="empty-state">
                                    <Package size={64} className="empty-icon" />
                                    <h3>No Records Found</h3>
                                    <p>{hasActiveFilters ? 'No shipments match your current filters.' : 'No shipment records found in database.'}</p>
                                    {hasActiveFilters && (
                                        <button className="btn-clear-empty" onClick={clearAllFilters}>
                                            Clear All Filters
                                        </button>
                                    )}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {totalPages > 1 && (
                    <div className="pagination-wrapper">
                        <div className="pagination-info">
                            Showing {startItem}-{endItem} of {filteredShipments.length}
                        </div>
                        <div className="pagination-controls">
                            <button 
                                className="pagination-btn" 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft size={18} />
                            </button>
                            
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) {
                                    pageNum = i + 1;
                                } else if (currentPage <= 3) {
                                    pageNum = i + 1;
                                } else if (currentPage >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i;
                                } else {
                                    pageNum = currentPage - 2 + i;
                                }
                                
                                return (
                                    <button
                                        key={pageNum}
                                        className={`pagination-btn page-num ${currentPage === pageNum ? 'active' : ''}`}
                                        onClick={() => setCurrentPage(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                            
                            <button 
                                className="pagination-btn" 
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                title="Delete Shipment"
                message="Are you sure you want to permanently delete this shipment? This action cannot be undone."
                details={deleteTarget?.tracking_id}
                confirmText="Delete Shipment"
                cancelText="Cancel"
                type="danger"
                onConfirm={handleDelete}
                onCancel={() => {
                    setIsDeleteModalOpen(false);
                    setDeleteTarget(null);
                }}
                isLoading={isDeleting}
            />

            {isStatusModalOpen && (
                <div className="admin-modal show">
                    <div className="admin-modal-content glass-modal" style={{ maxWidth: '450px' }}>
                        <div className="admin-modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <ClipboardList size={20} color="var(--accent)" />
                                <h3>Status Update</h3>
                            </div>
                            <button className="admin-modal-close" onClick={() => setIsStatusModalOpen(false)}><X size={20} /></button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="modal-tracking-box">
                                <span>TRACKING NUMBER</span>
                                <h4>{currentShipment?.tracking_id}</h4>
                            </div>

                            <div className="form-group">
                                <label>Current Location</label>
                                <div className="input-with-icon">
                                    <MapPin size={16} />
                                    <input 
                                        type="text" 
                                        placeholder="e.g., Distribution Center, London" 
                                        value={modalLocation}
                                        onChange={(e) => setModalLocation(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>New Shipment Status</label>
                                <select 
                                    className="admin-select-modal" 
                                    value={modalStatus}
                                    onChange={(e) => setModalStatus(e.target.value)}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="picked-up">Picked Up</option>
                                    <option value="in-transit">In Transit</option>
                                    <option value="out-for-delivery">Out for Delivery</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="on-hold">On Hold</option>
                                    <option value="returned">Returned</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label>Event Description (Optional)</label>
                                <textarea 
                                    placeholder="Brief description of the update..." 
                                    value={modalEvent}
                                    onChange={(e) => setModalEvent(e.target.value)}
                                    style={{ height: '80px', resize: 'none' }}
                                />
                            </div>

                            <div style={{ marginTop: '30px', display: 'flex', gap: '12px' }}>
                                <button className="btn btn-primary" style={{ flex: 1, height: '48px', justifyContent: 'center' }} onClick={handleUpdateStatus}>
                                    Apply Status
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0 20px' }} onClick={() => setIsStatusModalOpen(false)}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isDetailModalOpen && currentShipment && (
                <div className="admin-modal show">
                    <div className="admin-modal-content glass-modal detail-modal">
                        <div className="admin-modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Eye size={20} color="var(--accent)" />
                                <h3>Full Record: {currentShipment.tracking_id}</h3>
                            </div>
                            <button className="admin-modal-close" onClick={() => setIsDetailModalOpen(false)}><X size={20} /></button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="detail-grid">
                                <div className="detail-col">
                                    <section className="detail-section-glass">
                                        <div className="section-title"><Package size={14} /> Core Information</div>
                                        <div className="info-item"><span>Current Status:</span> <strong className={`status-badge ${currentShipment.status}`}>{formatStatus(currentShipment.status)}</strong></div>
                                        <div className="info-item"><span>Shipment Type:</span> <strong>{currentShipment.type || 'N/A'}</strong></div>
                                        <div className="info-item"><span>Service Mode:</span> <strong>{currentShipment.shipment_mode || 'N/A'}</strong></div>
                                        <div className="info-item"><span>Carrier:</span> <strong>{currentShipment.carrier || 'Internal'}</strong></div>
                                        <div className="info-item"><span>Reference No:</span> <strong>{currentShipment.carrier_ref_no || 'None'}</strong></div>
                                    </section>

                                    <section className="detail-section-glass">
                                        <div className="section-title"><User size={14} /> Party Information</div>
                                        <div className="party-box sender">
                                            <div className="party-label">SENDER</div>
                                            <h4>{currentShipment.sender}</h4>
                                            <p>{currentShipment.sender_email}</p>
                                            <p>{currentShipment.sender_number}</p>
                                            <div className="party-location"><MapPin size={12} /> {currentShipment.origin}</div>
                                        </div>
                                        <div className="party-box receiver">
                                            <div className="party-label">RECEIVER</div>
                                            <h4>{currentShipment.receiver}</h4>
                                            <p>{currentShipment.receiver_email}</p>
                                            <p>{currentShipment.receiver_number}</p>
                                            <div className="party-location"><MapPin size={12} /> {currentShipment.destination}</div>
                                        </div>
                                    </section>
                                </div>

                                <div className="detail-col">
                                    <section className="detail-section-glass">
                                        <div className="section-title"><Package size={14} /> Inventory Breakdown</div>
                                        {currentShipment.packages && currentShipment.packages.length > 0 ? (
                                            <div className="pkg-list">
                                                {currentShipment.packages.map((p, i) => (
                                                    <div key={i} className="pkg-item">
                                                        <div className="pkg-main">{p.qty}x {p.type} - {p.description || 'General Cargo'}</div>
                                                        <div className="pkg-dims">
                                                            {p.length}×{p.width}×{p.height} cm • {p.weight} kg
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="empty-text">No package breakdown available.</p>
                                        )}
                                    </section>

                                    <section className="detail-section-glass">
                                        <div className="section-title"><ClipboardList size={14} /> Tracking Timeline</div>
                                        {currentShipment.timeline && currentShipment.timeline.length > 0 ? (
                                            <div className="detail-timeline-custom">
                                                {currentShipment.timeline.map((t, i) => (
                                                    <div key={i} className="timeline-entry">
                                                        <div className="entry-dot"></div>
                                                        <div className="entry-body">
                                                            <div className="entry-meta">{t.date} • {t.time}</div>
                                                            <div className="entry-event">{t.event}</div>
                                                            {t.location && <div className="entry-loc"><MapPin size={10} /> {t.location}</div>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="empty-text">Timeline has not been initiated.</p>
                                        )}
                                    </section>

                                    {currentShipment.comments && (
                                        <section className="detail-section-glass">
                                            <div className="section-title">Administrative Notes</div>
                                            <div className="notes-box">{currentShipment.comments}</div>
                                        </section>
                                    )}
                                </div>
                            </div>
                            
                            <div className="detail-footer">
                                <Link href={`/admin/add-shipment?edit=${currentShipment.tracking_id}`} className="btn-edit-full">
                                    <Edit size={16} /> Edit Complete Record
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .admin-section {
                    padding: 20px;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .admin-view-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px 25px;
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 16px;
                    margin-bottom: 20px;
                }

                .header-left { display: flex; align-items: center; gap: 20px; }
                .title-icon-box {
                    width: 50px; height: 50px;
                    background: #e3f2fd;
                    border-radius: 12px;
                    display: flex; align-items: center; justify-content: center;
                    color: #2196F3;
                }
                .title-area h1 { margin: 0; font-size: 1.5rem; color: #1a1a1a; }
                .title-area p { margin: 5px 0 0 0; font-size: 0.9rem; color: #6b7280; }

                .header-right { display: flex; gap: 15px; }
                .btn-add-record {
                    background: #2196F3;
                    color: #fff;
                    padding: 12px 24px;
                    border-radius: 12px;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    text-decoration: none;
                    transition: all 0.2s;
                }
                .btn-add-record:hover { background: #1976D2; transform: translateY(-2px); }

                .glass-panel {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 16px;
                }

                .filter-panel {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px;
                    margin-bottom: 20px;
                    gap: 20px;
                    flex-wrap: wrap;
                }

                .search-box {
                    position: relative;
                    flex: 1;
                    min-width: 280px;
                    max-width: 400px;
                }

                .search-icon {
                    position: absolute;
                    left: 14px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #9ca3af;
                    pointer-events: none;
                }

                .search-box input {
                    width: 100%;
                    background: #f9fafb;
                    border: 1px solid #d1d5db;
                    color: #1a1a1a;
                    padding: 12px 40px 12px 42px;
                    border-radius: 10px;
                    font-size: 0.95rem;
                    outline: none;
                    transition: all 0.3s;
                }

                .search-box input:focus {
                    border-color: #2196F3;
                    background: #ffffff;
                    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
                }

                .search-clear {
                    position: absolute;
                    right: 10px;
                    top: 50%;
                    transform: translateY(-50%);
                    background: #f3f4f6;
                    border: none;
                    color: #9ca3af;
                    width: 24px;
                    height: 24px;
                    border-radius: 6px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }

                .search-clear:hover {
                    background: #fee2e2;
                    color: #ef4444;
                }

                .filter-group {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .select-wrapper {
                    position: relative;
                }

                .select-icon {
                    position: absolute;
                    left: 14px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-muted);
                    pointer-events: none;
                }

                .select-wrapper select {
                    background: #f9fafb;
                    border: 1px solid #d1d5db;
                    color: #1a1a1a;
                    padding: 12px 35px 12px 40px;
                    border-radius: 10px;
                    font-size: 0.95rem;
                    appearance: none;
                    outline: none;
                    cursor: pointer;
                    transition: all 0.3s;
                    min-width: 140px;
                }

                .select-wrapper select:focus { border-color: #2196F3; }
                .select-wrapper select option { background: #ffffff; color: #1a1a1a; }

                .btn-clear-filters {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: #fee2e2;
                    border: 1px solid #fecaca;
                    color: #dc2626;
                    padding: 10px 16px;
                    border-radius: 10px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-clear-filters:hover {
                    background: #fecaca;
                }

                .btn-refresh {
                    background: #f3f4f6;
                    border: 1px solid #e5e7eb;
                    color: #6b7280;
                    width: 44px;
                    height: 44px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-refresh:hover {
                    color: #2196F3;
                    border-color: #2196F3;
                    background: #e3f2fd;
                }

                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }

                .results-info {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 16px;
                    flex-wrap: wrap;
                    gap: 12px;
                }

                .results-count {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .count-badge {
                    background: #2196F3;
                    color: #fff;
                    font-size: 0.85rem;
                    font-weight: 700;
                    padding: 6px 14px;
                    border-radius: 20px;
                }

                .count-label {
                    color: #6b7280;
                    font-size: 0.9rem;
                }

                .active-filters {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .filter-chip {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: #f3f4f6;
                    border: 1px solid #e5e7eb;
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    color: #374151;
                }

                .filter-chip button {
                    background: none;
                    border: none;
                    color: #9ca3af;
                    cursor: pointer;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    transition: color 0.2s;
                }

                .filter-chip button:hover {
                    color: #ef4444;
                }

                .table-container {
                    padding: 0;
                    overflow: hidden;
                    overflow-x: auto;
                }

                .admin-table {
                    width: 100%;
                    border-collapse: collapse;
                    text-align: left;
                }

                .admin-table th {
                    background: #f8f9fa;
                    color: #6b7280;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    padding: 16px 20px;
                    border-bottom: 1px solid #e5e7eb;
                }

                .admin-table td {
                    padding: 20px;
                    border-bottom: 1px solid #e5e7eb;
                    vertical-align: middle;
                }

                .shipment-row-card {
                    transition: background 0.2s;
                }

                .shipment-row-card:nth-child(even) {
                    background: #fafafa;
                }

                .shipment-row-card:hover {
                    background: #f3f4f6;
                }

                .id-cell { display: flex; flex-direction: column; }
                .tracking-code { font-weight: 700; color: #1a1a1a; font-size: 0.95rem; }
                .timestamp { font-size: 0.75rem; color: #6b7280; margin-top: 4px; }

                .service-cell { display: flex; flex-direction: column; gap: 6px; }
                .service-tag {
                    font-size: 0.7rem;
                    font-weight: 800;
                    background: #f3f4f6;
                    color: #1a1a1a;
                    padding: 4px 8px;
                    border-radius: 6px;
                    width: fit-content;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .mode-label { font-size: 0.8rem; color: #2196F3; font-weight: 600; }

                .route-cell { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; color: #1a1a1a; }
                .loc-box { display: flex; align-items: center; gap: 6px; }
                .loc-icon { color: #9ca3af; }
                .route-arrow { color: #9ca3af; font-size: 0.75rem; }

                .status-pill {
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                    display: inline-block;
                }
                .status-pill.pending { background: #fef3c7; color: #f59e0b; border: 1px solid #fcd34d; }
                .status-pill.picked-up { background: #e3f2fd; color: #2196F3; border: 1px solid #bbdefb; }
                .status-pill.in-transit { background: #e9d5ff; color: #9333ea; border: 1px solid #d8b4fe; }
                .status-pill.out-for-delivery { background: #fed7aa; color: #ea580c; border: 1px solid #fdba74; }
                .status-pill.delivered { background: #d1fae5; color: #10b981; border: 1px solid #6ee7b7; }
                .status-pill.on-hold { background: #fee2e2; color: #ef4444; border: 1px solid #fca5a5; }
                .status-pill.returned { background: #f3f4f6; color: #6b7280; border: 1px solid #e5e7eb; }
                .status-pill.cancelled { background: #f9fafb; color: #9ca3af; border: 1px solid #e5e7eb; }

                .parties-cell { display: flex; flex-direction: column; gap: 8px; }
                .party { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: #6b7280; }
                .party span { color: #1a1a1a; }

                .actions-cell {
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 8px;
                }

                .action-btn-circle {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    border: 1px solid #e5e7eb;
                    background: #ffffff;
                    color: #6b7280;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    text-decoration: none;
                }

                .action-btn-circle:hover {
                    border-color: #2196F3;
                    color: #2196F3;
                    background: #e3f2fd;
                }

                .action-btn-circle.delete:hover {
                    border-color: #ef4444;
                    color: #ef4444;
                    background: #fee2e2;
                }

                .empty-state { text-align: center; padding: 60px 20px !important; }
                .empty-icon { color: #d1d5db; margin-bottom: 20px; }
                .empty-state h3 { color: #1a1a1a; margin: 0 0 10px 0; font-size: 1.2rem; }
                .empty-state p { color: #6b7280; margin: 0; }

                .btn-clear-empty {
                    margin-top: 20px;
                    background: #e3f2fd;
                    border: 1px solid #bbdefb;
                    color: #2196F3;
                    padding: 10px 20px;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-clear-empty:hover {
                    background: #bbdefb;
                }

                .table-loader { text-align: center; padding: 60px 20px !important; }
                .premium-loader {
                    width: 40px; height: 40px;
                    border: 3px solid rgba(33,150,243,0.1);
                    border-top: 3px solid #2196F3;
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    animation: spin 1s linear infinite;
                }

                .pagination-wrapper {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 16px 20px;
                    border-top: 1px solid #e5e7eb;
                    background: #f8f9fa;
                }

                .pagination-info {
                    color: #6b7280;
                    font-size: 0.85rem;
                }

                .pagination-controls {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .pagination-btn {
                    min-width: 36px;
                    height: 36px;
                    border-radius: 8px;
                    border: 1px solid #e5e7eb;
                    background: #ffffff;
                    color: #1a1a1a;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .pagination-btn:hover:not(:disabled) {
                    border-color: #2196F3;
                    color: #2196F3;
                }

                .pagination-btn:disabled {
                    opacity: 0.3;
                    cursor: not-allowed;
                }

                .pagination-btn.page-num.active {
                    background: #2196F3;
                    border-color: #2196F3;
                    color: #fff;
                }

                .admin-modal {
                    position: fixed;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.5);
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s;
                }
                .admin-modal.show { opacity: 1; visibility: visible; }
                .glass-modal {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 20px;
                    width: 100%;
                    max-width: 900px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 25px 50px rgba(0,0,0,0.15);
                }
                .detail-modal { max-width: 95%; }
                .admin-modal-header {
                    padding: 20px 25px;
                    border-bottom: 1px solid #e5e7eb;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .admin-modal-header h3 { margin: 0; font-size: 1.1rem; color: #1a1a1a; }
                .admin-modal-close {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    border: 1px solid #e5e7eb;
                    background: #fff;
                    color: #6b7280;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .admin-modal-close:hover { background: #fee2e2; color: #ef4444; border-color: #ef4444; }
                .admin-modal-body { padding: 25px; }

                .modal-tracking-box {
                    background: #f8f9fa;
                    border-radius: 12px;
                    padding: 16px 20px;
                    margin-bottom: 24px;
                }
                .modal-tracking-box span { font-size: 0.7rem; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; }
                .modal-tracking-box h4 { margin: 8px 0 0 0; font-size: 1.2rem; color: #1a1a1a; }

                .form-group { margin-bottom: 20px; }
                .form-group label { display: block; font-size: 0.75rem; font-weight: 700; color: #6b7280; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
                .input-with-icon { position: relative; }
                .input-with-icon svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
                .input-with-icon input { width: 100%; height: 48px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 0 16px; color: #1a1a1a; font-size: 0.95rem; outline: none; transition: all 0.3s; }
                .input-with-icon input:focus { border-color: #2196F3; background: #fff; box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1); }
                .input-with-icon input.has-icon { padding-left: 44px; }

                .admin-select-modal {
                    width: 100%;
                    height: 48px;
                    background: #f9fafb;
                    border: 1px solid #e5e7eb;
                    border-radius: 10px;
                    padding: 0 16px;
                    color: #1a1a1a;
                    font-size: 0.95rem;
                    outline: none;
                    cursor: pointer;
                }
                .admin-select-modal:focus { border-color: #2196F3; }

                textarea {
                    width: 100%;
                    background: #f9fafb;
                    border: 1px solid #e5e7eb;
                    border-radius: 10px;
                    padding: 12px 16px;
                    color: #1a1a1a;
                    font-size: 0.95rem;
                    outline: none;
                    transition: all 0.3s;
                }
                textarea:focus { border-color: #2196F3; background: #fff; }

                .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
                .detail-col { display: flex; flex-direction: column; gap: 20px; }

                .detail-section-glass {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    border-radius: 16px;
                    padding: 20px;
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    color: var(--accent);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 16px;
                    padding-bottom: 12px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }

                .info-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.03);
                    font-size: 0.85rem;
                }
                .info-item:last-child { border-bottom: none; }
                .info-item span { color: #9ca3af; }
                .info-item strong { color: #fff; font-weight: 600; }

                .status-badge {
                    padding: 4px 10px;
                    border-radius: 20px;
                    font-size: 0.7rem;
                    font-weight: 700;
                    text-transform: uppercase;
                }
                .status-badge.pending { background: #fef3c7; color: #f59e0b; }
                .status-badge.picked-up { background: #e3f2fd; color: #2196F3; }
                .status-badge.in-transit { background: #e9d5ff; color: #9333ea; }
                .status-badge.out-for-delivery { background: #fed7aa; color: #ea580c; }
                .status-badge.delivered { background: #d1fae5; color: #10b981; }
                .status-badge.on-hold { background: #fee2e2; color: #ef4444; }
                .status-badge.returned { background: #f3f4f6; color: #6b7280; }
                .status-badge.cancelled { background: #f9fafb; color: #9ca3af; }

                .party-box {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    border-radius: 12px;
                    padding: 16px;
                    margin-bottom: 12px;
                }
                .party-label {
                    font-size: 0.6rem;
                    font-weight: 800;
                    color: var(--accent);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 8px;
                }
                .party-box h4 { margin: 0; font-size: 0.95rem; color: #fff; }
                .party-box p { margin: 4px 0 0 0; font-size: 0.8rem; color: #9ca3af; }
                .party-location {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    margin-top: 10px;
                    padding-top: 10px;
                    border-top: 1px solid rgba(255, 255, 255, 0.05);
                    font-size: 0.8rem;
                    color: #9ca3af;
                }

                .pkg-list { display: flex; flex-direction: column; gap: 12px; }
                .pkg-item {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                    padding: 12px;
                }
                .pkg-main { font-size: 0.85rem; color: #fff; font-weight: 600; }
                .pkg-dims { font-size: 0.75rem; color: #9ca3af; margin-top: 4px; }

                .detail-timeline-custom { display: flex; flex-direction: column; gap: 16px; }
                .timeline-entry {
                    display: flex;
                    gap: 16px;
                    position: relative;
                }
                .timeline-entry:not(:last-child)::before {
                    content: '';
                    position: absolute;
                    left: 5px;
                    top: 20px;
                    bottom: -16px;
                    width: 2px;
                    background: rgba(255, 255, 255, 0.1);
                }
                .entry-dot {
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                    background: var(--accent);
                    flex-shrink: 0;
                    margin-top: 4px;
                }
                .entry-body { flex: 1; }
                .entry-meta { font-size: 0.7rem; color: #9ca3af; margin-bottom: 4px; }
                .entry-event { font-size: 0.85rem; color: #fff; font-weight: 600; }
                .entry-loc { display: flex; align-items: center; gap: 4px; font-size: 0.75rem; color: #9ca3af; margin-top: 4px; }

                .notes-box {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                    padding: 12px;
                    font-size: 0.85rem;
                    color: #9ca3af;
                    line-height: 1.6;
                }

                .detail-footer {
                    margin-top: 24px;
                    padding-top: 20px;
                    border-top: 1px solid rgba(255, 255, 255, 0.05);
                    display: flex;
                    justify-content: flex-end;
                }

                .btn-edit-full {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: #2196F3;
                    color: #fff;
                    padding: 12px 24px;
                    border-radius: 10px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s;
                }
                .btn-edit-full:hover { background: #1976D2; transform: translateY(-2px); }

                @media (max-width: 1024px) {
                    .detail-grid { grid-template-columns: 1fr; gap: 20px; }
                }

                @media (max-width: 768px) {
                    .glass-modal {
                        max-width: 100%;
                        max-height: 95vh;
                        border-radius: 16px;
                    }

                    .admin-modal-body {
                        padding: 20px;
                    }
                }
            `}</style>
        </div>
    );
}
