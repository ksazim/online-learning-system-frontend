import { useState, useEffect } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import { FaCamera, FaUser } from 'react-icons/fa'
import './style/ProfileEdit.css'

const ProfileEdit = () => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [imagePreview, setImagePreview] = useState(null)
  const [passwordVisible, setPasswordVisible] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    street_address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    bio: '',
    profileImage: null,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  useEffect(() => {
    fetchUserProfile()
  }, [])

  const fetchUserProfile = async () => {
    setLoading(true)
    try {
      const token = getAuthToken()
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/user`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (res.data) {
        setFormData(prev => ({
          ...prev,
          name: res.data.user.name || '',
          email: res.data.user.email || '',
          phone: res.data.user.phone || '',
          street_address: res.data.user.street_address || '',
          city: res.data.user.city || '',
          state: res.data.user.state || '',
          zip: res.data.user.zip || '',
          country: res.data.user.country || '',
          bio: res.data.user.bio || ''
        }))

        if (res.data.user.photo) {
          setImagePreview(res.data.user.photo)
        }
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
      setMessage({ type: 'error', text: 'Failed to load profile data' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size should be less than 2MB' })
        return
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please select a valid image file' })
        return
      }

      setFormData(prev => ({ ...prev, profileImage: file }))

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    // Validate password fields if changing password
    if (formData.newPassword || formData.confirmPassword) {
      if (!formData.currentPassword) {
        setMessage({ type: 'error', text: 'Current password is required to change password' })
        setSaving(false)
        return
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setMessage({ type: 'error', text: 'New passwords do not match' })
        setSaving(false)
        return
      }

      if (formData.newPassword.length < 6) {
        setMessage({ type: 'error', text: 'New password must be at least 6 characters' })
        setSaving(false)
        return
      }
    }

    try {
      const token = getAuthToken()
      const submitData = new FormData()

      // Add all form fields
      submitData.append('name', formData.name)
      submitData.append('phone', formData.phone)
      submitData.append('street_address', formData.street_address)
      submitData.append('city', formData.city)
      submitData.append('state', formData.state)
      submitData.append('zip', formData.zip)
      submitData.append('country', formData.country)
      submitData.append('bio', formData.bio)

      // Add profile image if selected
      if (formData.profileImage instanceof File) {
        submitData.append('profileImage', formData.profileImage)
      }

      // Add password fields only if user is changing password
      if (formData.currentPassword && formData.newPassword) {
        submitData.append('currentPassword', formData.currentPassword)
        submitData.append('newPassword', formData.newPassword)
        submitData.append('confirmPassword', formData.confirmPassword)
      }

      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/admin/user/profile`,
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      
      // Clear password fields after successful update
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }))

      // Reload profile data
      fetchUserProfile()

      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Failed to update profile:', error)
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, profileImage: null }))
    setImagePreview(null)
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-spinner">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h2>Edit Profile</h2>
        <p>Update your personal information and settings</p>
      </div>

      {message.text && (
        <div className={`profile-message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="profile-form">
        {/* Profile Image Section */}
        <div className="profile-image-section">
          <div className="image-upload-container">
            <div className="image-preview-wrapper">
              {imagePreview ? (
                <img src={import.meta.env.VITE_FILE_BASE_URL+'/'+imagePreview} alt="Profile" className="profile-image-preview" />
              ) : (
                <div className="profile-image-placeholder">
                  <FaUser size={60} />
                </div>
              )}
              <label htmlFor="profileImage" className="image-upload-overlay">
                <FaCamera size={24} />
                <span>Change Photo</span>
              </label>
              <input
                type="file"
                id="profileImage"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
            </div>
            {imagePreview && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="remove-image-btn"
              >
                Remove Photo
              </button>
            )}
          </div>
        </div>

        {/* Personal Information */}
        <div className="form-section">
          <h3 className="section-title">Personal Information</h3>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                disabled
                className="disabled-input"
              />
              <small className="field-note">Email cannot be changed</small>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="3"
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="form-section">
          <h3 className="section-title">Address Information</h3>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="street_address">Street Address</label>
              <input
                type="text"
                id="street_address"
                name="street_address"
                value={formData.street_address}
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
                value={formData.zip}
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

        {/* Change Password Section */}
        <div className="form-section">
          <h3 className="section-title">Change Password</h3>
          <p className="section-description">Leave blank if you don't want to change your password</p>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                type={passwordVisible ? 'text' : 'password'}
                id="currentPassword"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type={passwordVisible ? 'text' : 'password'}
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type={passwordVisible ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
              />
            </div>

            <div className="form-group full-width">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={passwordVisible}
                  onChange={() => setPasswordVisible(!passwordVisible)}
                />
                <span>Show passwords</span>
              </label>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => window.history.back()}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="save-btn"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProfileEdit