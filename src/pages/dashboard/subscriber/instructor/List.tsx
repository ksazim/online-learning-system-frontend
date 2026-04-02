import { useState, useEffect } from 'react';
import AdminListPage from '../../components/ListView';
import { getAuthToken } from '../../../../utils/auth';

const InstructorList = () => {
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'designation', label: 'Designation' },
  ];

  const actions = [
    { label: 'Edit', type: 'edit', onClick: (item) => (props) => <EditInstructorModal instructor={item} {...props} /> },
    { label: 'Delete', type: 'delete', onClick: (item, fetchData) => () => handleDelete(item, fetchData) },
    { label: 'View', type: 'view', onClick: (item) => (props) => <ViewInstructorModal instructor={item} {...props} /> },
  ];

  const handleDelete = async (item, fetchData) => {
    if (!window.confirm(`Are you sure you want to delete instructor ${item.name}?`)) {
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/instructor-delete/${item.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.ok) {
        alert('Instructor deleted successfully');
        fetchData();
      } else {
        alert('Failed to delete instructor');
      }
    } catch (err) {
      console.error('Error deleting instructor:', err);
      alert('Error deleting instructor');
    }
  };

  // Add Instructor Modal
  const AddInstructorModal = ({ closeModal, fetchData }) => {
    const [form, setForm] = useState({
      name: '',
      email: '',
      phone: '',
      password: '',
      password_confirmation: '',
      designation: '',
      photo: '',
      about: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (form.password !== form.password_confirmation) {
        alert('Passwords do not match');
        return;
      }

      setLoading(true);

      try {
        const token = getAuthToken();
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/instructor-create`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });

        if (response.ok) {
          alert('Instructor created successfully');
          closeModal();
          fetchData();
        } else {
          const error = await response.json();
          alert('Failed to create instructor: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error creating instructor:', err);
        alert('Error creating instructor');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <h3>Add New Instructor</h3>
        
        <div>
          <label>Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
          />
        </div>

        <div>
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="instructor@example.com"
            required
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
          <label>Password *</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            required
            minLength={8}
          />
        </div>

        <div>
          <label>Confirm Password *</label>
          <input
            type="password"
            name="password_confirmation"
            value={form.password_confirmation}
            onChange={handleChange}
            placeholder="Re-enter password"
            required
            minLength={8}
          />
        </div>

        <div>
          <label>Designation *</label>
          <input
            name="designation"
            value={form.designation}
            onChange={handleChange}
            placeholder="e.g., Senior Instructor, Lead Teacher"
            required
          />
        </div>

        <div>
          <label>Photo URL</label>
          <input
            name="photo"
            value={form.photo}
            onChange={handleChange}
            placeholder="https://example.com/photo.jpg"
          />
        </div>

        <div>
          <label>About</label>
          <textarea
            name="about"
            value={form.about}
            onChange={handleChange}
            placeholder="Brief bio or description..."
            rows="4"
          />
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

  // Edit Instructor Modal
  const EditInstructorModal = ({ instructor, closeModal, fetchData }) => {
    const [form, setForm] = useState({
      name: instructor.name || '',
      email: instructor.user?.email || '',
      phone: instructor.user?.phone || '',
      password: '',
      password_confirmation: '',
      designation: instructor.designation || '',
      photo: instructor.photo || '',
      about: instructor.about || '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (form.password && form.password !== form.password_confirmation) {
        alert('Passwords do not match');
        return;
      }

      setLoading(true);

      try {
        const token = getAuthToken();
        const updateData = { ...form };
        
        // Remove password fields if not changing password
        if (!form.password) {
          delete updateData.password;
          delete updateData.password_confirmation;
        }

        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/instructor-update/${instructor.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(updateData),
        });
        
        if (response.ok) {
          alert('Instructor updated successfully');
          closeModal();
          fetchData();
        } else {
          const error = await response.json();
          alert('Failed to update instructor: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error updating instructor:', err);
        alert('Error updating instructor');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <h3>Edit Instructor</h3>
        
        <div>
          <label>Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
          />
        </div>

        <div>
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="instructor@example.com"
            required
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
          <label>New Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Leave blank to keep current password"
            minLength={8}
          />
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
            Leave blank if you don't want to change the password
          </p>
        </div>

        {form.password && (
          <div>
            <label>Confirm New Password</label>
            <input
              type="password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={handleChange}
              placeholder="Re-enter new password"
              minLength={8}
            />
          </div>
        )}

        <div>
          <label>Designation *</label>
          <input
            name="designation"
            value={form.designation}
            onChange={handleChange}
            placeholder="e.g., Senior Instructor, Lead Teacher"
            required
          />
        </div>

        <div>
          <label>Photo URL</label>
          <input
            name="photo"
            value={form.photo}
            onChange={handleChange}
            placeholder="https://example.com/photo.jpg"
          />
        </div>

        <div>
          <label>About</label>
          <textarea
            name="about"
            value={form.about}
            onChange={handleChange}
            placeholder="Brief bio or description..."
            rows="4"
          />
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

  // View Instructor Modal
  const ViewInstructorModal = ({ instructor, closeModal }) => {
    return (
      <div>
        <h3>Instructor Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>ID:</strong>
            <span>{instructor.id}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Name:</strong>
            <span>{instructor.name || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Email:</strong>
            <span>{instructor.user?.email || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Phone:</strong>
            <span>{instructor.user?.phone || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>Designation:</strong>
            <span>{instructor.designation || 'N/A'}</span>
          </div>
          {instructor.photo && (
            <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
              <strong style={{ width: '150px', color: '#374151' }}>Photo:</strong>
              <img 
                src={instructor.photo} 
                alt={instructor.name}
                style={{ 
                  maxWidth: '150px', 
                  maxHeight: '150px', 
                  borderRadius: '8px',
                  objectFit: 'cover'
                }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
            <strong style={{ width: '150px', color: '#374151' }}>About:</strong>
            <span style={{ flex: 1, whiteSpace: 'pre-wrap' }}>
              {instructor.about || 'N/A'}
            </span>
          </div>
        </div>
        <div style={{ marginTop: '20px' }}>
          <button type="button" onClick={closeModal}>Close</button>
        </div>
      </div>
    );
  };

  return (
    <AdminListPage
      title="Instructors"
      endpoint={`${import.meta.env.VITE_API_BASE_URL}/admin/instructors`}
      columns={columns}
      actions={actions}
      onAdd={(props) => <AddInstructorModal {...props} />}
    />
  );
};

export default InstructorList;