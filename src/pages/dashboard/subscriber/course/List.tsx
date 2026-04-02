import AdminListPage from '../../components/ListView'
import { useState, useEffect } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../../utils/auth'
import CourseCurriculumList from './components/CourseCurriculumList'

const CoursesAdmin = () => {
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [successModal, setSuccessModal] = useState({ show: false, message: '' })

  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const showSuccess = (message) => {
    setSuccessModal({ show: true, message })
    // Trigger refresh of the list
    setRefreshTrigger(prev => prev + 1)
  }

  const closeSuccessModal = () => {
    setSuccessModal({ show: false, message: '' })
  }

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Course Name' },
    { key: 'course_code', label: 'Code' },
    { key: 'category', label: 'Category', render: (item) => item.category?.name || '-' },
    { key: 'instructor', label: 'Instructor', render: (item) => item.instructor?.name || '-' },
    { key: 'level', label: 'Level' },
    { key: 'duration', label: 'Duration' },
    { key: 'course_fee', label: 'Fee', render: (item) => item.course_fee || '-' },
  ]

  const actions = [
    { label: '✏️', type: 'edit', onClick: (item) => (props) => <EditCourseModal course={item} {...props} />, tooltip: 'Edit' },
    { label: '🗑️', type: 'delete', onClick: (item) => (props) => <DeleteCourseModal course={item} {...props} />, tooltip: 'Delete' },
    { label: '👁️', type: 'view', onClick: (item) => (props) => <ViewCourseModal course={item} {...props} />, tooltip: 'View' },
    { 
      label: '📚', 
      type: 'curriculum', 
      onClick: (item) => {
        setSelectedCourse(item)
      },
      noModal: true,
      tooltip: 'Curriculum'
    },
  ]

  // Add course modal component
  const AddCourseModal = ({ closeModal, fetchData }) => {
    const [form, setForm] = useState({
      name: '',
      course_code: '',
      course_description: '',
      course_overview: '',
      course_outcome: '',
      prospective_students: '',
      category_id: '',
      instructor_id: '',
      duration: '',
      lecture_no: '',
      level: 'beginner',
      mode: 'live-online',
      language: 'bengali',
      job_placement: 'no',
      course_fee: '',
    })
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [instructors, setInstructors] = useState([])

    useEffect(() => {
      fetchInstructors()
    }, [])

    const fetchInstructors = async () => {
      try {
        const token = getAuthToken()
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/system/instructors`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        setInstructors(response.data.list || [])
      } catch (err) {
        console.error('Error fetching instructors:', err)
      }
    }

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      // Clear error when user starts typing
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const validate = () => {
      const newErrors = {}
      
      if (!form.name.trim()) newErrors.name = 'Course name is required'
      if (!form.course_description.trim()) newErrors.course_description = 'Course description is required'
      if (!form.level) newErrors.level = 'Level is required'
      
      // Optional validations
      if (form.course_fee && isNaN(form.course_fee)) {
        newErrors.course_fee = 'Course fee must be a number'
      }
      if (form.lecture_no && isNaN(form.lecture_no)) {
        newErrors.lecture_no = 'Lecture number must be a number'
      }

      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) {
        return
      }

      setLoading(true)
      try {
        const token = getAuthToken()
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-create`,
          form,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        
        showSuccess('Course created successfully!', closeModal)
        // No need to call fetchData here as refreshTrigger will handle it
      } catch (err) {
        console.error(err)
        // if (err.response?.data?.errors) {
        //   setErrors(err.response.data.errors)
        // } else {
        //   alert(err.response?.data?.message || 'Failed to create course')
        // }
      } finally {
        setLoading(false)
      }
    }

    return (
      <form onSubmit={handleSubmit} style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Add New Course</h3>
        <div>
          <label>Course Name *</label>
          <input 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            required 
            style={{ borderColor: errors.name ? '#dc2626' : '' }}
          />
          {errors.name && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
        </div>
        <div>
          <label>Course Code</label>
          <input name="course_code" value={form.course_code} onChange={handleChange} placeholder="CS-101" />
        </div>
        <div>
          <label>Instructor</label>
          <select 
            name="instructor_id" 
            value={form.instructor_id} 
            onChange={handleChange}
          >
            <option value="">Select Instructor (Optional)</option>
            {instructors.map(instructor => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Course Description *</label>
          <textarea 
            name="course_description" 
            value={form.course_description} 
            onChange={handleChange} 
            rows="3" 
            required 
            style={{ borderColor: errors.course_description ? '#dc2626' : '' }}
          />
          {errors.course_description && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.course_description}</p>}
        </div>
        <div>
          <label>Course Overview</label>
          <textarea name="course_overview" value={form.course_overview} onChange={handleChange} rows="3" />
        </div>
        <div>
          <label>Course Outcome</label>
          <textarea name="course_outcome" value={form.course_outcome} onChange={handleChange} rows="3" />
        </div>
        <div>
          <label>Prospective Students</label>
          <textarea name="prospective_students" value={form.prospective_students} onChange={handleChange} rows="2" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Duration</label>
            <input name="duration" value={form.duration} onChange={handleChange} placeholder="8 Weeks" />
          </div>
          <div>
            <label>Lecture No</label>
            <input 
              name="lecture_no" 
              value={form.lecture_no} 
              onChange={handleChange} 
              placeholder="24" 
              style={{ borderColor: errors.lecture_no ? '#dc2626' : '' }}
            />
            {errors.lecture_no && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.lecture_no}</p>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Level *</label>
            <select 
              name="level" 
              value={form.level} 
              onChange={handleChange} 
              required
              style={{ borderColor: errors.level ? '#dc2626' : '' }}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            {errors.level && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.level}</p>}
          </div>
          <div>
            <label>Mode</label>
            <select name="mode" value={form.mode} onChange={handleChange}>
              <option value="live-online">Live Online</option>
              <option value="offline">Offline</option>
              <option value="recorded-video">Recorded Video</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Language</label>
            <select name="language" value={form.language} onChange={handleChange}>
              <option value="bengali">Bengali</option>
              <option value="english">English</option>
            </select>
          </div>
          <div>
            <label>Job Placement</label>
            <select name="job_placement" value={form.job_placement} onChange={handleChange}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
        <div>
          <label>Course Fee</label>
          <input 
            name="course_fee" 
            value={form.course_fee} 
            onChange={handleChange} 
            placeholder="5000 BDT" 
            style={{ borderColor: errors.course_fee ? '#dc2626' : '' }}
          />
          {errors.course_fee && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.course_fee}</p>}
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Save'}
          </button>
          <button type="button" onClick={closeModal} disabled={loading}>Cancel</button>
        </div>
      </form>
    )
  }

  const EditCourseModal = ({ course, closeModal, fetchData }) => {
    const [form, setForm] = useState({
      name: course.name || '',
      course_code: course.course_code || '',
      course_description: course.course_description || '',
      course_overview: course.course_overview || '',
      course_outcome: course.course_outcome || '',
      prospective_students: course.prospective_students || '',
      category_id: course.category_id || '',
      instructor_id: course.instructor_id || '',
      duration: course.duration || '',
      lecture_no: course.lecture_no || '',
      level: course.level || 'beginner',
      mode: course.mode || 'live-online',
      language: course.language || 'bengali',
      job_placement: course.job_placement || 'no',
      course_fee: course.course_fee || '',
    })
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [instructors, setInstructors] = useState([])

    useEffect(() => {
      fetchInstructors()
    }, [])

    const fetchInstructors = async () => {
      try {
        const token = getAuthToken()
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/system/instructors`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        setInstructors(response.data.list || [])
      } catch (err) {
        console.error('Error fetching instructors:', err)
      }
    }

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const validate = () => {
      const newErrors = {}
      
      if (!form.name.trim()) newErrors.name = 'Course name is required'
      if (!form.course_description.trim()) newErrors.course_description = 'Course description is required'
      if (!form.level) newErrors.level = 'Level is required'
      
      if (form.course_fee && isNaN(form.course_fee)) {
        newErrors.course_fee = 'Course fee must be a number'
      }
      if (form.lecture_no && isNaN(form.lecture_no)) {
        newErrors.lecture_no = 'Lecture number must be a number'
      }

      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) {
        return
      }

      setLoading(true)
      try {
        const token = getAuthToken()
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-update/${course.id}`,
          form,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        
        showSuccess('Course updated successfully!', closeModal)
        // No need to call fetchData here as refreshTrigger will handle it
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          setErrors(err.response.data.errors)
        } else {
          alert(err.response?.data?.message || 'Failed to update course')
        }
      } finally {
        setLoading(false)
      }
    }

    return (
      <form onSubmit={handleSubmit} style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Edit Course</h3>
        <div>
          <label>Course Name *</label>
          <input 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            required 
            style={{ borderColor: errors.name ? '#dc2626' : '' }}
          />
          {errors.name && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
        </div>
        <div>
          <label>Course Code</label>
          <input name="course_code" value={form.course_code} onChange={handleChange} />
        </div>
        <div>
          <label>Instructor {form.instructor_id}</label>
          <select 
            name="instructor_id" 
            value={form.instructor_id} 
            onChange={handleChange}
          >
            <option value="">Select Instructor (Optional)</option>
            {instructors.map(instructor => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Course Description *</label>
          <textarea 
            name="course_description" 
            value={form.course_description} 
            onChange={handleChange} 
            rows="3" 
            required 
            style={{ borderColor: errors.course_description ? '#dc2626' : '' }}
          />
          {errors.course_description && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.course_description}</p>}
        </div>
        <div>
          <label>Course Overview</label>
          <textarea name="course_overview" value={form.course_overview} onChange={handleChange} rows="3" />
        </div>
        <div>
          <label>Course Outcome</label>
          <textarea name="course_outcome" value={form.course_outcome} onChange={handleChange} rows="3" />
        </div>
        <div>
          <label>Prospective Students</label>
          <textarea name="prospective_students" value={form.prospective_students} onChange={handleChange} rows="2" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Duration</label>
            <input name="duration" value={form.duration} onChange={handleChange} />
          </div>
          <div>
            <label>Lecture No</label>
            <input 
              name="lecture_no" 
              value={form.lecture_no} 
              onChange={handleChange} 
              style={{ borderColor: errors.lecture_no ? '#dc2626' : '' }}
            />
            {errors.lecture_no && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.lecture_no}</p>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Level *</label>
            <select 
              name="level" 
              value={form.level} 
              onChange={handleChange} 
              required
              style={{ borderColor: errors.level ? '#dc2626' : '' }}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label>Mode</label>
            <select name="mode" value={form.mode} onChange={handleChange}>
              <option value="live-online">Live Online</option>
              <option value="offline">Offline</option>
              <option value="recorded-video">Recorded Video</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Language</label>
            <select name="language" value={form.language} onChange={handleChange}>
              <option value="bengali">Bengali</option>
              <option value="english">English</option>
            </select>
          </div>
          <div>
            <label>Job Placement</label>
            <select name="job_placement" value={form.job_placement} onChange={handleChange}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
        <div>
          <label>Course Fee</label>
          <input 
            name="course_fee" 
            value={form.course_fee} 
            onChange={handleChange} 
            style={{ borderColor: errors.course_fee ? '#dc2626' : '' }}
          />
          {errors.course_fee && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.course_fee}</p>}
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update'}
          </button>
          <button type="button" onClick={closeModal} disabled={loading}>Cancel</button>
        </div>
      </form>
    )
  }

  const DeleteCourseModal = ({ course, closeModal, fetchData }) => {
    const [loading, setLoading] = useState(false)
    const [confirmText, setConfirmText] = useState('')

    const handleDelete = async () => {
      if (confirmText.toLowerCase() !== 'delete') {
        alert('Please type "DELETE" to confirm')
        return
      }

      setLoading(true)
      try {
        const token = getAuthToken()
        await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-delete/${course.id}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        
        showSuccess('Course deleted successfully!', closeModal)
        // No need to call fetchData here as refreshTrigger will handle it
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || 'Failed to delete course')
      } finally {
        setLoading(false)
      }
    }

    return (
      <div>
        <h3>Delete Course</h3>
        <div style={{ 
          background: '#fef2f2', 
          border: '1px solid #fecaca', 
          padding: '12px', 
          borderRadius: '8px', 
          marginBottom: '16px' 
        }}>
          <p style={{ color: '#991b1b', margin: 0, fontSize: '14px' }}>
            ⚠️ Warning: This action cannot be undone!
          </p>
        </div>
        <p style={{ marginBottom: '16px' }}>
          Are you sure you want to delete the course <strong>"{course.name}"</strong>?
        </p>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          This will permanently delete all associated curriculum, classes, and content.
        </p>
        <div style={{ marginBottom: '16px' }}>
          <label>Type <strong>DELETE</strong> to confirm:</label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            style={{ marginTop: '8px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            type="button" 
            onClick={handleDelete}
            disabled={loading || confirmText.toLowerCase() !== 'delete'}
            style={{ 
              background: '#dc2626',
              opacity: (loading || confirmText.toLowerCase() !== 'delete') ? 0.5 : 1
            }}
          >
            {loading ? 'Deleting...' : 'Delete Course'}
          </button>
          <button type="button" onClick={closeModal} disabled={loading}>
            Cancel
          </button>
        </div>
      </div>
    )
  }

  const ViewCourseModal = ({ course, closeModal }) => {
    return (
      <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Course Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p><strong>Name:</strong> {course.name}</p>
          <p><strong>Course Code:</strong> {course.course_code || 'N/A'}</p>
          <p><strong>Instructor:</strong> {course.instructor?.name || 'N/A'}</p>
          <p><strong>Description:</strong> {course.course_description}</p>
          <p><strong>Level:</strong> {course.level}</p>
          <p><strong>Mode:</strong> {course.mode}</p>
          <p><strong>Language:</strong> {course.language}</p>
          <p><strong>Duration:</strong> {course.duration || 'N/A'}</p>
          <p><strong>Course Fee:</strong> {course.course_fee || 'N/A'}</p>
        </div>
        <button type="button" onClick={closeModal} style={{ marginTop: '20px' }}>
          Close
        </button>
      </div>
    )
  }

  const handleCourseSelect = (course) => {
    setSelectedCourse(course)
  }

  return (
    <>
      <div className="courses-admin-container">
        <AdminListPage
          title="Courses"
          endpoint={`${import.meta.env.VITE_API_BASE_URL}/admin/course-list`}
          columns={columns}
          actions={actions}
          onAdd={(props) => <AddCourseModal {...props} />}
          isMinimized={!!selectedCourse}
          selectedItem={selectedCourse}
          onItemSelect={handleCourseSelect}
          refreshTrigger={refreshTrigger}
        />
        
        {selectedCourse && (
          <CourseCurriculumList 
            course={selectedCourse} 
            onClose={() => setSelectedCourse(null)}
          />
        )}
      </div>

      {/* Success Modal */}
      {successModal.show && (
        <div className="modal-overlay" onClick={closeSuccessModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '48px', 
                marginBottom: '16px',
                color: '#10b981'
              }}>
                ✓
              </div>
              <h3 style={{ marginBottom: '12px', color: '#111827' }}>Success!</h3>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>{successModal.message}</p>
              <button 
                type="button" 
                onClick={closeSuccessModal}
                style={{ 
                  background: '#10b981',
                  width: '100%'
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CoursesAdmin