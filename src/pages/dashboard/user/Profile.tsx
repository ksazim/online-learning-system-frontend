import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendar, FaShieldAlt } from 'react-icons/fa'
import './style/Profile.css'

const Profile = () => {
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchUserProfile()
  }, [])

  const fetchUserProfile = async () => {
    try {
      const token = getAuthToken()
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/user`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (res.data) {
        setUserData(res.data.user)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
      setError('Failed to load profile data')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  const formatStatus = (status) => {
    const statusMap = {
      'requested': 'Pending',
      'active': 'Active',
      'banned': 'Banned'
    }
    return statusMap[status] || status
  }

  const getStatusClass = (status) => {
    const classMap = {
      'requested': 'status-pending',
      'active': 'status-active',
      'banned': 'status-banned'
    }
    return classMap[status] || ''
  }

  const getRoleName = (roles) => {
    if (!roles || roles.length === 0) return 'User'
    
    // Format role name (e.g., "subscriber_admin" -> "Subscriber Admin")
    const roleName = roles[0].name || roles[0]
    return roleName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-spinner">Loading profile...</div>
      </div>
    )
  }

  if (error || !userData) {
    return (
      <div className="profile-page">
        <div className="error-message">{error || 'No profile data available'}</div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar-wrapper">
          {userData.photo ? (
            <img
              src={import.meta.env.VITE_FILE_BASE_URL+'/'+userData.photo}
              alt={userData.name}
              className="profile-avatar"
            />
          ) : (
            <div className="profile-avatar-placeholder">
              <FaUser size={48} />
            </div>
          )}
        </div>
        <div className="profile-header-info">
          <h2>{userData.name}</h2>
          <p className="profile-email">
            <FaEnvelope className="inline-icon" />
            {userData.email}
          </p>
          {userData.bio && (
            <p className="profile-bio">{userData.bio}</p>
          )}
        </div>
        <Link to="/dashboard/profile/edit" className="edit-btn">
          Edit Profile
        </Link>
      </div>

      {/* Info Cards */}
      <div className="profile-grid">
        {/* Personal Information */}
        <div className="profile-card">
          <h3>Personal Information</h3>
          <ul className="info-list">
            <li>
              <span className="info-label">
                <FaUser className="info-icon" />
                Full Name:
              </span>
              <span className="info-value">{userData.name}</span>
            </li>
            <li>
              <span className="info-label">
                <FaEnvelope className="info-icon" />
                Email:
              </span>
              <span className="info-value">{userData.email}</span>
            </li>
            <li>
              <span className="info-label">
                <FaPhone className="info-icon" />
                Phone:
              </span>
              <span className="info-value">{userData.phone || 'Not provided'}</span>
            </li>
            <li>
              <span className="info-label">
                <FaShieldAlt className="info-icon" />
                Status:
              </span>
              <span className={`status-badge ${getStatusClass(userData.status)}`}>
                {formatStatus(userData.status)}
              </span>
            </li>
          </ul>
        </div>

        {/* Account Details */}
        <div className="profile-card">
          <h3>Account Details</h3>
          <ul className="info-list">
            <li>
              <span className="info-label">
                <FaShieldAlt className="info-icon" />
                Role:
              </span>
              <span className="info-value">{getRoleName(userData.roles)}</span>
            </li>
            <li>
              <span className="info-label">
                <FaCalendar className="info-icon" />
                Member Since:
              </span>
              <span className="info-value">{formatDate(userData.created_at)}</span>
            </li>
            <li>
              <span className="info-label">
                <FaCalendar className="info-icon" />
                Last Updated:
              </span>
              <span className="info-value">{formatDate(userData.updated_at)}</span>
            </li>
            {userData.email_verified_at && (
              <li>
                <span className="info-label">Email Verified:</span>
                <span className="info-value">Yes</span>
              </li>
            )}
          </ul>
        </div>

        {/* Address Information */}
        {(userData.street_address || userData.city || userData.state || userData.country || userData.zip) && (
          <div className="profile-card full-width">
            <h3>Address Information</h3>
            <ul className="info-list">
              {userData.street_address && (
                <li>
                  <span className="info-label">
                    <FaMapMarkerAlt className="info-icon" />
                    Street Address:
                  </span>
                  <span className="info-value">{userData.street_address}</span>
                </li>
              )}
              {userData.city && (
                <li>
                  <span className="info-label">City:</span>
                  <span className="info-value">{userData.city}</span>
                </li>
              )}
              {userData.state && (
                <li>
                  <span className="info-label">State:</span>
                  <span className="info-value">{userData.state}</span>
                </li>
              )}
              {userData.country && (
                <li>
                  <span className="info-label">Country:</span>
                  <span className="info-value">{userData.country}</span>
                </li>
              )}
              {userData.zip && (
                <li>
                  <span className="info-label">ZIP Code:</span>
                  <span className="info-value">{userData.zip}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile