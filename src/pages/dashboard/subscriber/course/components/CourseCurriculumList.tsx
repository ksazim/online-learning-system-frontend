import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../../../utils/auth'
import CourseClassList from './CourseClassList'

const CourseCurriculumList = ({ course, onClose }) => {
  const [curriculums, setCurriculums] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCurriculum, setSelectedCurriculum] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState(null)
  const [successModal, setSuccessModal] = useState({ show: false, message: '' })

  const showSuccess = (message) => {
    setSuccessModal({ show: true, message })
  }

  const closeSuccessModal = () => {
    setSuccessModal({ show: false, message: '' })
  }

  const fetchCurriculums = async () => {
    try {
      const token = getAuthToken()
      if (!token) return
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/course-curriculum-list/${course.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setCurriculums(res.data.list || [])
    } catch (err) {
      console.error('Failed to load curriculums', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelectedCurriculum(null)
    setLoading(true)
    fetchCurriculums()
  }, [course.id])

  const openModal = (content) => {
    setModalContent(content)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalContent(null)
  }

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'chapter', label: 'Chapter' },
    { key: 'name', label: 'Curriculum Name' },
    { key: 'lecture_no', label: 'Lecture No' },
  ]

  const actions = [
    { label: '✏️', type: 'edit', onClick: (item) => (props) => <EditCurriculumModal curriculum={item} showSuccess={showSuccess} {...props} />, tooltip: 'Edit' },
    { label: '🗑️', type: 'delete', onClick: (item) => (props) => <DeleteCurriculumModal curriculum={item} showSuccess={showSuccess} {...props} />, tooltip: 'Delete' },
    { 
      label: '📖', 
      type: 'classes', 
      onClick: (item) => {
        setSelectedCurriculum(item)
      },
      noModal: true,
      tooltip: 'Classes'
    },
  ]

  // Add Curriculum Modal
  const AddCurriculumModal = ({ closeModal }) => {
    const [form, setForm] = useState({
      chapter: '',
      name: '',
      lecture_no: '',
      course_id: course.id
    })
    const [errors, setErrors] = useState({})
    const [loadingSubmit, setLoadingSubmit] = useState(false)

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const validate = () => {
      const newErrors = {}
      if (!form.chapter.trim()) newErrors.chapter = 'Chapter is required'
      if (!form.name.trim()) newErrors.name = 'Curriculum name is required'
      if (form.lecture_no && isNaN(form.lecture_no)) newErrors.lecture_no = 'Lecture number must be a number'
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      if (!validate()) return

      setLoadingSubmit(true)
      try {
        const token = getAuthToken()
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-curriculum-create`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        showSuccess('Curriculum created successfully!')
        closeModal()
        fetchCurriculums()
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          setErrors(err.response.data.errors)
        } else {
          alert(err.response?.data?.message || 'Failed to create curriculum')
        }
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Add New Curriculum</h3>
        <div>
          <label>Chapter *</label>
          <input
            name="chapter"
            value={form.chapter}
            onChange={handleChange}
            placeholder="e.g., Chapter 1"
            required
            style={{ borderColor: errors.chapter ? '#dc2626' : '' }}
          />
          {errors.chapter && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.chapter}</p>}
        </div>
        <div>
          <label>Curriculum Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Introduction to Programming"
            required
            style={{ borderColor: errors.name ? '#dc2626' : '' }}
          />
          {errors.name && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
        </div>
        <div>
          <label>Lecture Number</label>
          <input
            name="lecture_no"
            value={form.lecture_no}
            onChange={handleChange}
            placeholder="5"
            type="number"
            style={{ borderColor: errors.lecture_no ? '#dc2626' : '' }}
          />
          {errors.lecture_no && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.lecture_no}</p>}
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loadingSubmit}>
            {loadingSubmit ? 'Creating...' : 'Save'}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Edit Curriculum Modal
  const EditCurriculumModal = ({ curriculum, closeModal, showSuccess }) => {
    const [form, setForm] = useState({
      chapter: curriculum.chapter || '',
      name: curriculum.name || '',
      lecture_no: curriculum.lecture_no || '',
    })
    const [errors, setErrors] = useState({})
    const [loadingSubmit, setLoadingSubmit] = useState(false)

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const validate = () => {
      const newErrors = {}
      if (!form.chapter.trim()) newErrors.chapter = 'Chapter is required'
      if (!form.name.trim()) newErrors.name = 'Curriculum name is required'
      if (form.lecture_no && isNaN(form.lecture_no)) newErrors.lecture_no = 'Lecture number must be a number'
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      if (!validate()) return

      setLoadingSubmit(true)
      try {
        const token = getAuthToken()
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-curriculum-update/${curriculum.id}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        showSuccess('Curriculum updated successfully!')
        closeModal()
        fetchCurriculums()
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          setErrors(err.response.data.errors)
        } else {
          alert(err.response?.data?.message || 'Failed to update curriculum')
        }
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Edit Curriculum</h3>
        <div>
          <label>Chapter *</label>
          <input
            name="chapter"
            value={form.chapter}
            onChange={handleChange}
            required
            style={{ borderColor: errors.chapter ? '#dc2626' : '' }}
          />
          {errors.chapter && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.chapter}</p>}
        </div>
        <div>
          <label>Curriculum Name *</label>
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
          <label>Lecture Number</label>
          <input
            name="lecture_no"
            value={form.lecture_no}
            onChange={handleChange}
            type="number"
            style={{ borderColor: errors.lecture_no ? '#dc2626' : '' }}
          />
          {errors.lecture_no && <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.lecture_no}</p>}
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loadingSubmit}>
            {loadingSubmit ? 'Updating...' : 'Update'}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Delete Curriculum Modal
  const DeleteCurriculumModal = ({ curriculum, closeModal, showSuccess }) => {
    const [loadingSubmit, setLoadingSubmit] = useState(false)
    const [confirmText, setConfirmText] = useState('')

    const handleDelete = async () => {
      if (confirmText.toLowerCase() !== 'delete') {
        alert('Please type "DELETE" to confirm')
        return
      }

      setLoadingSubmit(true)
      try {
        const token = getAuthToken()
        await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-curriculum-delete/${curriculum.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        showSuccess('Curriculum deleted successfully!')
        closeModal()
        fetchCurriculums()
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || 'Failed to delete curriculum')
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <div>
        <h3>Delete Curriculum</h3>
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
          Are you sure you want to delete the curriculum <strong>"{curriculum.name}"</strong>?
        </p>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          This will permanently delete all associated classes and content.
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
            disabled={loadingSubmit || confirmText.toLowerCase() !== 'delete'}
            style={{ 
              background: '#dc2626',
              opacity: (loadingSubmit || confirmText.toLowerCase() !== 'delete') ? 0.5 : 1
            }}
          >
            {loadingSubmit ? 'Deleting...' : 'Delete Curriculum'}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
            Cancel
          </button>
        </div>
      </div>
    )
  }

  const handleActionClick = (action, item) => {
    if (action.noModal) {
      action.onClick(item)
    } else {
      openModal(() => action.onClick(item))
    }
  }

  // Minimized sidebar view
  if (selectedCurriculum) {
    return (
      <>
        <div className="drill-down-container">
          <div className="drill-down-sidebar">
            <div className="drill-down-sidebar-header">
              <h4>{course.name} - Curriculum</h4>
              <button className="close-btn-mini" onClick={onClose}>✕</button>
            </div>
            <div className="drill-down-sidebar-actions">
              <button 
                className="sidebar-add-btn" 
                onClick={() => openModal(() => <AddCurriculumModal closeModal={closeModal} />)}
              >
                + Add Curriculum
              </button>
            </div>
            <div className="drill-down-sidebar-list">
              {curriculums.map((item) => (
                <div
                  key={item.id}
                  className={`drill-down-sidebar-item ${
                    selectedCurriculum?.id === item.id ? 'active' : ''
                  }`}
                >
                  <div 
                    className="sidebar-item-info"
                    onClick={() => setSelectedCurriculum(item)}
                  >
                    <span className="item-name">{item.name}</span>
                    <span className="item-code">{item.chapter}</span>
                  </div>
                  <div className="sidebar-item-actions">
                    {actions.filter(a => a.type !== 'classes').map((action, idx) => (
                      <button
                        key={idx}
                        className="sidebar-action-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleActionClick(action, item)
                        }}
                        title={action.tooltip}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <CourseClassList 
            curriculum={selectedCurriculum}
            course={course}
            onClose={() => setSelectedCurriculum(null)}
          />

          {/* Modal */}
          {modalOpen && (
            <div className="modal-overlay" onClick={closeModal}>
              <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
              >
                <button className="modal-close" onClick={closeModal}>
                  &times;
                </button>
                {typeof modalContent === 'function'
                  ? modalContent({ closeModal, fetchData: fetchCurriculums })
                  : modalContent}
              </div>
            </div>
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

  // Full table view
  return (
    <>
      <div className="drill-down-container">
        <div className="drill-down-main">
          <div className="drill-down-header">
            <h3>{course.name} - Curriculum</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="add-btn" 
                onClick={() => openModal(() => <AddCurriculumModal closeModal={closeModal} />)}
              >
                + Add Curriculum
              </button>
              <button className="close-btn" onClick={onClose}>
                ✕
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading curriculum...</p>
          ) : curriculums.length === 0 ? (
            <p>No curriculum found for this course.</p>
          ) : (
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {curriculums.map((item) => (
                    <tr key={item.id}>
                      {columns.map((col) => (
                        <td key={col.key}>
                          {col.render ? col.render(item) : item[col.key]}
                        </td>
                      ))}
                      <td className="actions-cell">
                        {actions.map((action, idx) => (
                          <button
                            key={idx}
                            className={`action-btn ${action.type}`}
                            onClick={() => handleActionClick(action, item)}
                            title={action.tooltip}
                          >
                            {action.label}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal */}
        {modalOpen && (
          <div className="modal-overlay" onClick={closeModal}>
            <div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="modal-close" onClick={closeModal}>
                &times;
              </button>
              {typeof modalContent === 'function'
                ? modalContent({ closeModal, fetchData: fetchCurriculums })
                : modalContent}
            </div>
          </div>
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

export default CourseCurriculumList