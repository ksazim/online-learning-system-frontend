import { useState } from 'react'
import './style/Settings.css'

const Settings = () => {
  const [form, setForm] = useState({
    fullName: 'K. Azim',
    email: 'azim@example.com',
    phone: '01781410322',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: Call API to save settings
    alert('Settings saved!')
  }

  return (
    <div className="settings-page">
      <h2>Settings</h2>

      <form className="settings-form" onSubmit={handleSubmit}>
        {/* Profile Info */}
        <div className="settings-section">
          <h3>Profile Information</h3>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} disabled />
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Password */}
        <div className="settings-section">
          <h3>Password</h3>

          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Submit */}
        <div className="form-actions">
          <button type="submit" className="save-btn">
            Save Settings
          </button>
        </div>
      </form>
    </div>
  )
}

export default Settings
