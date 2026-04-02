import { useState, useEffect } from 'react';
import axios from 'axios';
import { getAuthToken } from '../../../../utils/auth';

const ContactList = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  });

  const [viewModal, setViewModal] = useState({ open: false, contact: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, contact: null });
  const [deleting, setDeleting] = useState(false);

  const fetchContacts = async (page = 1) => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/contacts`,
        {
          params: { page, per_page: pagination.per_page },
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setContacts(response.data.list || []);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleDelete = async () => {
    if (!deleteModal.contact) return;

    setDeleting(true);
    try {
      const token = getAuthToken();
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/admin/contacts/${deleteModal.contact.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Contact deleted successfully');
      setDeleteModal({ open: false, contact: null });
      fetchContacts(pagination.current_page);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete contact');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && pagination.current_page === 1) {
    return <div className="loading">Loading contacts...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="admin-list-page">
      <div className="page-header">
        <h2>Contacts</h2>
        <div className="page-info">
          Showing {contacts.length} of {pagination.total} messages
        </div>
      </div>

      <div className="table-container">
        {contacts.length === 0 ? (
          <div className="no-data">No contacts found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Received</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  <td>{contact.id}</td>
                  <td>{contact.name}</td>
                  <td>{contact.email || 'N/A'}</td>
                  <td>{contact.phone || 'N/A'}</td>
                  <td>
                    {contact.created_at
                      ? new Date(contact.created_at).toLocaleDateString()
                      : 'N/A'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-view"
                        onClick={() => setViewModal({ open: true, contact })}
                      >
                        View
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => setDeleteModal({ open: true, contact })}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination.last_page > 1 && (
        <div className="pagination">
          <button
            disabled={pagination.current_page === 1 || loading}
            onClick={() => fetchContacts(pagination.current_page - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.current_page} of {pagination.last_page}
          </span>

          <button
            disabled={pagination.current_page === pagination.last_page || loading}
            onClick={() => fetchContacts(pagination.current_page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* View Modal */}
      {viewModal.open && (
        <ViewContactModal
          contact={viewModal.contact}
          onClose={() => setViewModal({ open: false, contact: null })}
        />
      )}

      {/* Delete Modal */}
      {deleteModal.open && (
        <DeleteModal
          contact={deleteModal.contact}
          onClose={() => setDeleteModal({ open: false, contact: null })}
          onConfirm={handleDelete}
          isDeleting={deleting}
        />
      )}
    </div>
  );
};

/* ================= View Modal ================= */

const ViewContactModal = ({ contact, onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Contact Message</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="detail-section">
            <h4>User Information</h4>
            <div className="detail-grid">
              <div><strong>Name:</strong> {contact.name}</div>
              <div><strong>Email:</strong> {contact.email || 'N/A'}</div>
              <div><strong>Phone:</strong> {contact.phone || 'N/A'}</div>
              <div>
                <strong>Received:</strong>{' '}
                {new Date(contact.created_at).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h4>Message</h4>
            <div className="message-box">
              {contact.message}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

/* ================= Delete Modal ================= */

const DeleteModal = ({ contact, onClose, onConfirm, isDeleting }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Confirm Delete</h3>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>

      <div className="modal-body">
        <p>
          Delete message from <strong>{contact.name}</strong>?
        </p>
        <p className="warning-text">This action cannot be undone.</p>
      </div>

      <div className="modal-footer">
        <button onClick={onClose} disabled={isDeleting}>
          Cancel
        </button>
        <button className="btn-danger" onClick={onConfirm} disabled={isDeleting}>
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  </div>
);

export default ContactList;
