import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../utils/auth'
import './style/NormalListView.css'

const AdminListPage = ({ title, endpoint, columns, actions, onAdd }) => {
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

  const openModal = (content) => {
    setModalContent(content)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalContent(null)
  }

  if (loading) return <p>Loading {title}...</p>
  if (error) return <p>{error}</p>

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
                        onClick={() => openModal(() => action.onClick(item))}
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
