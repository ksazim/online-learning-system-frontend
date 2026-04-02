import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../../../utils/auth'
import ClassContentList from './ClassContentList'

const CourseClassList = ({ curriculum, course, onClose }) => {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedClass, setSelectedClass] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState(null)

  const fetchClasses = async () => {
    try {
      const token = getAuthToken()
      if (!token) return
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-list/${curriculum.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setClasses(res.data.list || [])
    } catch (err) {
      console.error('Failed to load classes', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelectedClass(null)
    setLoading(true)
    fetchClasses()
  }, [curriculum.id])

  const openModal = (content) => {
    setModalContent(content)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalContent(null)
  }

  // Delete Class Handler
  const handleDeleteClass = async (classItem) => {
    if (!window.confirm(`Are you sure you want to delete "${classItem.class_topic}"?`)) {
      return
    }

    try {
      const token = getAuthToken()
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-delete/${classItem.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      alert('Class deleted successfully')
      fetchClasses()
      if (selectedClass?.id === classItem.id) {
        setSelectedClass(null)
      }
    } catch (err) {
      console.error('Error deleting class:', err)
      alert(err.response?.data?.message || 'Failed to delete class')
    }
  }

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'class_topic', label: 'Class Topic' },
    { key: 'free', label: 'Free', render: (item) => item.free === 'yes' ? '✅' : '❌' },
  ]

  const actions = [
    { label: '✏️', type: 'edit', onClick: (item) => (props) => <EditClassModal classItem={item} {...props} />, tooltip: 'Edit' },
    { label: '🗑️', type: 'delete', onClick: (item) => handleDeleteClass(item), tooltip: 'Delete', noModal: true },
    { 
      label: '📄', 
      type: 'content', 
      onClick: (item) => {
        setSelectedClass(item)
      },
      noModal: true,
      tooltip: 'Class Content'
    },
  ]

  // Add Class Modal
  const AddClassModal = ({ closeModal }) => {
    const [form, setForm] = useState({
      class_topic: '',
      free: 'no',
      course_curriculum_id: curriculum.id,
      course_id: course.id
    })
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      setSubmitting(true)
      setError('')

      try {
        const token = getAuthToken()
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-create`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        alert('Class created successfully: ' + form.class_topic)
        closeModal()
        fetchClasses()
      } catch (err) {
        console.error('Error creating class:', err)
        setError(err.response?.data?.message || 'Failed to create class. Please try again.')
      } finally {
        setSubmitting(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Add New Class</h3>
        
        {error && (
          <div style={{ 
            padding: '12px', 
            backgroundColor: '#fee2e2', 
            color: '#991b1b', 
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '12px'
          }}>
            {error}
          </div>
        )}

        <div>
          <label>Class Topic *</label>
          <input
            name="class_topic"
            value={form.class_topic}
            onChange={handleChange}
            placeholder="Introduction to Variables"
            required
            disabled={submitting}
          />
        </div>
        <div>
          <label>Free Access</label>
          <select
            name="free"
            value={form.free}
            onChange={handleChange}
            required
            disabled={submitting}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={closeModal} disabled={submitting}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Edit Class Modal
  const EditClassModal = ({ classItem, closeModal }) => {
    const [form, setForm] = useState({
      class_topic: classItem.class_topic || '',
      free: classItem.free || 'no',
      course_curriculum_id: curriculum.id,
      course_id: course.id
    })
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      setSubmitting(true)
      setError('')

      try {
        const token = getAuthToken()
        const response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-update/${classItem.id}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        alert('Class updated successfully: ' + form.class_topic)
        closeModal()
        fetchClasses()
        
        // Update selected class if it's the one being edited
        if (selectedClass?.id === classItem.id) {
          setSelectedClass({ ...selectedClass, ...form })
        }
      } catch (err) {
        console.error('Error updating class:', err)
        setError(err.response?.data?.message || 'Failed to update class. Please try again.')
      } finally {
        setSubmitting(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Edit Class</h3>
        
        {error && (
          <div style={{ 
            padding: '12px', 
            backgroundColor: '#fee2e2', 
            color: '#991b1b', 
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '12px'
          }}>
            {error}
          </div>
        )}

        <div>
          <label>Class Topic *</label>
          <input
            name="class_topic"
            value={form.class_topic}
            onChange={handleChange}
            required
            disabled={submitting}
          />
        </div>
        <div>
          <label>Free Access</label>
          <select
            name="free"
            value={form.free}
            onChange={handleChange}
            required
            disabled={submitting}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update'}
          </button>
          <button type="button" onClick={closeModal} disabled={submitting}>
            Cancel
          </button>
        </div>
      </form>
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
  if (selectedClass) {
    return (
      <div className="drill-down-container">
        <div className="drill-down-sidebar">
          <div className="drill-down-sidebar-header">
            <h4>{curriculum.name} - Classes</h4>
            <button className="close-btn-mini" onClick={onClose}>✕</button>
          </div>
          <div className="drill-down-sidebar-actions">
            <button 
              className="sidebar-add-btn" 
              onClick={() => openModal(() => <AddClassModal closeModal={closeModal} />)}
            >
              + Add Class
            </button>
          </div>
          <div className="drill-down-sidebar-list">
            {classes.map((item) => (
              <div
                key={item.id}
                className={`drill-down-sidebar-item ${
                  selectedClass?.id === item.id ? 'active' : ''
                }`}
              >
                <div 
                  className="sidebar-item-info"
                  onClick={() => setSelectedClass(item)}
                >
                  <span className="item-name">{item.class_topic}</span>
                  <span className="item-code">{item.free === 'yes' ? 'Free' : 'Paid'}</span>
                </div>
                <div className="sidebar-item-actions">
                  {actions.filter(a => a.type !== 'content').map((action, idx) => (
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
        <ClassContentList 
          courseClass={selectedClass}
          curriculum={curriculum}
          course={course}
          onClose={() => setSelectedClass(null)}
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
                ? modalContent({ closeModal, fetchData: fetchClasses })
                : modalContent}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Full table view
  return (
    <div className="drill-down-container">
      <div className="drill-down-main">
        <div className="drill-down-header">
          <h3>{curriculum.name} - Classes</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="add-btn" 
              onClick={() => openModal(() => <AddClassModal closeModal={closeModal} />)}
            >
              + Add Class
            </button>
            <button className="close-btn" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>
        {loading ? (
          <p>Loading classes...</p>
        ) : classes.length === 0 ? (
          <p>No classes found for this curriculum.</p>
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
                {classes.map((item) => (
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
              ? modalContent({ closeModal, fetchData: fetchClasses })
              : modalContent}
          </div>
        </div>
      )}
    </div>
  )
}

export default CourseClassList