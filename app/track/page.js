'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Script from 'next/script';
import { supabase } from '@/lib/supabase';
import { Package, Search, Printer, MapPin, ArrowRight, Clock, CheckCircle, Truck, Plane, PauseCircle, Undo, XCircle, Upload, Download, Map as MapIcon, Check } from 'lucide-react';
import { useToast } from '@/components/Toast';
import ScrollReveal from '@/components/ScrollReveal';

const ICONS = {
    air: 'https://maps.gstatic.com/mapfiles/ms2/micons/plane.png',
    sea: 'https://maps.gstatic.com/mapfiles/ms2/micons/ferry.png',
    land: 'https://maps.gstatic.com/mapfiles/ms2/micons/truck.png',
    box: 'https://maps.gstatic.com/mapfiles/ms2/micons/package.png'
};

const STATUS_CONFIG = {
    'pending': { icon: Clock, label: 'Pending', desc: 'Your shipment has been created and is awaiting pickup.', step: 0 },
    'picked-up': { icon: Package, label: 'Picked Up', desc: 'Package has been picked up from the sender.', step: 1 },
    'in-transit': { icon: Plane, label: 'In Transit', desc: 'Your shipment is on its way to the destination.', step: 2 },
    'out-for-delivery': { icon: Truck, label: 'Out for Delivery', desc: 'Package is out for delivery to the receiver.', step: 3 },
    'delivered': { icon: CheckCircle, label: 'Delivered', desc: 'Package has been delivered successfully.', step: 4 },
    'on-hold': { icon: PauseCircle, label: 'On Hold', desc: 'Shipment is on hold. Contact support for details.', step: -1 },
    'returned': { icon: Undo, label: 'Returned', desc: 'Package has been returned to the sender.', step: -1 },
    'cancelled': { icon: XCircle, label: 'Cancelled', desc: 'This shipment has been cancelled.', step: -1 }
};

const PROGRESS_STEPS = [
    { icon: Package, label: 'Created' },
    { icon: Package, label: 'Picked Up' },
    { icon: Plane, label: 'In Transit' },
    { icon: Truck, label: 'Out for Delivery' },
    { icon: CheckCircle, label: 'Delivered' }
];

