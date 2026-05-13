'use client';

import ScrollReveal from '@/components/ScrollReveal';
import { CheckCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ServicesPage() {
    const services = [
        {
            num: '01',
            caption: 'Priority & Express',
            title: 'Air Freight Solutions',
            text: 'When time is critical, our air freight services provide the speed you need. We partner with leading global carriers to guarantee space and timely arrivals at any international airport.',
            features: ['Real-time Flight Tracking', 'Door-to-Door Delivery', 'Temperature Controlled Cargo', 'Charter Services'],
            img: '/images/plane.png'
        },
        {
            num: '02',
            caption: 'Full Container (FCL) & LCL',
            title: 'Ocean Freight Operations',
            text: 'The backbone of global trade. We manage complex maritime logistics with precision, offering flexible scheduling and competitive rates through our massive carrier network.',
            features: ['Weekly Departures', 'Customs Clearance Included', 'Oversized Cargo Handling', 'Consolidation Services'],
            img: '/images/ship.png'
        },
        {
            num: '03',
            caption: 'Domestic & Regional',
            title: 'Land Transport & Fleet',
            text: 'Safe, reliable, and efficient trucking services across major economic corridors. Our modern fleet is equipped with the latest telematics for absolute transparency.',
            features: ['GPS Tracked Fleet', 'Last-Mile Delivery', 'Cross-Border Logistics', 'Regional Hubs'],
            img: '/images/truck.png'
        },
        {
            num: '04',
            caption: 'Expert Brokerage',
            title: 'Customs & Compliance',
            text: 'Navigating the complex world of international trade regulations. Our licensed brokers ensure your goods move across borders without costly delays or compliance issues.',
            features: ['Duty Drawback', 'Regulatory Audit', 'HTS Classification', 'Bonded Warehousing'],
            img: '/images/van.png'
        }
    ];

    return (
        <>
            {/* Page Banner */}
            <section className="page-banner" style={{ background: "linear-gradient(rgba(10,14,27,0.8), rgba(10,14,27,0.8)), url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2070')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="container">
                    <h1>OUR SERVICES</h1>
                    <p>Comprehensive freight and logistics solutions designed to meet every shipping need.</p>
                </div>
            </section>

            {/* Main Services */}
            <section className="section">
                <div className="container">
                    <div className="service-sections">
                        {services.map((service, i) => (
                            <ScrollReveal key={i} className="service-row">
                                <div className="service-row-content">
                                    <div className="service-number">{service.num}</div>
                                    <span className="service-caption">{service.caption}</span>
                                    <h2>{service.title}</h2>
                                    <p>{service.text}</p>
                                    <div className="feature-check-grid">
                                        {service.features.map((feature, idx) => (
                                            <div key={idx} className="feature-check-item">
                                                <CheckCircle size={16} style={{ color: 'var(--accent)' }} /> {feature}
                                            </div>
                                        ))}
                                    </div>
                                    <Link href="/contact" className="btn btn-primary">BOOK THIS SERVICE</Link>
                                </div>
                                <div className="service-row-image">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={service.img} alt={service.title} />
                                </div>
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="section" style={{ background: 'var(--primary-light)' }}>
                <div className="container">
                    <div className="text-center">
                        <ScrollReveal><span className="section-label">Process</span></ScrollReveal>
                        <ScrollReveal><h2 className="section-title">How It Works</h2></ScrollReveal>
                        <ScrollReveal><p className="section-subtitle mx-auto">Getting started with Krateline is simple. Follow these easy steps.</p></ScrollReveal>
                    </div>
                    <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                        {[
                            { step: '1', title: 'Request a Quote', text: 'Contact us with your shipment details and get a free, no-obligation quote within hours.' },
                            { step: '2', title: 'We Pick Up', text: 'Schedule a convenient pickup time and our team will collect your shipment from your location.' },
                            { step: '3', title: 'Track in Real-Time', text: 'Monitor your shipment\'s journey with our advanced real-time tracking system.' },
                            { step: '4', title: 'Safe Delivery', text: 'Your package arrives safely at its destination. It\'s that simple!' }
                        ].map((item, i) => (
                            <ScrollReveal key={i} className="service-card" style={{ textAlign: 'center' }}>
                                <div className="service-card-icon" style={{ margin: '0 auto 22px', fontSize: '2.4rem', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.step}</div>
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="container">
                    <ScrollReveal className="cta-box">
                        <h2>Need a Custom Logistics Solution?</h2>
                        <p>Every business is unique. Let us create a tailored shipping plan that fits your exact needs and budget.</p>
                        <Link href="/contact" className="btn btn-white" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            Get a Free Quote <ArrowRight size={18} />
                        </Link>
                    </ScrollReveal>
                </div>
            </section>
        </>
    );
}
