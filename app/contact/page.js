'use client';

import { useState, useEffect } from 'react';
import ScrollReveal from '@/components/ScrollReveal';
import { Mail, Phone, MapPin, Clock, ArrowRight, Map as MapIcon } from 'lucide-react';
import { useToast } from '@/components/Toast';

export default function ContactPage() {
    const showToast = useToast();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Initialize EmailJS
        if (typeof window !== 'undefined' && window.emailjs) {
            window.emailjs.init(process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.target);
        const templateParams = {
            name: formData.get('name'),
            email: formData.get('email'),
            title: formData.get('subject'),
            message: formData.get('message')
        };

        try {
            const response = await window.emailjs.send(
                process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
                process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
                templateParams
            );
            if (response.status === 200) {
                showToast("Message sent successfully! We will get back to you shortly.", "success");
                e.target.reset();
            }
        } catch (error) {
            console.error('FAILED...', error);
            showToast("Failed to send message. Please try again later.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Page Banner */}
            <section className="page-banner" style={{ background: "linear-gradient(rgba(10,14,27,0.8), rgba(10,14,27,0.8)), url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1470')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="container">
                    <h1>CONTACT US</h1>
                    <p>Have questions? We&apos;d love to hear from you. Reach out and our team will get back to you promptly.</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="contact-grid">
                        <ScrollReveal direction="left">
                            <span className="section-label">Get In Touch</span>
                            <h2 className="section-title">We&apos;re Here to Help</h2>
                            <p className="section-subtitle">Whether you need a quote, have questions about a shipment, or want to discuss custom logistics solutions — our team is ready to assist.</p>

                            <div className="contact-info-card">
                                <div className="contact-info-icon"><Mail size={20} /></div>
                                <div>
                                    <h4>Email Us</h4>
                                    <p>info@krateline.com</p>
                                </div>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-info-icon"><Phone size={20} /></div>
                                <div>
                                    <h4>Call Us</h4>
                                    <p>+1 (816) 208-7406</p>
                                    <p>+1 (816) 208-7406 (24/7 Emergency)</p>
                                </div>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-info-icon"><MapPin size={20} /></div>
                                <div>
                                    <h4>Visit Us</h4>
                                    <p>1245 Transport Avenue, Suite 300</p>
                                    <p>New York, NY 10001, USA</p>
                                </div>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-info-icon"><Clock size={20} /></div>
                                <div>
                                    <h4>Working Hours</h4>
                                    <p>Monday – Saturday: 8:00 AM – 8:00 PM</p>
                                    <p>Sunday: Emergency Support Only</p>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal direction="right">
                            <div className="contact-form">
                                <h3 style={{ marginBottom: '8px' }}>Send Us a Message</h3>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.92rem' }}>Fill out the form below and our team will respond within 24 hours.</p>
                                <form id="contactForm" onSubmit={handleSubmit}>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label htmlFor="contactName">Full Name *</label>
                                            <input type="text" name="name" id="contactName" placeholder="John Doe" required />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="contactEmail">Email Address *</label>
                                            <input type="email" name="email" id="contactEmail" placeholder="john@example.com" required />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label htmlFor="contactPhone">Phone Number</label>
                                            <input type="tel" name="phone" id="contactPhone" placeholder="+1 (234) 567-890" />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="contactSubject">Subject *</label>
                                            <select name="subject" id="contactSubject" required>
                                                <option value="">Select a subject</option>
                                                <option value="quote">Request a Quote</option>
                                                <option value="tracking">Tracking Issue</option>
                                                <option value="shipping">Shipping Inquiry</option>
                                                <option value="partnership">Business Partnership</option>
                                                <option value="complaint">File a Complaint</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="contactMessage">Your Message *</label>
                                        <textarea name="message" id="contactMessage" placeholder="Tell us how we can help you..." required></textarea>
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                        {loading ? 'Sending...' : 'Send Message'} {!loading && <ArrowRight size={18} />}
                                    </button>
                                </form>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Map placeholder */}
            <section style={{ padding: '0 0 60px' }}>
                <div className="container">
                    <div style={{ background: 'var(--primary-light)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius)', height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '12px' }}><MapIcon size={48} /></div>
                            <h3 style={{ color: 'var(--white)', marginBottom: '6px' }}>Our Location</h3>
                            <p>1245 Transport Avenue, Suite 300, New York, NY 10001</p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