export default function TrackPage() {
    const showToast = useToast();
    const [trackingId, setTrackingId] = useState('');
    const [shipment, setShipment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);
    
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const vehicleMarkerRef = useRef(null);
    const pathCoordsRef = useRef([]);
    const animationIndexRef = useRef(0);
    const animationIntervalRef = useRef(null);
    const subscriptionRef = useRef(null);
    const trackingIdRef = useRef('');

    const getIconForType = useCallback((type) => {
        if (!type) return ICONS.box;
        const t = type.toLowerCase();
        if (t.includes('air') || t.includes('plane') || t.includes('flight')) return ICONS.air;
        if (t.includes('sea') || t.includes('ocean') || t.includes('ship')) return ICONS.sea;
        if (t.includes('land') || t.includes('road') || t.includes('truck') ||
            t.includes('car') || t.includes('express') || t.includes('motor') ||
            t.includes('bike') || t.includes('ground')) return ICONS.land;
        return ICONS.box;
    }, []);

    const buildCurvedPath = useCallback((start, end, numPoints) => {
        const points = [];
        const lat1 = start[0], lng1 = start[1];
        const lat2 = end[0], lng2 = end[1];
        for (let i = 0; i <= numPoints; i++) {
            const t = i / numPoints;
            const lat = lat1 + (lat2 - lat1) * t;
            const lng = lng1 + (lng2 - lng1) * t;
            const arc = Math.sin(Math.PI * t) * 0.15 * Math.abs(lat2 - lat1 + lng2 - lng1);
            points.push([lat + arc, lng]);
        }
        return points;
    }, []);

    const updateMapAnimation = useCallback((status, type) => {
        if (!vehicleMarkerRef.current || !pathCoordsRef.current.length) return;

        if (animationIntervalRef.current) {
            clearInterval(animationIntervalRef.current);
            animationIntervalRef.current = null;
        }

        const movingStatuses = ['in-transit', 'out-for-delivery', 'picked-up'];
        const isMoving = movingStatuses.includes(status);

        if (status === 'delivered') {
            animationIndexRef.current = pathCoordsRef.current.length - 1;
            vehicleMarkerRef.current.setLatLng(pathCoordsRef.current[animationIndexRef.current]);
            return;
        }

        if (!isMoving) return;

        let targetPct = 80;
        if (status === 'picked-up') targetPct = 8;
        if (status === 'in-transit') targetPct = 80;
        if (status === 'out-for-delivery') targetPct = 97;

        const maxIndex = Math.floor((targetPct / 100) * (pathCoordsRef.current.length - 1));

        if (animationIndexRef.current >= maxIndex) return;

        animationIntervalRef.current = setInterval(() => {
            if (animationIndexRef.current < maxIndex) {
                animationIndexRef.current++;
                vehicleMarkerRef.current.setLatLng(pathCoordsRef.current[animationIndexRef.current]);
            } else {
                clearInterval(animationIntervalRef.current);
                animationIntervalRef.current = null;
            }
        }, 10000);
    }, []);

    const initMap = useCallback(async (s) => {
        if (!mapRef.current) return;

        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }

        const map = L.map(mapRef.current, {
            zoomControl: true,
            fullscreenControl: true
        }).setView([30, 0], 3);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        mapInstanceRef.current = map;

        try {
            const originRes = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(s.origin)}`,
                { headers: { 'User-Agent': 'KratelineApp/1.0 (krateline-logistics)' } }
            );
            const originData = await originRes.json();
            if (!originData || originData.length === 0) return;
            const originCoords = [parseFloat(originData[0].lat), parseFloat(originData[0].lon)];

            const destRes = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(s.destination)}`,
                { headers: { 'User-Agent': 'KratelineApp/1.0 (krateline-logistics)' } }
            );
            const destData = await destRes.json();
            if (!destData || destData.length === 0) return;
            const destCoords = [parseFloat(destData[0].lat), parseFloat(destData[0].lon)];

            const originIcon = L.icon({
                iconUrl: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
                iconSize: [36, 36],
                iconAnchor: [18, 18]
            });
            L.marker(originCoords, { icon: originIcon }).addTo(map);

            const destIcon = L.icon({
                iconUrl: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
                iconSize: [36, 36],
                iconAnchor: [18, 18]
            });
            L.marker(destCoords, { icon: destIcon }).addTo(map);

            const pathCoords = buildCurvedPath(originCoords, destCoords, 600);
            pathCoordsRef.current = pathCoords;

            L.polyline([originCoords, destCoords], {
                color: '#9ca3af',
                weight: 2,
                dashArray: '8, 12',
                opacity: 0.5
            }).addTo(map);

            L.polyline(pathCoords, {
                color: '#3b82f6',
                weight: 4,
                opacity: 0.85
            }).addTo(map);

            const vehicleIcon = L.icon({
                iconUrl: getIconForType(s.type),
                iconSize: [48, 48],
                iconAnchor: [24, 24]
            });
            const vehicleMarker = L.marker(originCoords, { icon: vehicleIcon, zIndexOffset: 999 }).addTo(map);
            vehicleMarkerRef.current = vehicleMarker;

            let pct = 0;
            if (s.status === 'pending') pct = 0;
            else if (s.status === 'picked-up') pct = 5;
            else if (s.status === 'in-transit') pct = 10;
            else if (s.status === 'out-for-delivery') pct = 78;
            else if (s.status === 'delivered') pct = 100;
            else pct = 40;

            animationIndexRef.current = Math.floor((pct / 100) * (pathCoords.length - 1));
            vehicleMarker.setLatLng(pathCoords[animationIndexRef.current]);

            map.fitBounds(L.latLngBounds([originCoords, destCoords]), { padding: [60, 60] });

            updateMapAnimation(s.status, s.type);
        } catch (err) {
            console.error('Map initialization error:', err);
        }
    }, [buildCurvedPath, getIconForType, updateMapAnimation]);

    const handleTrack = async (e) => {
        if (e) e.preventDefault();
        if (!trackingId) return;

        setLoading(true);
        setNotFound(false);
        setShipment(null);

        const { data, error } = await supabase
            .from('shipments')
            .select('*')
            .eq('tracking_id', trackingId.toUpperCase())
            .single();

        setLoading(false);

        if (error || !data) {
            setNotFound(true);
            return;
        }

        setShipment(data);
        
        if (subscriptionRef.current) supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = supabase
            .channel('shipment-status-' + data.tracking_id)
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'shipments', filter: `tracking_id=eq.${data.tracking_id}` },
                payload => {
                    setShipment(payload.new);
                }
            )
            .subscribe();
    };

    useEffect(() => {
        if (shipment && window.L) {
            initMap(shipment);
        }
    }, [shipment, initMap]);

    useEffect(() => {
        if (shipment) {
            updateMapAnimation(shipment.status, shipment.type);
        }
    }, [shipment, updateMapAnimation]);

    useEffect(() => {
        const searchParams = new URLSearchParams(window.location.search);
        const id = searchParams.get('id');
        if (id) {
            trackingIdRef.current = id;
        }

        return () => {
            if (animationIntervalRef.current) clearInterval(animationIntervalRef.current);
            if (subscriptionRef.current) supabase.removeChannel(subscriptionRef.current);
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (trackingIdRef.current && !trackingId) {
            setTrackingId(trackingIdRef.current);
        }
    }, [trackingId]);

    const config = shipment ? (STATUS_CONFIG[shipment.status] || STATUS_CONFIG['pending']) : null;
    const StatusIcon = config?.icon;

    return (
        <>
            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossOrigin="" />
            <Script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossOrigin="" strategy="afterInteractive" />

            <section className="page-banner" style={{ background: "linear-gradient(rgba(10,14,27,0.8), rgba(10,14,27,0.8)), url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1470')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="container">
                    <h1>TRACK YOUR SHIPMENT</h1>
                    <p>Enter your tracking number below to get real-time updates on your shipment status.</p>
                </div>
            </section>

            <section className="track-section">
                <div className="container">
                    <ScrollReveal>
                        <div className="track-form-container">
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Package /> Shipment Tracker</h2>
                            <p>Enter your tracking ID to see detailed shipment information, live status updates, and route map.</p>
                            <form onSubmit={handleTrack}>
                                <div className="track-input-group">
                                    <input 
                                        type="text" 
                                        value={trackingId}
                                        onChange={(e) => setTrackingId(e.target.value)}
                                        placeholder="Enter tracking number (e.g., PF-2026-001)" 
                                        required 
                                        autoComplete="off" 
                                    />
                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                        {loading ? 'Searching...' : 'Track'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </ScrollReveal>

                    {notFound && (
                        <div id="trackNoResult">
                            <div className="track-form-container" style={{ textAlign: 'center', padding: '50px 30px', marginTop: '30px' }}>
                                <div style={{ fontSize: '3.5rem', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}><Search size={64} /></div>
                                <h3 style={{ marginBottom: '10px', fontSize: '1.3rem' }}>No Shipment Found</h3>
                                <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>Please double-check your tracking number and try again. If the issue persists, <a href="/contact" style={{ color: 'var(--accent)' }}>contact our support team</a>.</p>
                            </div>
                        </div>
                    )}

                    {shipment && (
                        <div id="trackResult">
                            <div className="invoice-container" id="invoiceContainer">
                                <div className="invoice-header">
                                    <div className="logo-side">
                                        <div className="logo-box" style={{ width: '36px', height: '36px', fontSize: '1.2rem', borderRadius: '8px' }}>K</div>
                                        <h2 style={{ fontWeight: 700, letterSpacing: '1px' }}>KRATE<span>LINE</span></h2>
                                    </div>
                                    <div className="tracking-num">
                                        <h3>{shipment.tracking_id}</h3>
                                        <p>{shipment.type || 'Standard Shipment'}</p>
                                    </div>
                                </div>

                                <div className="invoice-body">
                                    <div className={`status-banner ${shipment.status}`}>
                                        <span className="status-icon">{StatusIcon && <StatusIcon size={24} />}</span>
                                        <div className="status-text">
                                            <strong>{config.label}</strong>
                                            <span>{config.desc}</span>
                                        </div>
                                    </div>

                                    <div className="progress-tracker">
                                        <div className="progress-fill" style={{ width: `calc(${config.step >= 4 ? 100 : (config.step / 4) * 100}% - 30px)` }}></div>
                                        {PROGRESS_STEPS.map((ps, i) => {
                                            const isDone = i < config.step;
                                            const isCurrent = i === config.step;
                                            const StepIcon = ps.icon;
                                            return (
                                                <div key={i} className={`progress-step ${isDone ? 'done' : isCurrent ? 'current' : ''}`}>
                                                    <div className="step-dot">
                                                        {isDone ? <Check size={18} /> : <StepIcon size={18} />}
                                                    </div>
                                                    <div className="step-label">{ps.label}</div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="invoice-grid">
                                        <div className="invoice-block">
                                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Upload size={14} /> Sender Information</h4>
                                            <div className="detail-row"><label>Name</label><span>{shipment.sender || '—'}</span></div>
                                            <div className="detail-row"><label>Email</label><span>{shipment.sender_email || '—'}</span></div>
                                            <div className="detail-row"><label>Phone</label><span>{shipment.sender_number || '—'}</span></div>
                                            <div className="detail-row"><label>Origin</label><span>{shipment.origin || '—'}</span></div>
                                        </div>
                                        <div className="invoice-block">
                                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Download size={14} /> Receiver Information</h4>
                                            <div className="detail-row"><label>Name</label><span>{shipment.receiver || '—'}</span></div>
                                            <div className="detail-row"><label>Email</label><span>{shipment.receiver_email || '—'}</span></div>
                                            <div className="detail-row"><label>Phone</label><span>{shipment.receiver_number || '—'}</span></div>
                                            <div className="detail-row"><label>Destination</label><span>{shipment.destination || '—'}</span></div>
                                        </div>
                                    </div>

                                    <table className="package-table">
                                        <thead>
                                            <tr>
                                                <th>Description</th>
                                                <th>Weight</th>
                                                <th>Ship Date</th>
                                                <th>Est. Delivery</th>
                                                <th>Type</th>
                                                <th>Piece Type</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td data-label="Description">{shipment.description || 'Standard Package'}</td>
                                                <td data-label="Weight">{shipment.weight ? shipment.weight + ' kg' : 'N/A'}</td>
                                                <td data-label="Ship Date">{shipment.ship_date ? new Date(shipment.ship_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}</td>
                                                <td data-label="Est. Delivery">{shipment.delivery_date ? new Date(shipment.delivery_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + (shipment.delivery_time ? ' at ' + shipment.delivery_time : '') : 'N/A'}</td>
                                                <td data-label="Type">{shipment.type || 'Standard'}</td>
                                                <td data-label="Piece Type">{shipment.piece_type || '—'}</td>
                                            </tr>
                                        </tbody>
                                    </table>

                                    <div className="invoice-timeline">
                                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={14} /> Shipment Timeline</h4>
                                        <div id="invTimeline">
                                            {shipment.timeline && shipment.timeline.length > 0 ? (
                                                shipment.timeline.map((item, i) => (
                                                    <div key={i} className={`inv-tl-item ${i === 0 ? 'latest' : ''}`}>
                                                        <div className="tl-date">
                                                            {item.date ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}<br />
                                                            <small>{item.time || ''}</small>
                                                        </div>
                                                        <div className="tl-info">
                                                            <div className="tl-event">{item.event || ''}</div>
                                                            <div className="tl-loc">
                                                                {item.location && <><MapPin size={12} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} /> {item.location}</>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No timeline events yet.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="invoice-footer">
                                    <div>
                                        <span className="powered">Krateline</span> · Premium Logistics & Freight Solutions
                                    </div>
                                    <button className="print-btn" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Printer size={16} /> Print Invoice
                                    </button>
                                </div>
                            </div>

                            <div className="map-container">
                                <div className="map-header">
                                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapIcon size={18} /> Live <span>Route Map</span></h3>
                                    <div className="route-info">
                                        {shipment.origin} <ArrowRight size={14} style={{ verticalAlign: 'middle', margin: '0 8px' }} /> {shipment.destination}
                                    </div>
                                </div>
                                <div className="map-iframe-wrap">
                                    <div ref={mapRef} style={{ width: '100%', height: '450px' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <ScrollReveal>
                        <div className="cta-box">
                            <h2>Need Help With Your Shipment?</h2>
                            <p>Our support team is available 24/7 to assist you with any questions about your delivery.</p>
                            <a href="/contact" className="btn btn-white" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                Contact Support <ArrowRight size={18} />
                            </a>
                        </div>
                    </ScrollReveal>
                </div>
            </section>
        </>
    );
}
