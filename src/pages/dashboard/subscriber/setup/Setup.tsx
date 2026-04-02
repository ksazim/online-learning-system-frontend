import { useState, useEffect } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../../utils/auth'
import '../style/Setup.css'

const Setup = () => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [logoPreview, setLogoPreview] = useState(null)
  const [faviconPreview, setFaviconPreview] = useState(null)

  const [formData, setFormData] = useState({
    brand_name: '',
    tagline: '',
    short_description: '',
    logo: null,
    favicon: null,
    primary_color: '#4f46e5',
    secondary_color: '#10b981',
    
    // Contact Information
    email: '',
    phone: '',
    alternate_phone: '',
    whatsapp: '',
    
    // Address
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: '',
    
    // Social Media
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    
    // Business Hours
    business_hours: '',
    
    // SEO & Legal
    meta_description: '',
    meta_keywords: '',
    copyright: '',
    
    // Additional Settings
    enable_notifications: true,
    enable_newsletter: true,
    maintenance_mode: false
  })

  useEffect(() => {
    fetchSetupData()
  }, [])

  const fetchSetupData = async () => {
    setLoading(true)
    try {
      const token = getAuthToken()
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/setup`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      if (res.data) {
        setFormData(prev => ({ ...prev, ...res.data }))
        if (res.data.logoUrl) setLogoPreview(res.data.logoUrl)
        if (res.data.faviconUrl) setFaviconPreview(res.data.faviconUrl)
      }
    } catch (error) {
      console.error('Failed to fetch setup data:', error)
      setMessage({ type: 'error', text: 'Failed to load setup data' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleFileChange = (e, field) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({ ...prev, [field]: file }))
      
      const reader = new FileReader()
      reader.onloadend = () => {
        if (field === 'logo') {
          setLogoPreview(reader.result)
        } else if (field === 'favicon') {
          setFaviconPreview(reader.result)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const token = getAuthToken()
      const submitData = new FormData()

      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          if (key === 'logo' || key === 'favicon') {
            if (formData[key] instanceof File) {
              submitData.append(key, formData[key])
            }
          } else {
            // Convert boolean to string "1" or "0" for Laravel
            if (typeof formData[key] === 'boolean') {
              submitData.append(key, formData[key] ? '1' : '0')
            } else {
              submitData.append(key, formData[key])
            }
          }
        }
      })

      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/admin/setup`,
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      setMessage({ type: 'success', text: 'Setup saved successfully!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Failed to save setup:', error)
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to save setup' 
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="setup-container">
        <div className="loading-spinner">Loading setup...</div>
      </div>
    )
  }

  return (
    <div className="setup-container">
      <div className="setup-header">
        <h1>Brand Setup & Configuration</h1>
        <p>Configure your brand identity and business information</p>
      </div>

      {message.text && (
        <div className={`setup-message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="setup-form">
        {/* Brand Identity Section */}
        <div className="setup-section">
          <h2 className="section-title">Brand Identity</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="brandName">Brand Name *</label>
              <input
                type="text"
                id="brandName"
                name="brandName"
                value={formData.brand_name}
                onChange={handleChange}
                required
                placeholder="Enter your brand name"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="tagline">Tagline</label>
              <input
                type="text"
                id="tagline"
                name="tagline"
                value={formData.tagline}
                onChange={handleChange}
                placeholder="Your brand tagline"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="shortDescription">Short Description</label>
              <textarea
                id="shortDescription"
                name="shortDescription"
                value={formData.short_description}
                onChange={handleChange}
                rows="3"
                placeholder="Brief description of your business"
              />
            </div>

            <div className="form-group">
              <label htmlFor="logo">Logo</label>
              <input
                type="file"
                id="logo"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'logo')}
              />
              {logoPreview && (
                <div className="image-preview">
                  <img src={import.meta.env.VITE_FILE_BASE_URL+'/'+logoPreview} alt="Logo preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="favicon">Favicon</label>
              <input
                type="file"
                id="favicon"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'favicon')}
              />
              {faviconPreview && (
                <div className="image-preview small">
                  <img src={import.meta.env.VITE_FILE_BASE_URL+'/'+faviconPreview} alt="Favicon preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="primaryColor">Primary Color</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  id="primaryColor"
                  name="primaryColor"
                  value={formData.primary_color}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  value={formData.primary_color}
                  onChange={handleChange}
                  name="primaryColor"
                  placeholder="#4f46e5"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="secondaryColor">Secondary Color</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  id="secondaryColor"
                  name="secondaryColor"
                  value={formData.secondary_color}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  value={formData.secondary_color}
                  onChange={handleChange}
                  name="secondaryColor"
                  placeholder="#10b981"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="setup-section">
          <h2 className="section-title">Contact Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="contact@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="form-group">
              <label htmlFor="alternatePhone">Alternate Phone</label>
              <input
                type="tel"
                id="alternatePhone"
                name="alternatePhone"
                value={formData.alternate_phone}
                onChange={handleChange}
                placeholder="+1 (555) 987-6543"
              />
            </div>

            <div className="form-group">
              <label htmlFor="whatsapp">WhatsApp</label>
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        </div>

        {/* Address Section */}
        <div className="setup-section">
          <h2 className="section-title">Business Address</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="address">Street Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main Street"
              />
            </div>

            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="New York"
              />
            </div>

            <div className="form-group">
              <label htmlFor="state">State/Province</label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="NY"
              />
            </div>

            <div className="form-group">
              <label htmlFor="zipCode">ZIP/Postal Code</label>
              <input
                type="text"
                id="zipCode"
                name="zipCode"
                value={formData.zip_code}
                onChange={handleChange}
                placeholder="10001"
              />
            </div>

            <div className="form-group">
              <label htmlFor="country">Country</label>
              <input
                type="text"
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="United States"
              />
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        <div className="setup-section">
          <h2 className="section-title">Social Media Links</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="facebook">Facebook</label>
              <input
                type="url"
                id="facebook"
                name="facebook"
                value={formData.facebook}
                onChange={handleChange}
                placeholder="https://facebook.com/yourpage"
              />
            </div>

            <div className="form-group">
              <label htmlFor="twitter">Twitter/X</label>
              <input
                type="url"
                id="twitter"
                name="twitter"
                value={formData.twitter}
                onChange={handleChange}
                placeholder="https://twitter.com/yourhandle"
              />
            </div>

            <div className="form-group">
              <label htmlFor="instagram">Instagram</label>
              <input
                type="url"
                id="instagram"
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="https://instagram.com/yourprofile"
              />
            </div>

            <div className="form-group">
              <label htmlFor="linkedin">LinkedIn</label>
              <input
                type="url"
                id="linkedin"
                name="linkedin"
                value={formData.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/company/yourcompany"
              />
            </div>

            <div className="form-group">
              <label htmlFor="youtube">YouTube</label>
              <input
                type="url"
                id="youtube"
                name="youtube"
                value={formData.youtube}
                onChange={handleChange}
                placeholder="https://youtube.com/@yourchannel"
              />
            </div>
          </div>
        </div>

        {/* Business Hours Section */}
        <div className="setup-section">
          <h2 className="section-title">Business Hours</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="businessHours">Operating Hours</label>
              <textarea
                id="businessHours"
                name="businessHours"
                value={formData.business_hours}
                onChange={handleChange}
                rows="4"
                placeholder="Monday - Friday: 9:00 AM - 6:00 PM&#10;Saturday: 10:00 AM - 4:00 PM&#10;Sunday: Closed"
              />
            </div>
          </div>
        </div>

        {/* SEO & Legal Section */}
        <div className="setup-section">
          <h2 className="section-title">SEO & Legal</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="metaDescription">Meta Description</label>
              <textarea
                id="metaDescription"
                name="metaDescription"
                value={formData.meta_description}
                onChange={handleChange}
                rows="2"
                placeholder="Brief description for search engines (150-160 characters)"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="metaKeywords">Meta Keywords</label>
              <input
                type="text"
                id="metaKeywords"
                name="metaKeywords"
                value={formData.meta_keywords}
                onChange={handleChange}
                placeholder="keyword1, keyword2, keyword3"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="copyright">Copyright Text</label>
              <input
                type="text"
                id="copyright"
                name="copyright"
                value={formData.copyright}
                onChange={handleChange}
                placeholder="© 2024 Your Company. All rights reserved."
              />
            </div>
          </div>
        </div>

        {/* Additional Settings Section */}
        <div className="setup-section">
          <h2 className="section-title">Additional Settings</h2>
          <div className="form-grid">
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="enableNotifications"
                  checked={formData.enable_notifications}
                  onChange={handleChange}
                />
                <span>Enable Email Notifications</span>
              </label>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="enableNewsletter"
                  checked={formData.enable_newsletter}
                  onChange={handleChange}
                />
                <span>Enable Newsletter Subscription</span>
              </label>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={formData.maintenance_mode}
                  onChange={handleChange}
                />
                <span>Maintenance Mode</span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="setup-actions">
          <button 
            type="submit" 
            className="btn-primary"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Setup