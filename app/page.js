'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ScrollReveal from '@/components/ScrollReveal';
import { ArrowRight, Clock, ShieldCheck, Zap, CheckCircle, Globe, Headset, Search } from 'lucide-react';

export default function HomePage() {
    const router = useRouter();
    const [trackingId, setTrackingId] = useState('');

    const handleTrackSubmit = (e) => {
        e.preventDefault();
        if (trackingId.trim()) {
            router.push(`/track?id=${encodeURIComponent(trackingId.trim())}`);
        }
    };
    return (
        <>
            {/* Hero Section */}
            <section className="hero" id="hero">
                <div className="hero-bg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=2070" alt="Logistics Port" />
                    <div className="hero-overlay"></div>
                </div>
                <div className="container">
                    <div className="hero-content-center">
                        <ScrollReveal>
                            <div className="hero-badge-modern">
                                <span className="dot"></span>
                                GLOBAL LOGISTICS EXCELLENCE
                            </div>
                        </ScrollReveal>
                        <ScrollReveal>
                            <h1 className="hero-title">
                                MOVING MADE EASY,<br />
                                <span className="highlight">WHEREVER LIFE TAKES YOU!</span>
                            </h1>
                        </ScrollReveal>
                        <ScrollReveal>
                            <form onSubmit={handleTrackSubmit} className="hero-track-form">
                                <input
                                    type="text"
                                    value={trackingId}
                                    onChange={(e) => setTrackingId(e.target.value)}
                                    placeholder="Enter tracking number (e.g., PF-2026-001)"
                                    className="hero-track-input"
                                />
                                <button type="submit" className="btn btn-primary">
                                    <Search size={18} />
                                    Track Package
                                </button>
                            </form>
                        </ScrollReveal>
                        <ScrollReveal>
                            <div className="hero-btns">
                                <Link href="/services" className="btn btn-services">Our Services</Link>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Features Strip */}
            <section className="features-strip" style={{ borderBottom: '1px solid #eee' }}>
                <div className="container">
                    <ScrollReveal>
                        <div className="feature-item" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div className="feature-icon" style={{ background: 'var(--primary-light)', color: 'var(--accent)', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Clock size={20} />
                            </div>
                            <div>
                                <h4 style={{ fontSize: '0.9rem', margin: 0 }}>24/7 Availability</h4>
                                <p style={{ fontSize: '0.75rem', margin: 0, color: 'var(--text-muted)' }}>Real-time support anytime</p>
                            </div>
                        </div>
                    </ScrollReveal>
                    <ScrollReveal>
                        <div className="feature-item" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div className="feature-icon" style={{ background: 'var(--primary-light)', color: 'var(--accent)', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <h4 style={{ fontSize: '0.9rem', margin: 0 }}>Certified Pros</h4>
                                <p style={{ fontSize: '0.75rem', margin: 0, color: 'var(--text-muted)' }}>Industry-leading experts</p>
                            </div>
                        </div>
                    </ScrollReveal>
                    <ScrollReveal>
                        <div className="feature-item" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div className="feature-icon" style={{ background: 'var(--primary-light)', color: 'var(--accent)', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Zap size={20} />
                            </div>
                            <div>
                                <h4 style={{ fontSize: '0.9rem', margin: 0 }}>Fast Response</h4>
                                <p style={{ fontSize: '0.75rem', margin: 0, color: 'var(--text-muted)' }}>Rapid dispatch system</p>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* About Section */}
            <section className="section">
                <div className="container">
                    <div className="about-split">
                        <ScrollReveal>
                            <div className="about-img-container">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/van-professional.png" alt="Krateline Professional Delivery Van" />
                                <div className="experience-badge">
                                    <h2>12+</h2>
                                    <p>Years of experience in Logistics services</p>
                                </div>
                            </div>
                        </ScrollReveal>
                        <ScrollReveal direction="right">
                            <div className="about-text">
                                <span className="section-label">ABOUT US</span>
                                <h2>DRIVEN BY TRUST, POWERED BY EXPERIENCE.</h2>
                                <p>We deliver more than logistics; we build connections that empower businesses and individuals across the globe, ensuring efficiency, safety, and trust in every move.</p>

                                <div className="service-info-grid">
                                    <div className="service-info-item">
                                        <div className="info-icon"><Globe size={22} /></div>
                                        <div className="info-content">
                                            <h4>Worldwide Service</h4>
                                            <p>Seamless logistics coverage across 200+ countries.</p>
                                        </div>
                                    </div>
                                    <div className="service-info-item">
                                        <div className="info-icon"><Headset size={22} /></div>
                                        <div className="info-content">
                                            <h4>24/7 Online Support</h4>
                                            <p>Always available to assist you with every step.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="founder-info">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200" alt="Founder" className="founder-avatar" />
                                    <div className="founder-name">
                                        <h4>Chris Vessels</h4>
                                        <p>CO-FOUNDER</p>
                                    </div>
                                    <Link href="/about" className="btn btn-secondary" style={{ marginLeft: 'auto' }}>READ MORE</Link>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section className="section" id="services" style={{ background: 'var(--primary-light)' }}>
                <div className="container">
                    <div className="text-center" style={{ marginBottom: '80px' }}>
                        <span className="section-label">EXPERT LOGISTICS</span>
                        <h2 style={{ fontSize: '3.5rem' }}>OUR SERVICES</h2>
                    </div>

                    {/* Service 01 */}
                    <ScrollReveal className="service-row">
                        <div className="service-img-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1000" alt="Air Freight" />
                        </div>
                        <div className="service-body">
                            <div className="service-num">01</div>
                            <span className="section-label" style={{ fontSize: '0.7rem' }}>PRIORITY & EXPRESS</span>
                            <h2>AIR FREIGHT SOLUTIONS</h2>
                            <p>When time is critical, our air freight services provide the speed you need. We partner with leading global carriers to guarantee space and timely arrivals at any international airport.</p>
                            <div className="service-checklist">
                                <div className="check-item"><CheckCircle size={16} /> REAL-TIME FLIGHT TRACKING</div>
                                <div className="check-item"><CheckCircle size={16} /> DOOR-TO-DOOR DELIVERY</div>
                                <div className="check-item"><CheckCircle size={16} /> TEMPERATURE-CONTROLLED CARGO</div>
                                <div className="check-item"><CheckCircle size={16} /> CHARTER SERVICES</div>
                            </div>
                            <Link href="/services" className="btn btn-primary">BOOK THIS SERVICE</Link>
                        </div>
                    </ScrollReveal>

                    {/* Service 02 */}
                    <ScrollReveal className="service-row">
                        <div className="service-img-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="https://images.unsplash.com/photo-1494412574021-746bbdb2483b?auto=format&fit=crop&q=80&w=1000" alt="Ocean Freight" />
                        </div>
                        <div className="service-body">
                            <div className="service-num">02</div>
                            <span className="section-label" style={{ fontSize: '0.7rem' }}>FULL CONTAINER (FCL) & LCL</span>
                            <h2>OCEAN FREIGHT OPERATIONS</h2>
                            <p>The backbone of global trade. We manage complex maritime logistics with precision, offering flexible scheduling and competitive rates through our massive carrier network.</p>
                            <div className="service-checklist">
                                <div className="check-item"><CheckCircle size={16} /> WEEKLY DEPARTURES</div>
                                <div className="check-item"><CheckCircle size={16} /> CUSTOMS CLEARANCE INCLUDED</div>
                                <div className="check-item"><CheckCircle size={16} /> OVERSIZED CARGO HANDLING</div>
                                <div className="check-item"><CheckCircle size={16} /> CONSOLIDATION SERVICES</div>
                            </div>
                            <Link href="/services" className="btn btn-primary">BOOK THIS SERVICE</Link>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Reviews Section */}
            <section className="section" style={{ background: 'var(--primary-light)' }}>
                <div className="container">
                    <div className="text-center">
                        <ScrollReveal><span className="section-label">Testimonials</span></ScrollReveal>
                        <ScrollReveal><h2 className="section-title">What People Think About Us</h2></ScrollReveal>
                        <ScrollReveal><p className="section-subtitle mx-auto">Don&apos;t just take our word for it — hear from some of our satisfied customers around the globe.</p></ScrollReveal>
                    </div>
                    <div className="reviews-grid">
                        {[
                            { initials: 'JM', name: 'James Mitchell', role: 'CEO, TechVentures Inc.', text: '"Outstanding service and reliability. Their team went above and beyond to ensure our shipments arrived on time. Highly recommend their transport services for any business needs."' },
                            { initials: 'SL', name: 'Sarah Lawson', role: 'Supply Chain Manager, GlobalMart', text: '"Professional, efficient, and cost-effective. They have transformed our logistics operations and helped us reduce costs while improving delivery times significantly."' },
                            { initials: 'RA', name: 'Robert Anderson', role: 'Business Owner, Anderson Exports', text: '"I recently used Krateline for my logistics needs, and I am thoroughly impressed. The entire process was smooth and hassle-free from start to finish."' },
                            { initials: 'EK', name: 'Emily Kowalski', role: 'Import Director, EuroGoods Ltd.', text: '"Their customs clearance team is phenomenal. What used to take us weeks now takes just days. An invaluable partner for international trade operations."' },
                            { initials: 'DT', name: 'David Tanaka', role: 'COO, NexTech Electronics', text: '"We ship delicate electronics globally and Krateline handles every package with incredible care. Zero damages in over 200 shipments — that speaks volumes."' },
                            { initials: 'LW', name: 'Laura Williams', role: 'Logistics Coordinator, FreshProduce Co.', text: '"The real-time tracking feature gives us complete visibility over our supply chain. Our clients love the transparency and so do we. Couldn\'t ask for more."' },
                            { initials: 'MC', name: 'Maria Chen', role: 'Founder, StyleHaven Online', text: '"Switching to Krateline was the best decision for our e-commerce business. Same-day dispatch, excellent packaging, and competitive rates. Simply the best."' },
                            { initials: 'PB', name: 'Patrick Brennan', role: 'Owner, Brennan & Sons Craft', text: '"As a small business owner, I need a logistics partner I can trust. Krateline has been that partner for 3 years. Reliable, affordable, and always on time."' },
                            { initials: 'NK', name: 'Natalie Kruger', role: 'Operations Manager, GiftWorld Inc.', text: '"Their 24/7 support saved us during a critical holiday season rush. Emergency shipments were handled flawlessly. This is true premium logistics service."' },
                        ].map((review, i) => (
                            <ScrollReveal key={i}>
                                <div className="review-card">
                                    <div className="review-stars">★★★★★</div>
                                    <p className="review-text">{review.text}</p>
                                    <div className="review-author">
                                        <div className="review-avatar">{review.initials}</div>
                                        <div className="review-info">
                                            <h4>{review.name}</h4>
                                            <p>{review.role}</p>
                                        </div>
                                    </div>
                                </div>
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Quote Section */}
            <section className="section quote-cta-section">
                <div className="container">
                    <ScrollReveal>
                        <div className="quote-container">
                            <div className="quote-content">
                                <h2>READY TO <span>SHIP?</span></h2>
                                <p>Take the complexity out of global logistics. Get an instant quote or speak to our freight experts today.</p>
                                <div className="quote-btns">
                                    <Link href="/contact" className="btn btn-primary">GET STARTED NOW</Link>
                                    <a href="tel:+17198227652" className="btn-text">TALK TO SALES <ArrowRight size={16} /></a>
                                </div>
                            </div>
                            <div className="quote-form-card">
                                <h3>REQUEST QUOTE FORM</h3>
                                <form id="quoteForm">
                                    <div className="q-form-group">
                                        <label>FULL NAME</label>
                                        <input type="text" className="q-input" placeholder="John Doe" required />
                                    </div>
                                    <div className="q-form-group">
                                        <label>EMAIL ADDRESS</label>
                                        <input type="email" className="q-input" placeholder="john@example.com" required />
                                    </div>
                                    <div className="q-form-group">
                                        <label>SERVICE TYPE</label>
                                        <select className="q-input">
                                            <option>Air Freight</option>
                                            <option>Ocean Freight</option>
                                            <option>Land Transport</option>
                                        </select>
                                    </div>
                                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>REQUEST A QUOTE</button>
                                </form>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>
        </>
    );
}
