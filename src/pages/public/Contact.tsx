import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, AlertCircle } from 'lucide-react';

const ContactPage = () => {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    contact_number: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch contact information from API
  useEffect(() => {
    const fetchContactData = async () => {
      try {
        setLoading(true);
        // Replace with your actual API endpoint
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/contact`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch contact information');
        }
        
        const data = await response.json();
        setContactData(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching contact data:', err);
        // Fallback data for demonstration
        setContactData({
          address: '79, Banani Chairman Bari, Banani, Dhaka, Bangladesh',
          phone: '01511-564656',
          email: 'info@ehaspatal.com',
          hours: 'Sat-Thur: 9:00 AM - 6:00 PM',
          mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d7301.408631220912!2d90.39507490159856!3d23.793541396298373!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1s79%2C%20Banani%20Chairman%20Bari%2C%20Banani%2C%20Dhaka%2C%20Bangladesh!5e0!3m2!1sen!2sbd!4v1768463951019!5m2!1sen!2sbd'
        });
        setError('Using demo data - connect your API');
      } finally {
        setLoading(false);
      }
    };

    fetchContactData();
  }, []);

  const validateContact = (contact) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^(?:\+8801|01)[3-9]\d{8}$/;
    return emailRegex.test(contact) || phoneRegex.test(contact);
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    }

    if (!formData.contact_number.trim()) {
      errors.contact_number = 'Your contact is required';
    } else if (!validateContact(formData.contact_number)) {
      errors.contact_number = 'Please enter a valid Contact Number';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async () => {
    setSubmitStatus(null);
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit form');
      }
      
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        contact_number: '',
      });
      
      // Scroll to top of form to show success message
      setTimeout(() => {
        const formCard = document.querySelector('.form-card');
        if (formCard) {
          formCard.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
          });
        }
      }, 100);

      // Auto-hide success message after 8 seconds
      setTimeout(() => {
        setSubmitStatus(null);
      }, 8000);
      
    } catch (err) {
      console.error('Error submitting form:', err);
      setSubmitStatus('error');
      
      // Auto-hide error message after 8 seconds
      setTimeout(() => {
        setSubmitStatus(null);
      }, 8000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading contact information...</p>
      </div>
    );
  }

  return (
    <div className="contact-page-container">
      {/* Hero Section */}
      <div className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Get in Touch</h1>
          <p className="hero-subtitle">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </div>

      {/* Contact Content */}
      <div className="content-section">
        <div className="content-container">
          <div className="content-grid">
            
            {/* Contact Information */}
            <div className="info-section">
              <h2 className="section-title">Contact Information</h2>
              <p className="section-subtitle">
                Reach out to us through any of these channels
              </p>
              
              <div className="contact-cards">
                <div className="contact-card">
                  <div className="icon-wrapper">
                    <MapPin className="icon" />
                  </div>
                  <div>
                    <h4 className="card-title">Address</h4>
                    <p className="card-text">{contactData?.address}</p>
                  </div>
                </div>

                <div className="contact-card">
                  <div className="icon-wrapper">
                    <Phone className="icon" />
                  </div>
                  <div>
                    <h4 className="card-title">Phone</h4>
                    <p className="card-text">{contactData?.phone}</p>
                  </div>
                </div>

                <div className="contact-card">
                  <div className="icon-wrapper">
                    <Mail className="icon" />
                  </div>
                  <div>
                    <h4 className="card-title">Email</h4>
                    <p className="card-text">{contactData?.email}</p>
                  </div>
                </div>

                <div className="contact-card">
                  <div className="icon-wrapper">
                    <Clock className="icon" />
                  </div>
                  <div>
                    <h4 className="card-title">Office Hours</h4>
                    <p className="card-text">{contactData?.hours}</p>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="map-container">
                <iframe
                  src={contactData?.mapEmbedUrl}
                  className="map"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Location Map"
                ></iframe>
              </div>
            </div>

            {/* Contact Form */}
            <div className="form-section">
              <div className="form-card">
                <h2 className="form-title">Send us a Message</h2>
                
                {submitStatus === 'success' && (
                  <div className="success-message" data-success-message>
                    <div className="success-icon-wrapper">
                      <CheckCircle className="success-icon" />
                    </div>
                    <div className="success-content">
                      <h4 className="message-title">Message Sent Successfully!</h4>
                      <p className="message-text">Thank you for reaching out to us. We've received your message and will get back to you as soon as possible.</p>
                    </div>
                  </div>
                )}
                
                {submitStatus === 'error' && (
                  <div className="error-message">
                    <div className="error-icon-wrapper">
                      <AlertCircle className="error-icon" />
                    </div>
                    <div className="error-content">
                      <h4 className="message-title">Oops! Something went wrong</h4>
                      <p className="message-text">We couldn't send your message. Please try again or contact us directly.</p>
                    </div>
                  </div>
                )}
                
                <div>
                  <div className="form-group">
                    <label className="label">
                      Name <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`input ${formErrors.name ? 'error' : ''}`}
                      placeholder="Your full name"
                    />
                    {formErrors.name && (
                      <span className="error-text">{formErrors.name}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="label">
                      Email Address or Phone Number <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      name="contact_number"
                      value={formData.contact_number}
                      onChange={handleInputChange}
                      className={`input ${formErrors.contact_number ? 'error' : ''}`}
                      placeholder="example@email.com or 01712345678"
                    />
                    {formErrors.contact_number && (
                      <span className="error-text">{formErrors.contact_number}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="label">
                      Subject <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className={`input ${formErrors.subject ? 'error' : ''}`}
                      placeholder="How can we help?"
                    />
                    {formErrors.subject && (
                      <span className="error-text">{formErrors.subject}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="label">
                      Message <span className="required">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows="5"
                      className={`textarea ${formErrors.message ? 'error' : ''}`}
                      placeholder="Tell us more about your inquiry..."
                    ></textarea>
                    {formErrors.message && (
                      <span className="error-text">{formErrors.message}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className={`submit-btn ${isSubmitting ? 'disabled' : ''}`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="btn-spinner"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .contact-page-container {
          width: 100%;
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        }
        
        /* Hero Section */
        .hero {
          margin-top: 4rem;
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
          color: white;
          padding: 6rem 1.5rem 4rem;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        
        .hero-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: url('https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?w=1600&q=80');
          background-size: cover;
          background-position: center;
          opacity: 0.15;
          z-index: 0;
        }
        
        .hero-content {
          max-width: 800px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        
        .hero-title {
          font-size: 3.5rem;
          font-weight: 700;
          margin: 0 0 1rem 0;
          line-height: 1.1;
          letter-spacing: -0.02em;
        }
        
        .hero-subtitle {
          font-size: 1.25rem;
          color: #cbd5e1;
          margin: 0;
          line-height: 1.7;
          font-weight: 400;
        }
        
        /* Content Section */
        .content-section {
          padding: 6rem 0;
          background: #fafafa;
        }
        
        .content-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }
        
        .content-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: start;
        }
        
        /* Info Section */
        .info-section {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        
        .section-title {
          font-size: 2.5rem;
          color: #1e293b;
          margin: 0 0 0.5rem 0;
          font-weight: 700;
          letter-spacing: -0.02em;
        }
        
        .section-subtitle {
          font-size: 1.125rem;
          color: #64748b;
          margin: 0 0 2rem 0;
          font-weight: 400;
        }
        
        /* Contact Cards */
        .contact-cards {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .contact-card {
          display: flex;
          gap: 1rem;
          padding: 1.5rem;
          background: white;
          border-radius: 0.75rem;
          border: 1px solid #f1f5f9;
          transition: all 0.3s ease;
          cursor: default;
        }
        
        .contact-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
          border-color: #e2e8f0;
        }
        
        .icon-wrapper {
          width: 3rem;
          height: 3rem;
          background: #1e293b;
          border-radius: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .icon {
          width: 1.5rem;
          height: 1.5rem;
          color: white;
        }
        
        .card-title {
          font-size: 1.125rem;
          color: #1e293b;
          margin: 0 0 0.25rem 0;
          font-weight: 600;
        }
        
        .card-text {
          color: #64748b;
          margin: 0;
          font-size: 1rem;
          font-weight: 400;
          line-height: 1.6;
        }
        
        /* Map */
        .map-container {
          border-radius: 0.75rem;
          overflow: hidden;
          border: 1px solid #f1f5f9;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        
        .map {
          width: 100%;
          height: 400px;
          border: none;
        }
        
        /* Form Section */
        .form-section {
          position: sticky;
          top: 6rem;
        }
        
        .form-card {
          background: white;
          border-radius: 0.75rem;
          padding: 2.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #f1f5f9;
        }
        
        .form-title {
          font-size: 1.5rem;
          color: #1e293b;
          margin: 0 0 1.5rem 0;
          font-weight: 700;
        }
        
        .form-group {
          margin-bottom: 1.5rem;
        }
        
        .label {
          display: block;
          font-size: 0.95rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 0.5rem;
        }
        
        .required {
          color: #ef4444;
        }
        
        .input, .textarea {
          width: 100%;
          padding: 0.875rem 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          font-size: 1rem;
          transition: all 0.3s ease;
          font-family: inherit;
          background: #fafafa;
        }
        
        .input:focus, .textarea:focus {
          outline: none;
          border-color: #1e293b;
          background: white;
          box-shadow: 0 0 0 3px rgba(30, 41, 59, 0.1);
        }
        
        .input.error, .textarea.error {
          border-color: #ef4444;
          background-color: #fef2f2;
        }
        
        .textarea {
          resize: vertical;
          min-height: 120px;
        }
        
        .error-text {
          display: block;
          color: #ef4444;
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }
        
        /* Success Message */
        .success-message {
          display: flex;
          gap: 1rem;
          padding: 1.25rem;
          border-radius: 0.75rem;
          margin-bottom: 1.75rem;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 2px solid #86efac;
          animation: slideDown 0.4s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .success-icon-wrapper {
          flex-shrink: 0;
          width: 2.75rem;
          height: 2.75rem;
          background: #22c55e;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: scaleIn 0.5s ease-out 0.2s both;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }
        
        .success-icon {
          width: 1.75rem;
          height: 1.75rem;
          color: white;
        }

        .success-content {
          flex: 1;
        }
        
        /* Error Message */
        .error-message {
          display: flex;
          gap: 1rem;
          padding: 1.25rem;
          border-radius: 0.75rem;
          margin-bottom: 1.75rem;
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          border: 2px solid #fca5a5;
          animation: slideDown 0.4s ease-out;
        }
        
        .error-icon-wrapper {
          flex-shrink: 0;
          width: 2.75rem;
          height: 2.75rem;
          background: #ef4444;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: scaleIn 0.5s ease-out 0.2s both;
        }
        
        .error-icon {
          width: 1.75rem;
          height: 1.75rem;
          color: white;
        }

        .error-content {
          flex: 1;
        }
        
        .message-title {
          font-weight: 700;
          margin: 0 0 0.5rem 0;
          font-size: 1.05rem;
          color: #1e293b;
        }
        
        .message-text {
          font-size: 0.925rem;
          margin: 0;
          line-height: 1.6;
          color: #475569;
        }
        
        /* Submit Button */
        .submit-btn {
          width: 100%;
          padding: 1rem;
          background: #1e293b;
          color: white;
          border: none;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .submit-btn:hover:not(.disabled) {
          background: #334155;
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(30, 41, 59, 0.3);
        }
        
        .submit-btn.disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        
        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem 2rem;
          gap: 1.5rem;
          min-height: 60vh;
        }
        
        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #f1f5f9;
          border-top-color: #1e293b;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .loading-text {
          font-size: 1.125rem;
          color: #64748b;
          margin: 0;
        }
        
        /* Responsive */
        @media (max-width: 1023px) {
          .content-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          
          .form-section {
            position: static;
          }
        }
        
        @media (max-width: 767px) {
          .hero {
            padding: 5rem 1.5rem 3rem;
          }
          
          .hero-title {
            font-size: 2.25rem;
          }
          
          .hero-subtitle {
            font-size: 1.125rem;
          }
          
          .section-title {
            font-size: 2rem;
          }
          
          .form-card {
            padding: 2rem;
          }
          
          .content-section {
            padding: 4rem 0;
          }

          .success-message,
          .error-message {
            flex-direction: column;
            text-align: center;
            align-items: center;
          }
        }
        
        @media (max-width: 480px) {
          .hero-title {
            font-size: 1.875rem;
          }
          
          .section-title {
            font-size: 1.75rem;
          }
          
          .form-card {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ContactPage;