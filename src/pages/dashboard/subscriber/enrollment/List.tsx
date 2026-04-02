import { useState, useEffect } from 'react';
import AdminListPage from '../../components/ListView';
import { getAuthToken } from '../../../../utils/auth';

const EnrollmentList = () => {
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'course', label: 'Course Name' },
    { key: 'full_name', label: 'Student' },
    { key: 'payment', label: 'Payment' },
    { key: 'payment_status', label: 'Payment Status' },
    { key: 'status', label: 'Enrollment Status' },
    { key: 'batch_no', label: 'Batch' },
    { key: 'slot', label: 'Slot' },
  ];

  const actions = [
    { label: 'Edit', type: 'edit', onClick: (item) => (props) => <EditEnrollmentModal enrollment={item} {...props} /> },
    { label: 'Delete', type: 'delete', onClick: (item, fetchData) => () => handleDelete(item, fetchData) },
    { label: 'View', type: 'view', onClick: (item) => (props) => <ViewEnrollmentModal enrollment={item} {...props} /> },
    { label: 'Payment', type: 'curriculum', onClick: (item) => (props) => <PaymentModal enrollment={item} {...props} /> },
  ];

  const handleDelete = async (item, fetchData) => {
    if (!window.confirm(`Are you sure you want to delete enrollment for ${item.full_name}?`)) {
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/enrollments/${item.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.ok) {
        alert('Enrollment deleted successfully');
        fetchData();
      } else {
        alert('Failed to delete enrollment');
      }
    } catch (err) {
      console.error('Error deleting enrollment:', err);
      alert('Error deleting enrollment');
    }
  };

  // Add Enrollment Modal
  const AddEnrollmentModal = ({ closeModal, fetchData }) => {
    const [form, setForm] = useState({
      course_id: '',
      user_id: '',
      batch_no: '',
      full_name: '',
      email: '',
      phone: '',
      slot: '',
      payment_status: 'no-payment',
      payment: '',
      status: 'requested',
    });
    const [courses, setCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      fetchCourses();
      fetchUsers();
    }, []);

    const fetchCourses = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/system/courses`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        const data = await response.json();
        setCourses(data.list || []);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };

    const fetchUsers = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/system/students`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        const data = await response.json();
        setUsers(data.list || []);
      } catch (err) {
        console.error('Error fetching users:', err);
      }
    };

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/enrollments`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });

        if (response.ok) {
          alert('Enrollment created successfully');
          closeModal();
          fetchData();
        } else {
          const error = await response.json();
          alert('Failed to create enrollment: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error creating enrollment:', err);
        alert('Error creating enrollment');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <h3>Add New Enrollment</h3>
        
        <div>
          <label>Course *</label>
          <select name="course_id" value={form.course_id} onChange={handleChange} required>
            <option value="">Select Course</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Student (Optional)</label>
          <select name="user_id" value={form.user_id} onChange={handleChange}>
            <option value="">Select Student (Optional)</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
            Leave empty to manually enter student details below
          </p>
        </div>

        <div>
          <label>Full Name</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Full Name"
          />
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="student@example.com"
          />
        </div>

        <div>
          <label>Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+880 1234-567890"
          />
        </div>

        <div>
          <label>Batch Number</label>
          <input
            name="batch_no"
            value={form.batch_no}
            onChange={handleChange}
            placeholder="Batch-01"
          />
        </div>

        <div>
          <label>Slot</label>
          <input
            name="slot"
            value={form.slot}
            onChange={handleChange}
            placeholder="Morning / Evening"
          />
        </div>

        <div>
          <label>Payment Amount</label>
          <input
            type="number"
            step="0.01"
            name="payment"
            value={form.payment}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>

        <div>
          <label>Payment Status *</label>
          <select name="payment_status" value={form.payment_status} onChange={handleChange} required>
            <option value="no-payment">No Payment</option>
            <option value="partially-paid">Partially Paid</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <div>
          <label>Enrollment Status *</label>
          <select name="status" value={form.status} onChange={handleChange} required>
            <option value="requested">Requested</option>
            <option value="active">Active</option>
            <option value="hold">Hold</option>
            <option value="dismissed">Dismissed</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={closeModal}>Cancel</button>
        </div>
      </form>
    );
  };

  // Edit Enrollment Modal
  const EditEnrollmentModal = ({ enrollment, closeModal, fetchData }) => {
    console.log(enrollment)
    const [form, setForm] = useState({
      course_id: enrollment.course_id || '',
      user_id: enrollment.user_id || '',
      batch_no: enrollment.batch_no || '',
      full_name: enrollment.full_name || '',
      email: enrollment.email || '',
      phone: enrollment.phone || '',
      slot: enrollment.slot || '',
      payment_status: enrollment.payment_status || 'no-payment',
      payment: enrollment.payment || '',
      status: enrollment.status || 'requested',
    });
    const [courses, setCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      fetchCourses();
      fetchUsers();
    }, []);

    const fetchCourses = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/system/courses`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        const data = await response.json();
        setCourses(data.list || []);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };

    const fetchUsers = async () => {
      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/system/students`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        const data = await response.json();
        setUsers(data.list || []);
      } catch (err) {
        console.error('Error fetching users:', err);
      }
    };

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/enrollments/${enrollment.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });
        
        if (response.ok) {
          alert('Enrollment updated successfully');
          closeModal();
          fetchData();
        } else {
          const error = await response.json();
          alert('Failed to update enrollment: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error updating enrollment:', err);
        alert('Error updating enrollment');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <h3>Edit Enrollment </h3>
        
        <div>
          <label>Course *</label>
          <select name="course_id" value={form.course_id} onChange={handleChange} required>
            <option value="">Select Course</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Student (Optional)</label>
          <select name="user_id" value={form.user_id} onChange={handleChange}>
            <option value="">Select Student (Optional)</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
            Leave empty to manually enter student details below
          </p>
        </div>

        <div>
          <label>Full Name</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Full Name"
          />
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="student@example.com"
          />
        </div>

        <div>
          <label>Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+880 1234-567890"
          />
        </div>

        <div>
          <label>Batch Number</label>
          <input
            name="batch_no"
            value={form.batch_no}
            onChange={handleChange}
            placeholder="Batch-01"
          />
        </div>

        <div>
          <label>Slot</label>
          <input
            name="slot"
            value={form.slot}
            onChange={handleChange}
            placeholder="Morning / Evening"
          />
        </div>

        <div>
          <label>Payment Amount</label>
          <input
            type="number"
            step="0.01"
            name="payment"
            value={form.payment}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>

        <div>
          <label>Payment Status *</label>
          <select name="payment_status" value={form.payment_status} onChange={handleChange} required>
            <option value="no-payment">No Payment</option>
            <option value="partially-paid">Partially Paid</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <div>
          <label>Enrollment Status *</label>
          <select name="status" value={form.status} onChange={handleChange} required>
            <option value="requested">Requested</option>
            <option value="active">Active</option>
            <option value="hold">Hold</option>
            <option value="dismissed">Dismissed</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update'}
          </button>
          <button type="button" onClick={closeModal}>Cancel</button>
        </div>
      </form>
    );
  };

  // View Enrollment Modal
  const ViewEnrollmentModal = ({ enrollment, closeModal }) => {
    return (
      <div>
        <h3>Enrollment Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>ID:</strong>
            <span>{enrollment.id}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Course:</strong>
            <span>{enrollment.course || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Student:</strong>
            <span>{enrollment.full_name || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Full Name:</strong>
            <span>{enrollment.full_name || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Email:</strong>
            <span>{enrollment.email || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Phone:</strong>
            <span>{enrollment.phone || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Batch:</strong>
            <span>{enrollment.batch_no || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Slot:</strong>
            <span>{enrollment.slot || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Payment:</strong>
            <span>{enrollment.payment ? `${enrollment.payment} BDT` : '0.00 BDT'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Payment Status:</strong>
            <span style={{ 
              padding: '2px 8px', 
              borderRadius: '4px', 
              backgroundColor: enrollment.payment_status === 'paid' ? '#dcfce7' : enrollment.payment_status === 'partially-paid' ? '#fef3c7' : '#fee2e2',
              color: enrollment.payment_status === 'paid' ? '#166534' : enrollment.payment_status === 'partially-paid' ? '#854d0e' : '#991b1b'
            }}>
              {enrollment.payment_status || 'N/A'}
            </span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Status:</strong>
            <span style={{ 
              padding: '2px 8px', 
              borderRadius: '4px', 
              backgroundColor: enrollment.status === 'active' ? '#dcfce7' : enrollment.status === 'passed' ? '#dbeafe' : '#fee2e2',
              color: enrollment.status === 'active' ? '#166534' : enrollment.status === 'passed' ? '#1e40af' : '#991b1b'
            }}>
              {enrollment.status || 'N/A'}
            </span>
          </div>
        </div>
        <div style={{ marginTop: '20px' }}>
          <button type="button" onClick={closeModal}>Close</button>
        </div>
      </div>
    );
  };

  // Payment Modal
  const PaymentModal = ({ enrollment, closeModal, fetchData }) => {
    const [form, setForm] = useState({
      payment: enrollment.payment || '',
      payment_status: enrollment.payment_status || 'no-payment',
      notes: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/enrollments/${enrollment.id}/payment`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });

        if (response.ok) {
          alert('Payment updated successfully');
          closeModal();
          fetchData();
        } else {
          const error = await response.json();
          alert('Failed to update payment: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error updating payment:', err);
        alert('Error updating payment');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <h3>Update Payment</h3>
        
        <div style={{ 
          backgroundColor: '#f9fafb', 
          padding: '16px', 
          borderRadius: '8px', 
          marginBottom: '16px' 
        }}>
          <div style={{ marginBottom: '8px' }}>
            <strong>Student:</strong> {enrollment.full_name || 'N/A'}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Course:</strong> {enrollment.course || 'N/A'}
          </div>
          <div>
            <strong>Current Payment:</strong> {enrollment.payment ? `${enrollment.payment} BDT` : '0.00 BDT'}
          </div>
        </div>

        <div>
          <label>Payment Amount *</label>
          <input
            type="number"
            step="0.01"
            name="payment"
            value={form.payment}
            onChange={handleChange}
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <label>Payment Status *</label>
          <select name="payment_status" value={form.payment_status} onChange={handleChange} required>
            <option value="no-payment">No Payment</option>
            <option value="partially-paid">Partially Paid</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <div>
          <label>Notes</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Add payment notes or transaction details..."
            rows="3"
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update Payment'}
          </button>
          <button type="button" onClick={closeModal}>Cancel</button>
        </div>
      </form>
    );
  };

  return (
    <AdminListPage
      title="Enrollments"
      endpoint={`${import.meta.env.VITE_API_BASE_URL}/admin/enrollments`}
      columns={columns}
      actions={actions}
      onAdd={(props) => <AddEnrollmentModal {...props} />}
    />
  );
};

export default EnrollmentList;