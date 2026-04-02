import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../utils/auth'
// Import icons
import { 
  FaTachometerAlt, 
  FaBook, 
  FaClipboardList, 
  FaChalkboardTeacher, 
  FaTasks, 
  FaUsers, 
  FaUser,
  FaPuzzlePiece,
  FaChevronDown,
  FaChevronRight,
  FaBars,
  FaTimes
} from 'react-icons/fa'
import './style/Sidebar.css'
import { FaGear } from 'react-icons/fa6'

const Sidebar = () => {
  const [role, setRole] = useState(null)
  const [academyOpen, setAcademyOpen] = useState(false)
  const [websiteOpen, setWebsiteOpen] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = getAuthToken()
        if (!token) return
        const res = await axios.get(import.meta.env.VITE_API_BASE_URL+'/user', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setRole(res.data.roles?.[0])
      } catch (error) {
        console.error('Failed to load user', error)
      }
    }
    fetchUser()
  }, [])

  // Close mobile menu when route changes
  const handleLinkClick = () => {
    if (window.innerWidth <= 768) {
      setIsMobileOpen(false)
    }
  }

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isMobileOpen) {
        setIsMobileOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isMobileOpen])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobileOpen])

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className="sidebar-toggle"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Toggle sidebar"
      >
        {isMobileOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Overlay for mobile */}
      <div 
        className={`sidebar-overlay ${isMobileOpen ? 'active' : ''}`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <h2 className="sidebar-logo">MyDashboard</h2>
        <nav className="sidebar-nav">
          {/* Common */}
          <NavLink to="/dashboard" end className="sidebar-link" onClick={handleLinkClick}>
            <FaTachometerAlt className="icon" /> Dashboard
          </NavLink>

          {/* USER ROLE */}
          {role === 'user' && (
            <>
              <NavLink to="/dashboard/my-courses" className="sidebar-link" onClick={handleLinkClick}>
                <FaBook className="icon" /> My Courses
              </NavLink>
              <NavLink to="/dashboard/profile" className="sidebar-link" onClick={handleLinkClick}>
                <FaUser className="icon" /> Profile
              </NavLink>
            </>
          )}

          {/* SUBSCRIBER / ADMIN ROLE */}
          {role === 'subscriber_admin' && (
            <>
              <div className="sidebar-section">
                <button 
                  className="sidebar-link sidebar-dropdown-toggle"
                  onClick={() => setWebsiteOpen(!websiteOpen)}
                >
                  <FaBook className="icon" /> 
                  <span>Website</span>
                  {websiteOpen ? (
                    <FaChevronDown className="dropdown-icon" />
                  ) : (
                    <FaChevronRight className="dropdown-icon" />
                  )}
                </button>
                
                {websiteOpen && (
                  <div className="sidebar-submenu">
                    <NavLink to="/dashboard/category" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Carousel
                    </NavLink>
                    <NavLink to="/dashboard/courses" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      About
                    </NavLink>
                    <NavLink to="/dashboard/fas" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Fascilities
                    </NavLink>
                    <NavLink to="/dashboard/faq" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Faq
                    </NavLink>
                  </div>
                )}
              </div>

              {/* Academy with submenu */}
              <div className="sidebar-section">
                <button 
                  className="sidebar-link sidebar-dropdown-toggle"
                  onClick={() => setAcademyOpen(!academyOpen)}
                >
                  <FaBook className="icon" /> 
                  <span>Academy</span>
                  {academyOpen ? (
                    <FaChevronDown className="dropdown-icon" />
                  ) : (
                    <FaChevronRight className="dropdown-icon" />
                  )}
                </button>
                
                {academyOpen && (
                  <div className="sidebar-submenu">
                    <NavLink to="/dashboard/category" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Course Categories
                    </NavLink>
                    <NavLink to="/dashboard/category" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Slots
                    </NavLink>
                    <NavLink to="/dashboard/courses" className="sidebar-link sidebar-sublink" onClick={handleLinkClick}>
                      Courses
                    </NavLink>
                  </div>
                )}
              </div>

              <NavLink to="/dashboard/enrollments" className="sidebar-link" onClick={handleLinkClick}>
                <FaPuzzlePiece className="icon" /> Enrollments
              </NavLink>
              <NavLink to="/dashboard/students" className="sidebar-link" onClick={handleLinkClick}>
                <FaUsers className="icon" /> Students
              </NavLink>
              <NavLink to="/dashboard/instructors" className="sidebar-link" onClick={handleLinkClick}>
                <FaUsers className="icon" /> Instructors
              </NavLink>
              <NavLink to="/dashboard/contacts" className="sidebar-link" onClick={handleLinkClick}>
                <FaTasks className="icon" /> Contacts
              </NavLink>
              <NavLink to="/dashboard/setup" className="sidebar-link" onClick={handleLinkClick}>
                <FaGear className="icon" /> Setup
              </NavLink>
            </>
          )}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar