import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import { useNavigate } from 'react-router-dom'
import './style/Dashboard.css'

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = getAuthToken()
        if (!token) return

        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/dashboard/index`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setDashboardData(res.data)
      } catch (error) {
        console.error('Failed to load dashboard', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) return <p>Loading dashboard...</p>
  if (!dashboardData) return <p>Unable to load dashboard data.</p>

  const { stats, otherCourses, updates } = dashboardData

  return (
    <div className="student-dashboard">
      {/* Greeting */}
      <div className="dashboard-header">
        <h2>Welcome back 👋</h2>
        <p>Keep learning and track your progress</p>
      </div>

      {/* Stats */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Enrolled Courses</h3>
          <span>{stats.enrolled}</span>
        </div>
        <div className="stat-card">
          <h3>Passed</h3>
          <span>{stats.passed}</span>
        </div>
        <div className="stat-card">
          <h3>In Progress</h3>
          <span>{stats.progress}</span>
        </div>
        <div className="stat-card">
          <h3>Requested</h3>
          <span>{stats.requested}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Explore Other Courses */}
        <div className="dashboard-section">
          <div className="section-header">
            <h3>Explore Other Courses</h3>
            <button className="link-btn" onClick={() => navigate('/courses')}>
              View all
            </button>
          </div>
          <div className="other-courses-grid">
            {otherCourses && otherCourses.length > 0 ? (
              otherCourses.map((course) => (
                <div className="other-course-card" key={course.id}>
                  <div className="course-header-two">
                    <h4>{course.name}</h4>
                    <span className="course-code">{course.course_code}</span>
                  </div>
                  <p className="course-description">{course.course_description}</p>
                  <div className="course-info">
                    <span><strong>Duration:</strong> {course.duration} weeks</span>
                    <span><strong>Lectures:</strong> {course.lecture_no}</span>
                    <span><strong>Mode:</strong> {course.mode}</span>
                    <span><strong>Language:</strong> {course.language}</span>
                    <span><strong>Level:</strong> {course.level}</span>
                  </div>
                  <div className="course-card-footer">
                    <span className="course-fee">{course.course_fee} BDT</span>
                    <button
                      className="view-course-btn"
                      onClick={() => navigate(`/course/${course.slug}`)}
                    >
                      View Course
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>No other courses available at the moment.</p>
            )}
          </div>
        </div>

        {/* Updates */}
        <div className="dashboard-section">
          <h3>Updates</h3>
          <ul className="activity-list">
            {updates && updates['new-course'] ? (
              <li>
                ✅ New Course "{updates['new-course'].title}" published by eHaspatal
                <button
                  className="update-link"
                  onClick={() => navigate(updates['new-course'].path)}
                >
                  View Course →
                </button>
              </li>
            ) : (
              <li>No new updates at the moment</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Dashboard