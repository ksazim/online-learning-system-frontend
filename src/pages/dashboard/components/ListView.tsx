import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import './style/ListView.css'

const AdminListPage = ({ 
  title, 
  endpoint, 
  columns, 
  actions, 
  onAdd,
  isMinimized = false,
  selectedItem = null,
  onItemSelect = null,
  refreshTrigger = 0
}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState(null)

  const fetchData = async () => {
    try {
      const token = getAuthToken()
      if (!token) return
      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setData(res.data.list || [])
    } catch (err) {
      console.error('Failed to load data', err)
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [endpoint])

  // Watch for refreshTrigger changes to refetch data
  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchData()
    }
  }, [refreshTrigger])

  const openModal = (content) => {
    setModalContent(content)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalContent(null)
  }

  const handleActionClick = (action, item) => {
    if (action.noModal) {
      action.onClick(item)
    } else {
      openModal(() => action.onClick(item))
    }
  }

  if (loading) return <p>Loading {title}...</p>
  if (error) return <p>{error}</p>

  // Minimized sidebar view
  if (isMinimized) {
    return (
      <>
        <div className="drill-down-sidebar">
          <div className="drill-down-sidebar-header">
            <h4>{title}</h4>
          </div>
          <div className="drill-down-sidebar-actions">
            {onAdd && (
              <button 
                className="sidebar-add-btn" 
                onClick={() => openModal(onAdd)}
              >
                + Add New
              </button>
            )}
          </div>
          <div className="drill-down-sidebar-list">
            {data.map((item) => (
              <div
                key={item.id}
                className={`drill-down-sidebar-item ${
                  selectedItem?.id === item.id ? 'active' : ''
                }`}
              >
                <div 
                  className="sidebar-item-info"
                  onClick={() => onItemSelect && onItemSelect(item)}
                >
                  <span className="item-name">{item.name}</span>
                  <span className="item-code">{item.course_code || item.class_number || ''}</span>
                </div>
                <div className="sidebar-item-actions">
                  {actions.filter(a => a.type !== 'curriculum').map((action, idx) => (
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
                ? modalContent({ closeModal, fetchData })
                : modalContent}
            </div>
          </div>
        )}
      </>
    )
  }

  // Full table view
  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <h2>{title}</h2>
        {onAdd && (
          <button className="add-btn" onClick={() => openModal(onAdd)}>
            + Add New
          </button>
        )}
      </div>
      {data.length === 0 ? (
        <p>No {title} found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                {actions && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(item) : item[col.key]}
                    </td>
                  ))}
                  {actions && (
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
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
              ? modalContent({ closeModal, fetchData })
              : modalContent}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminListPage