import AdminListPage from '../../components/ListView'
import { useState } from 'react'

const CoursesAdmin = () => {
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'topic', label: 'Class Name' },
    { key: 'course', label: 'Course Name' },
    { key: 'curriculum', label: 'Curriculum Name' },
    { key: 'free', label: 'Free' },
  ]

  const actions = [
    { label: 'Edit', type: 'edit', onClick: (item) => (props) => <EditCourseModal course={item} {...props} /> },
    { label: 'Delete', type: 'delete', onClick: (item) => alert('Delete ' + item.topic) },
    { label: 'View', type: 'view', onClick: (item) => (props) => <ViewCourseModal course={item} {...props} /> },
    { label: 'Class Content (5)', type: 'curriculum', onClick: (item) => (props) => <ViewCourseModal course={item} {...props} /> },
  ]

  // Add course modal component
  const AddCourseModal = ({ closeModal, fetchData }) => {
  const [form, setForm] = useState({
    topic: '',
    course: '',
    curriculum: '',
    free: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.topic]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // Call API to create course
      alert('Course created: ' + form.topic)
      closeModal()
      fetchData() // refresh table
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add New Class</h3>

      <div>
        <label>Name</label>
        <input
          name="name"
          value={form.topic}
          onChange={handleChange}
          placeholder="Course Name"
          required
        />
      </div>

      <div>
        <label>Course Code</label>
        <input
          name="course_code"
          value={form.course}
          onChange={handleChange}
          placeholder="Ln-01"
          required
        />
      </div>

      <div>
        <label>Duration</label>
        <input
          name="duration"
          value={form.curriculum}
          onChange={handleChange}
          placeholder="e.g., 1 month"
          required
        />
      </div>

      <div>
        <label>Course Fee</label>
        <input
          name="course_fee"
          value={form.free}
          onChange={handleChange}
          placeholder="e.g., 1200 BDT"
          required
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <button type="submit">Save</button>
        <button type="button" onClick={closeModal}>
          Cancel
        </button>
      </div>
    </form>
  )
}


  return (
    <AdminListPage
      title="Classes"
      endpoint={`${import.meta.env.VITE_API_BASE_URL}/admin/course-class-list`}
      columns={columns}
      actions={actions}
      onAdd={(props) => <AddCourseModal {...props} />}
    />
  )
}

export default CoursesAdmin
