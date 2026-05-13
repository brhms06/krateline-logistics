'use client';

import ScrollReveal from '@/components/ScrollReveal';
import { CheckCircle, ShieldCheck, Rocket, Handshake, Sprout, Star, Globe, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
    return (
        <>
            {/* Page Banner */}
            <section className="page-banner" style={{ background: "linear-gradient(rgba(10,14,27,0.8), rgba(10,14,27,0.8)), url('https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1470')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="container">
                    <h1>ABOUT KRATELINE</h1>
                    <p>Discover who we are, our mission, and why thousands of businesses trust us with their logistics.</p>
                </div>
            </section>

            {/* About Content */}
            <section className="section">
                <div className="container">
                    <div className="about-grid">
                        <ScrollReveal direction="left" className="about-image">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80&w=687" alt="Krateline Leadership" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
                        </ScrollReveal>
                        <ScrollReveal direction="right" className="about-content">
                            <span className="section-label">OUR STORY</span>
                            <h2 style={{ fontSize: '3rem', marginBottom: '25px' }}>BUILT ON TRUST, DRIVEN BY EXCELLENCE</h2>
                            <p>Founded with a vision to redefine logistics, Krateline has grown from a local courier service into a global freight powerhouse. Our commitment to reliability, transparency, and customer satisfaction has been the cornerstone of our success.</p>
                            <p>We understand that every shipment represents a promise — a promise to a client, a partner, or a customer. That&apos;s why we treat every package as if it were our own.</p>
                            <ul className="about-list" style={{ marginTop: '30px' }}>
                                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: 'var(--secondary)' }}><CheckCircle size={18} style={{ color: 'var(--accent)' }} /> Founded in 2014 with a vision for premium logistics</li>
                                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: 'var(--secondary)' }}><CheckCircle size={18} style={{ color: 'var(--accent)' }} /> Serving 120+ countries across 6 continents</li>
                                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: 'var(--secondary)' }}><CheckCircle size={18} style={{ color: 'var(--accent)' }} /> 15,000+ parcels delivered successfully</li>
                                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: 'var(--secondary)' }}><CheckCircle size={18} style={{ color: 'var(--accent)' }} /> ISO 9001 certified operations</li>
                            </ul>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="section" style={{ background: "linear-gradient(rgba(10,14,27,0.9), rgba(10,14,27,0.9)), url('https://images.unsplash.com/photo-1512130632511-9ba69de15546?auto=format&fit=crop&q=80&w=1470')", backgroundSize: 'cover', backgroundAttachment: 'fixed' }}>
                <div className="container">
                    <div className="about-grid" style={{ alignItems: 'stretch' }}>
                        <ScrollReveal direction="left" className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <span className="service-caption">Our Target</span>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '20px', color: 'var(--white)' }}>OUR MISSION</h2>
                            <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: 'var(--text-muted)' }}>To provide world-class logistics solutions that empower businesses and individuals to move goods seamlessly across borders. We strive to deliver excellence through innovation, integrity, and an unwavering commitment to our customers.</p>
                        </ScrollReveal>
                        <ScrollReveal direction="right" className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', borderLeft: '2px solid var(--accent)' }}>
                            <span className="service-caption">Our Future</span>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '20px', color: 'var(--white)' }}>OUR VISION</h2>
                            <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: 'var(--text-muted)' }}>To become the most trusted and innovative logistics company globally, setting the standard for reliability, sustainability, and customer experience in the freight industry. We envision a world where logistics is effortless.</p>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="section">
                <div className="container">
                    <div className="text-center">
                        <ScrollReveal><span className="section-label">What Drives Us</span></ScrollReveal>
                        <ScrollReveal><h2 className="section-title">Our Core Values</h2></ScrollReveal>
                        <ScrollReveal><p className="section-subtitle mx-auto">These principles guide everything we do at Krateline.</p></ScrollReveal>
                    </div>
                    <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
                        {[
                            { icon: ShieldCheck, title: 'Integrity', text: 'We operate with honesty and transparency in every interaction, building lasting trust with our clients and partners worldwide.' },
                            { icon: Rocket, title: 'Innovation', text: 'We continuously invest in technology and process improvements to deliver smarter, faster logistics solutions for the modern era.' },
                            { icon: Handshake, title: 'Customer First', text: 'Our customers are at the heart of everything we do. We go above and beyond to exceed expectations and deliver success.' },
                            { icon: Sprout, title: 'Sustainability', text: 'We are committed to reducing our environmental footprint through eco-friendly logistics practices and carbon-neutral initiatives.' },
                            { icon: Star, title: 'Excellence', text: 'We never settle for good enough. Every shipment and every interaction is an opportunity to showcase our elite standards.' },
                            { icon: Globe, title: 'Global Reach', text: 'Our extensive network allows us to serve clients in over 120 countries with consistent, high-quality service across borders.' },
                        ].map((val, i) => (
                            <ScrollReveal key={i} className="glass-card">
                                <div className="service-card-icon" style={{ marginBottom: '20px', width: '60px', height: '60px', background: 'rgba(200,161,78,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <val.icon size={32} />
                                </div>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '15px', color: 'var(--white)' }}>{val.title}</h3>
                                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{val.text}</p>
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="section" style={{ background: 'var(--primary-light)' }}>
                <div className="container">
                    <div className="text-center">
                        <ScrollReveal><span className="section-label">Our Team</span></ScrollReveal>
                        <ScrollReveal><h2 className="section-title">Meet the Leadership</h2></ScrollReveal>
                        <ScrollReveal><p className="section-subtitle mx-auto">The experienced professionals steering Krateline towards global excellence.</p></ScrollReveal>
                    </div>
                    <div className="team-grid">
                        {[
                            { img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600", name: "Alex Rivera", role: "Founder & CEO" },
                            { img: "/images/team-coo.png", name: "Amanda Foster", role: "Chief Operations Officer" },
                            { img: "/images/team-tech.png", name: "David Okafor", role: "Head of Technology" },
                            { img: "/images/team-logistics.png", name: "Director of Logistics", role: "Elena Rodriguez" },
                        ].map((member, i) => (
                            <ScrollReveal key={i} className="team-card">
                                <div className="team-photo">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={member.img} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className="team-info">
                                    <h3>{member.name}</h3>
                                    <p>{member.role}</p>
                                </div>
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="stats" id="statsSection">
                <div className="container">
                    <div className="stat-item">
                        <h3>15000+</h3>
                        <p>Parcels Delivered</p>
                    </div>
                    <div className="stat-item">
                        <h3>120+</h3>
                        <p>Countries Covered</p>
                    </div>
                    <div className="stat-item">
                        <h3>5000+</h3>
                        <p>Happy Clients</p>
                    </div>
                    <div className="stat-item">
                        <h3>14+</h3>
                        <p>Years Experience</p>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="container">
                    <ScrollReveal className="cta-box">
                        <h2>Partner With Krateline</h2>
                        <p>Join thousands of businesses who trust us for their logistics needs. Let&apos;s move the world together.</p>
                        <Link href="/contact" className="btn btn-white" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            Contact Us Today <ArrowRight size={18} />
                        </Link>
                    </ScrollReveal>
                </div>
            </section>
        </>
    );
}
