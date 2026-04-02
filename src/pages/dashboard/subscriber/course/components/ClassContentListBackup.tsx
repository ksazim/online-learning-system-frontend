import { useEffect, useState } from 'react'
import axios from 'axios'
import { getAuthToken } from '../../../../../utils/auth'

const ClassContentList = ({ courseClass, curriculum, course, onClose }) => {
  const [contents, setContents] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState(null)
  const [successModal, setSuccessModal] = useState({ show: false, message: '' })

  const showSuccess = (message) => {
    setSuccessModal({ show: true, message })
  }

  const closeSuccessModal = () => {
    setSuccessModal({ show: false, message: '' })
  }

  const fetchContents = async () => {
    try {
      const token = getAuthToken()
      if (!token) return
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-list/${courseClass.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setContents(res.data.list || [])
    } catch (err) {
      console.error('Failed to load contents', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    fetchContents()
  }, [courseClass.id])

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
    { key: 'content_topic', label: 'Content Title' },
    { key: 'content_type', label: 'Type' },
    { key: 'content_file_name', label: 'File Name', render: (item) => item.content_file_name || '-' },
  ]

  const actions = [
    { label: '✏️', type: 'edit', onClick: (item) => (props) => <EditContentModal content={item} showSuccess={showSuccess} {...props} />, tooltip: 'Edit' },
    { label: '🗑️', type: 'delete', onClick: (item) => (props) => <DeleteContentModal content={item} showSuccess={showSuccess} {...props} />, tooltip: 'Delete' },
    { label: '👁️', type: 'view', onClick: (item) => (props) => <ViewContentModal content={item} {...props} />, tooltip: 'View' },
  ]

  // Test Creation Modal - Step 1: Basic Info
  const CreateTestModal = ({ contentData, closeModal }) => {
    const [testForm, setTestForm] = useState({
      test_title: '',
      total_no: '',
      passing_score: '',
      test_time: '',
    })

    const handleChange = (e) => {
      setTestForm({ ...testForm, [e.target.name]: e.target.value })
    }

    const handleNext = (e) => {
      e.preventDefault()
      // Move to question creation step
      openModal(() => <CreateTestQuestionsModal 
        contentData={contentData} 
        testData={testForm}
        closeModal={closeModal}
      />)
    }

    return (
      <form onSubmit={handleNext}>
        <h3>Create Test - Basic Information</h3>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          Content: <strong>{contentData.content_topic}</strong>
        </p>
        <div>
          <label>Test Title *</label>
          <input
            name="test_title"
            value={testForm.test_title}
            onChange={handleChange}
            placeholder="Chapter 1 Quiz"
            required
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label>Total Questions *</label>
            <input
              name="total_no"
              value={testForm.total_no}
              onChange={handleChange}
              placeholder="10"
              type="number"
              required
            />
          </div>
          <div>
            <label>Passing Score *</label>
            <input
              name="passing_score"
              value={testForm.passing_score}
              onChange={handleChange}
              placeholder="70"
              type="number"
              required
            />
          </div>
        </div>
        <div>
          <label>Test Time (minutes) *</label>
          <input
            name="test_time"
            value={testForm.test_time}
            onChange={handleChange}
            placeholder="30"
            type="number"
            required
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <button type="submit">Next: Add Questions</button>
          <button type="button" onClick={closeModal}>Cancel</button>
        </div>
      </form>
    )
  }

  // Test Creation Modal - Step 2: Questions
  const CreateTestQuestionsModal = ({ contentData, testData, closeModal }) => {
    const [questions, setQuestions] = useState([
      {
        question: '',
        question_type: 'multiple-choice',
        options: ['', ''],
        correct_answer_option: '',
        correct_answer: '',
        score: '',
      }
    ])
    const [loadingSubmit, setLoadingSubmit] = useState(false)

    const addQuestion = () => {
      setQuestions([...questions, {
        question: '',
        question_type: 'multiple-choice',
        options: ['', ''],
        correct_answer_option: '',
        correct_answer: '',
        score: '',
      }])
    }

    const removeQuestion = (index) => {
      if (questions.length > 1) {
        setQuestions(questions.filter((_, i) => i !== index))
      }
    }

    const updateQuestion = (index, field, value) => {
      const updated = [...questions]
      updated[index][field] = value
      setQuestions(updated)
    }

    const addOption = (questionIndex) => {
      const updated = [...questions]
      updated[questionIndex].options.push('')
      setQuestions(updated)
    }

    const removeOption = (questionIndex, optionIndex) => {
      const updated = [...questions]
      if (updated[questionIndex].options.length > 2) {
        updated[questionIndex].options = updated[questionIndex].options.filter((_, i) => i !== optionIndex)
        setQuestions(updated)
      }
    }

    const updateOption = (questionIndex, optionIndex, value) => {
      const updated = [...questions]
      updated[questionIndex].options[optionIndex] = value
      setQuestions(updated)
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      setLoadingSubmit(true)
      
      try {
        const token = getAuthToken()
        
        // Create content with test data
        const contentPayload = {
          content_topic: contentData.content_topic,
          content_type: contentData.content_type,
          course_id: course.id,
          course_curriculum_id: curriculum.id,
          course_class_id: courseClass.id,
          content_file_name: contentData.content_file_name || null,
          // Test data
          test_title: testData.test_title,
          total_no: testData.total_no,
          passing_score: testData.passing_score,
          test_time: testData.test_time
        }

        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-create`,
          contentPayload,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        // If test questions need to be created, send them to a separate endpoint
        if (response.data.test_id && questions.length > 0) {
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-test-questions-create`,
            {
              test_id: response.data.test_id,
              questions: questions
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        }

        showSuccess(`Test created successfully with ${questions.length} questions!`)
        closeModal()
        fetchContents()
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || 'Failed to create test')
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <form onSubmit={handleSubmit} style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Create Test Questions</h3>
        <div style={{ 
          padding: '12px', 
          background: '#f3f4f6', 
          borderRadius: '8px', 
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          <p><strong>Test:</strong> {testData.test_title}</p>
          <p><strong>Total Questions:</strong> {testData.total_no} | <strong>Time:</strong> {testData.test_time} mins | <strong>Passing:</strong> {testData.passing_score}%</p>
        </div>

        {questions.map((q, qIndex) => (
          <div key={qIndex} style={{ 
            border: '1px solid #e5e7eb', 
            borderRadius: '8px', 
            padding: '16px', 
            marginBottom: '16px',
            background: '#fafafa'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0, fontSize: '16px' }}>Question {qIndex + 1}</h4>
              {questions.length > 1 && (
                <button 
                  type="button" 
                  onClick={() => removeQuestion(qIndex)}
                  style={{ 
                    background: '#dc2626', 
                    color: 'white', 
                    border: 'none', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Remove
                </button>
              )}
            </div>

            <div>
              <label>Question *</label>
              <textarea
                value={q.question}
                onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                placeholder="Enter your question here"
                rows="2"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label>Question Type</label>
                <select
                  value={q.question_type}
                  onChange={(e) => updateQuestion(qIndex, 'question_type', e.target.value)}
                >
                  <option value="multiple-choice">Multiple Choice</option>
                  <option value="descriptive">Descriptive</option>
                </select>
              </div>
              <div>
                <label>Score *</label>
                <input
                  type="number"
                  step="0.5"
                  value={q.score}
                  onChange={(e) => updateQuestion(qIndex, 'score', e.target.value)}
                  placeholder="1.0"
                  required
                />
              </div>
            </div>

            {q.question_type === 'multiple-choice' && (
              <div style={{ marginTop: '12px' }}>
                <label>Options *</label>
                {q.options.map((option, oIndex) => (
                  <div key={oIndex} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                      value={option}
                      onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                      placeholder={`Option ${oIndex + 1}`}
                      required
                      style={{ flex: 1 }}
                    />
                    {q.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qIndex, oIndex)}
                        style={{ 
                          background: '#ef4444', 
                          color: 'white', 
                          border: 'none', 
                          padding: '6px 12px', 
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addOption(qIndex)}
                  style={{ 
                    background: '#10b981', 
                    color: 'white', 
                    border: 'none', 
                    padding: '6px 12px', 
                    borderRadius: '4px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    marginTop: '4px'
                  }}
                >
                  + Add Option
                </button>

                <div style={{ marginTop: '12px' }}>
                  <label>Correct Answer Option *</label>
                  <select
                    value={q.correct_answer_option}
                    onChange={(e) => updateQuestion(qIndex, 'correct_answer_option', e.target.value)}
                    required
                  >
                    <option value="">Select correct option</option>
                    {q.options.map((opt, idx) => (
                      <option key={idx} value={idx + 1}>
                        Option {idx + 1}: {opt || '(empty)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {q.question_type === 'descriptive' && (
              <div>
                <label>Correct Answer *</label>
                <textarea
                  value={q.correct_answer}
                  onChange={(e) => updateQuestion(qIndex, 'correct_answer', e.target.value)}
                  placeholder="Enter the correct answer"
                  rows="2"
                  required
                />
              </div>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          style={{ 
            background: '#4f46e5', 
            color: 'white', 
            border: 'none', 
            padding: '10px 16px', 
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer',
            marginBottom: '16px',
            width: '100%'
          }}
        >
          + Add Another Question
        </button>

        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <button type="submit" disabled={loadingSubmit}>
            {loadingSubmit ? 'Creating...' : `Create Test with ${questions.length} Questions`}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Add Content Modal
  const AddContentModal = ({ closeModal }) => {
    const [form, setForm] = useState({
      content_topic: '',
      content_type: 'video',
      content_file_name: '',
    })
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [errors, setErrors] = useState({})

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const handleFileChange = (e) => {
      const file = e.target.files[0]
      if (file) {
        setSelectedFile(file)
        setForm({ ...form, content_file_name: file.name })
      }
    }

    const validate = () => {
      const newErrors = {}
      if (!form.content_topic.trim()) newErrors.content_topic = 'Content topic is required'
      if (!form.content_type) newErrors.content_type = 'Content type is required'
      if (form.content_type === 'file' && !selectedFile) {
        newErrors.file = 'Please select a file to upload'
      }
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) return

      // If test/quiz is selected, ask user if they want to create test now
      if (form.content_type === 'test') {
        const createNow = window.confirm(
          'Do you want to create the test questions now?\n\nClick OK to continue with test creation, or Cancel to create the content only.'
        )
        
        if (createNow) {
          openModal(() => <CreateTestModal contentData={form} closeModal={closeModal} />)
          return
        }
      }

      setUploading(true)

      try {
        const token = getAuthToken()

        // If file type and file selected, upload it
        if (form.content_type === 'file' && selectedFile) {
          const formData = new FormData()
          formData.append('file', selectedFile)
          formData.append('content_topic', form.content_topic)
          formData.append('content_type', form.content_type)
          formData.append('course_id', course.id)
          formData.append('course_curriculum_id', curriculum.id)
          formData.append('course_class_id', courseClass.id)

          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-create`,
            formData,
            {
              headers: { 
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
              }
            }
          )
        } else {
          // For video or test without questions
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-create`,
            {
              content_topic: form.content_topic,
              content_type: form.content_type,
              content_file_name: form.content_file_name || null,
              course_id: course.id,
              course_curriculum_id: curriculum.id,
              course_class_id: courseClass.id
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        }
        
        showSuccess('Content created successfully!')
        closeModal()
        fetchContents()
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          setErrors(err.response.data.errors)
        } else {
          alert(err.response?.data?.message || 'Failed to create content')
        }
      } finally {
        setUploading(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Add New Content</h3>
        <div>
          <label>Content Topic *</label>
          <input
            name="content_topic"
            value={form.content_topic}
            onChange={handleChange}
            placeholder="Introduction Video"
            required
            style={{ borderColor: errors.content_topic ? '#dc2626' : '' }}
          />
          {errors.content_topic && (
            <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
              {errors.content_topic}
            </p>
          )}
        </div>
        <div>
          <label>Content Type *</label>
          <select
            name="content_type"
            value={form.content_type}
            onChange={handleChange}
            required
            style={{ borderColor: errors.content_type ? '#dc2626' : '' }}
          >
            <option value="video">Video</option>
            <option value="file">File</option>
            <option value="test">Test/Quiz</option>
          </select>
          {errors.content_type && (
            <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
              {errors.content_type}
            </p>
          )}
        </div>
        
        {form.content_type === 'file' && (
          <div>
            <label>Upload File *</label>
            <input
              type="file"
              onChange={handleFileChange}
              required
              style={{
                padding: '10px',
                border: `1px solid ${errors.file ? '#dc2626' : '#d1d5db'}`,
                borderRadius: '8px',
                width: '100%',
                cursor: 'pointer'
              }}
            />
            {errors.file && (
              <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
                {errors.file}
              </p>
            )}
            {selectedFile && (
              <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px' }}>
                Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>
        )}
        
        {form.content_type === 'video' && (
          <div>
            <label>Video File Name / URL</label>
            <input
              name="content_file_name"
              value={form.content_file_name}
              onChange={handleChange}
              placeholder="video_intro.mp4 or https://youtube.com/..."
            />
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={uploading}>
            {uploading ? 'Processing...' : (form.content_type === 'test' ? 'Continue' : 'Save')}
          </button>
          <button type="button" onClick={closeModal} disabled={uploading}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Edit Content Modal
  const EditContentModal = ({ content, closeModal, showSuccess }) => {
    const [form, setForm] = useState({
      content_topic: content.content_topic || '',
      content_type: content.content_type || 'video',
      content_file_name: content.content_file_name || '',
    })
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [errors, setErrors] = useState({})

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
      if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: '' })
      }
    }

    const handleFileChange = (e) => {
      const file = e.target.files[0]
      if (file) {
        setSelectedFile(file)
        setForm({ ...form, content_file_name: file.name })
      }
    }

    const validate = () => {
      const newErrors = {}
      if (!form.content_topic.trim()) newErrors.content_topic = 'Content topic is required'
      if (!form.content_type) newErrors.content_type = 'Content type is required'
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) return

      setUploading(true)

      try {
        const token = getAuthToken()

        // If file type and new file selected, upload it
        if (form.content_type === 'file' && selectedFile) {
          const formData = new FormData()
          formData.append('file', selectedFile)
          formData.append('content_topic', form.content_topic)
          formData.append('content_type', form.content_type)

          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-update/${content.id}`,
            formData,
            {
              headers: { 
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
              }
            }
          )
        } else {
          // Regular update without file
          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-update/${content.id}`,
            {
              content_topic: form.content_topic,
              content_type: form.content_type,
              content_file_name: form.content_file_name || null
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        }
        
        showSuccess('Content updated successfully!')
        closeModal()
        fetchContents()
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          setErrors(err.response.data.errors)
        } else {
          alert(err.response?.data?.message || 'Failed to update content')
        }
      } finally {
        setUploading(false)
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <h3>Edit Content</h3>
        <div>
          <label>Content Topic *</label>
          <input
            name="content_topic"
            value={form.content_topic}
            onChange={handleChange}
            required
            style={{ borderColor: errors.content_topic ? '#dc2626' : '' }}
          />
          {errors.content_topic && (
            <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
              {errors.content_topic}
            </p>
          )}
        </div>
        <div>
          <label>Content Type *</label>
          <select
            name="content_type"
            value={form.content_type}
            onChange={handleChange}
            required
            style={{ borderColor: errors.content_type ? '#dc2626' : '' }}
          >
            <option value="video">Video</option>
            <option value="file">File</option>
            <option value="test">Test/Quiz</option>
          </select>
          {errors.content_type && (
            <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
              {errors.content_type}
            </p>
          )}
        </div>
        
        {form.content_type === 'file' && (
          <div>
            <label>Current File: {content.content_file_name || 'None'}</label>
            <label style={{ marginTop: '8px', display: 'block' }}>Upload New File (optional)</label>
            <input
              type="file"
              onChange={handleFileChange}
              style={{
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                width: '100%',
                cursor: 'pointer'
              }}
            />
            {selectedFile && (
              <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px' }}>
                New file: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>
        )}
        
        {form.content_type === 'video' && (
          <div>
            <label>Video File Name / URL</label>
            <input
              name="content_file_name"
              value={form.content_file_name}
              onChange={handleChange}
            />
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={uploading}>
            {uploading ? 'Updating...' : 'Update'}
          </button>
          <button type="button" onClick={closeModal} disabled={uploading}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Delete Content Modal
  const DeleteContentModal = ({ content, closeModal, showSuccess }) => {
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
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-delete/${content.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        showSuccess('Content deleted successfully!')
        closeModal()
        fetchContents()
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || 'Failed to delete content')
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <div>
        <h3>Delete Content</h3>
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
          Are you sure you want to delete the content <strong>"{content.content_topic}"</strong>?
        </p>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          {content.content_type === 'test' 
            ? 'This will permanently delete the test and all associated questions.'
            : 'This will permanently delete this content.'}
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
            {loadingSubmit ? 'Deleting...' : 'Delete Content'}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
            Cancel
          </button>
        </div>
      </div>
    )
  }

  // View Content Modal
  const ViewContentModal = ({ content, closeModal }) => {
    return (
      <div>
        <h3>Content Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p><strong>Topic:</strong> {content.content_topic}</p>
          <p><strong>Type:</strong> {content.content_type}</p>
          <p><strong>File Name:</strong> {content.content_file_name || 'N/A'}</p>
          <p><strong>Course:</strong> {course.name}</p>
          <p><strong>Curriculum:</strong> {curriculum.name}</p>
          <p><strong>Class:</strong> {courseClass.class_topic}</p>
        </div>
        <button type="button" onClick={closeModal} style={{ marginTop: '20px' }}>
          Close
        </button>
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

  return (
    <>
      <div className="drill-down-content">
        <div className="drill-down-header">
          <h3>{courseClass.class_topic} - Contents</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="add-btn" 
              onClick={() => openModal(() => <AddContentModal closeModal={closeModal} />)}
            >
              + Add Content
            </button>
            <button className="close-btn" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading contents...</p>
        ) : contents.length === 0 ? (
          <p>No contents found for this class.</p>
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
                {contents.map((item) => (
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
                ? modalContent({ closeModal, fetchData: fetchContents })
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

export default ClassContentList