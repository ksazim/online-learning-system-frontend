import { useState, useEffect } from 'react';
import axios from 'axios';
import { getAuthToken } from '../../../../utils/auth';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  });

  // Modal states
  const [viewModal, setViewModal] = useState({ open: false, student: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, student: null });
  const [deletingStudent, setDeletingStudent] = useState(false);

  const fetchStudents = async (page = 1) => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/students`,
        {
          params: { page, per_page: pagination.per_page },
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setStudents(response.data.list || []);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      console.error('Failed to load students:', err);
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handlePageChange = (page) => {
    fetchStudents(page);
  };

  const handleDelete = async () => {
    if (!deleteModal.student) return;

    setDeletingStudent(true);
    try {
      const token = getAuthToken();
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/admin/students/${deleteModal.student.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert('Student deleted successfully');
      setDeleteModal({ open: false, student: null });
      fetchStudents(pagination.current_page);
    } catch (err) {
      console.error('Error deleting student:', err);
      alert(err.response?.data?.message || 'Failed to delete student');
    } finally {
      setDeletingStudent(false);
    }
  };

  if (loading && pagination.current_page === 1) {
    return <div className="loading">Loading Students...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="admin-list-page">
      <div className="page-header">
        <h2>Students</h2>
        <div className="page-info">
          Showing {students.length} of {pagination.total} students
        </div>
      </div>

      <div className="table-container">
        {students.length === 0 ? (
          <div className="no-data">No students found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Enrollments</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>
                  <td>{student.name || 'N/A'}</td>
                  <td>{student.email || 'N/A'}</td>
                  <td>{student.phone || 'N/A'}</td>
                  <td>{student.enrollments_count || 0}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-view"
                        onClick={() => setViewModal({ open: true, student })}
                      >
                        View
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => setDeleteModal({ open: true, student })}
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
            onClick={() => handlePageChange(pagination.current_page - 1)}
            disabled={pagination.current_page === 1 || loading}
            className="pagination-btn"
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {pagination.current_page} of {pagination.last_page}
          </div>

          <button
            onClick={() => handlePageChange(pagination.current_page + 1)}
            disabled={pagination.current_page === pagination.last_page || loading}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}

      {/* View Modal */}
      {viewModal.open && (
        <ViewStudentModal
          student={viewModal.student}
          onClose={() => setViewModal({ open: false, student: null })}
          onRefresh={() => fetchStudents(pagination.current_page)}
        />
      )}

      {/* Delete Modal */}
      {deleteModal.open && (
        <DeleteModal
          student={deleteModal.student}
          onClose={() => setDeleteModal({ open: false, student: null })}
          onConfirm={handleDelete}
          isDeleting={deletingStudent}
        />
      )}
    </div>
  );
};

// View Student Modal Component
const ViewStudentModal = ({ student, onClose, onRefresh }) => {
  const [studentDetails, setStudentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingEnrollment, setUpdatingEnrollment] = useState(null);

  useEffect(() => {
    fetchStudentDetails();
  }, [student.id]);

  const fetchStudentDetails = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/students/${student.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setStudentDetails(response.data.single);
    } catch (err) {
      console.error('Failed to load student details:', err);
      alert('Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollmentStatusUpdate = async (enrollmentId, newStatus) => {
    setUpdatingEnrollment(enrollmentId);
    try {
      const token = getAuthToken();
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/admin/enrollments/${enrollmentId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      alert('Enrollment status updated successfully');
      fetchStudentDetails();
      onRefresh();
    } catch (err) {
      console.error('Failed to update enrollment:', err);
      alert(err.response?.data?.message || 'Failed to update enrollment status');
    } finally {
      setUpdatingEnrollment(null);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Student Details</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="loading">Loading details...</div>
          ) : studentDetails ? (
            <>
              {/* Student Information */}
              <div className="detail-section">
                <h4>Personal Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <strong>ID:</strong>
                    <span>{studentDetails.id}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Name:</strong>
                    <span>{studentDetails.name || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Email:</strong>
                    <span>{studentDetails.email || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Phone:</strong>
                    <span>{studentDetails.phone || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Joined:</strong>
                    <span>
                      {studentDetails.created_at 
                        ? new Date(studentDetails.created_at).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Enrollments */}
              <div className="detail-section">
                <h4>Enrollments ({studentDetails.enrollments?.length || 0})</h4>
                <p>Student status, student course progress and payment info (in every enrollment), payment status. Report generation</p>
                {studentDetails.enrollments && studentDetails.enrollments.length > 0 ? (
                  <div className="enrollments-list">
                    {studentDetails.enrollments.map((enrollment) => (
                      <div key={enrollment.id} className="enrollment-card">
                        <div className="enrollment-info">
                          <div className="enrollment-course">
                            <strong>{enrollment.course || 'Unknown Course'}</strong>
                            <span className="enrollment-id">ID: {enrollment.id}</span>
                          </div>
                          <div className="enrollment-details">
                            <span>Enrolled: {new Date(enrollment.created_at).toLocaleDateString()}</span>
                            <span className={`status-badge status-${enrollment.status?.toLowerCase()}`}>
                              {enrollment.status || 'pending'}
                            </span>
                          </div>
                        </div>
                        <div className="enrollment-actions">
                          <select
                            value={enrollment.status || 'pending'}
                            onChange={(e) => handleEnrollmentStatusUpdate(enrollment.id, e.target.value)}
                            disabled={updatingEnrollment === enrollment.id}
                            className="status-select"
                          >
                            <option value="requested">Requested</option>
                            <option value="active">Active</option>
                            <option value="expired">Expired</option>
                            <option value="hold">Hold</option>
                            <option value="passed">Passed</option>
                            <option value="failed">Failed</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-data">No enrollments found</p>
                )}
              </div>
            </>
          ) : (
            <div className="error">Failed to load student details</div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

// Delete Confirmation Modal
const DeleteModal = ({ student, onClose, onConfirm, isDeleting }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Confirm Delete</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <p>Are you sure you want to delete student <strong>{student.name}</strong>?</p>
          <p className="warning-text">This action cannot be undone.</p>
        </div>

        <div className="modal-footer">
          <button 
            className="btn-secondary" 
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button 
            className="btn-danger" 
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentList;