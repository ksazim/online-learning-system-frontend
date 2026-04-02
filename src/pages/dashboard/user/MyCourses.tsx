import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import { useNavigate } from 'react-router-dom'
import './style/MyCourses.css'

const MyCourses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = getAuthToken()
        if (!token) return

        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/dashboard/courses`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        setCourses(res.data.list || [])
      } catch (error) {
        console.error('Failed to load courses', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  if (loading) return <p>Loading courses...</p>

  if (courses.length === 0)
    return <p>You are not enrolled in any courses yet.</p>

  return (
    <div className="my-courses-page">
      <h2>My Courses</h2>

      <div className="courses-grid">
        {courses.map((enrollment) => (
          <div className="course-card" key={enrollment.id}>
            <h3>{enrollment.course.name}</h3>
            <p>{enrollment.course.course_description}</p>

            <div className="course-details">
              <span><strong>Batch:</strong> {enrollment.batch_no}</span>
              <span><strong>Slot:</strong> {enrollment.slot}</span>
              <span><strong>Status:</strong> {enrollment.status}</span>
              <span><strong>Level:</strong> {enrollment.course.level}</span>
              <span><strong>Mode:</strong> {enrollment.course.mode}</span>
              <span><strong>Language:</strong> {enrollment.course.language}</span>
              <span><strong>Duration:</strong> {enrollment.course.duration}</span>
              <span><strong>Lectures:</strong> {enrollment.course.lecture_no}</span>
            </div>

            <div className="course-footer">
              <span className={`payment ${enrollment.payment_status}`}>
                Payment: {enrollment.payment_status.toUpperCase()} ({enrollment.payment} BDT)
              </span>

              {/* Go to Course Button */}
              <button
                className="go-course-btn"
                onClick={() => navigate(`/course/${enrollment.course.slug}`)}
              >
                Go to Course
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyCourses
