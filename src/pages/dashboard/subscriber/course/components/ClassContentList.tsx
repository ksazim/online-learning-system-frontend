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
    { key: 'content_file_name', label: 'File Name', render: (item) => item.content_file_name ? item.content_file_name.split('/').pop() : '-' },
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
      openModal(() => <CreateTestQuestionsModal 
        contentData={contentData} 
        testData={testForm}
        closeModal={closeModal}
      />)
    }

    return (
      <form onSubmit={handleNext}>
        <h3>Create {contentData.content_type === 'test' ? 'Test' : 'Practice'} - Basic Information</h3>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          Content: <strong>{contentData.content_topic}</strong>
        </p>
        <div>
          <label>{contentData.content_type === 'test' ? 'Test' : 'Practice'} Title *</label>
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
          <label>{contentData.content_type === 'test' ? 'Test' : 'Practice'} Time (minutes) *</label>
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

  // Test Creation Modal - Step 2: Questions (FIXED VERSION)
  const CreateTestQuestionsModal = ({ contentData, testData, closeModal }) => {
    const [questions, setQuestions] = useState([
      {
        question: '',
        question_type: 'multiple-choice',
        options: { 'a': '', 'b': '' },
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
        options: { 'a': '', 'b': '' },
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
      const currentOptions = updated[questionIndex].options
      const keys = Object.keys(currentOptions)
      const lastKey = keys[keys.length - 1]
      const nextKey = String.fromCharCode(lastKey.charCodeAt(0) + 1)
      updated[questionIndex].options[nextKey] = ''
      setQuestions(updated)
    }

    const removeOption = (questionIndex, optionKey) => {
      const updated = [...questions]
      if (Object.keys(updated[questionIndex].options).length > 2) {
        delete updated[questionIndex].options[optionKey]
        setQuestions(updated)
      }
    }

    const updateOption = (questionIndex, optionKey, value) => {
      const updated = [...questions]
      updated[questionIndex].options[optionKey] = value
      setQuestions(updated)
    }

    // FIXED handleSubmit with proper validation and correct_answer population
    const handleSubmit = async (e) => {
      e.preventDefault()
      
      // VALIDATION: Check all questions first
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i]
        
        if (!q.question.trim()) {
          alert(`Question ${i + 1}: Please enter a question`)
          return
        }
        
        if (!q.score) {
          alert(`Question ${i + 1}: Please enter a score`)
          return
        }
        
        if (q.question_type === 'multiple-choice') {
          // Check if options are filled
          const optionValues = Object.values(q.options)
          if (optionValues.some(opt => !opt.trim())) {
            alert(`Question ${i + 1}: Please fill in all options`)
            return
          }
          
          // Check if correct answer is selected
          if (!q.correct_answer_option) {
            alert(`Question ${i + 1}: Please select the correct answer option`)
            return
          }
          
          // Check if the selected option exists and has text
          if (!q.options[q.correct_answer_option]) {
            alert(`Question ${i + 1}: The selected correct answer option doesn't exist. Please reselect.`)
            return
          }
          
          if (!q.options[q.correct_answer_option].trim()) {
            alert(`Question ${i + 1}: The selected correct answer option is empty. Please fill it in first.`)
            return
          }
        } else {
          // Descriptive question
          if (!q.correct_answer.trim()) {
            alert(`Question ${i + 1}: Please enter the correct answer`)
            return
          }
        }
      }
      
      setLoadingSubmit(true)
      
      try {
        const token = getAuthToken()
        
        const contentPayload = {
          content_topic: contentData.content_topic,
          content_type: contentData.content_type,
          course_id: course.id,
          course_curriculum_id: curriculum.id,
          course_class_id: courseClass.id,
          content_file_name: contentData.content_file_name || null,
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

        if (response.data.test_id && questions.length > 0) {
          // DEBUG: Log the raw questions state first
          console.log('=== RAW QUESTIONS STATE ===')
          questions.forEach((q, idx) => {
            console.log(`Question ${idx + 1} RAW:`)
            console.log('  - Type:', q.question_type)
            console.log('  - Question:', q.question)
            console.log('  - Options:', q.options)
            console.log('  - Correct Answer Option:', q.correct_answer_option)
            console.log('  - Option Text for selected answer:', q.options[q.correct_answer_option])
          })

          // FIXED: Prepare questions with correct_answer properly populated
          const preparedQuestions = questions.map((q, idx) => {
            if (q.question_type === 'multiple-choice') {
              // Ensure options is an object (not a string)
              const optionsObj = typeof q.options === 'string' ? JSON.parse(q.options) : q.options
              
              // Get the actual text of the correct option
              const correctAnswerText = optionsObj[q.correct_answer_option]
              
              console.log(`\n🔍 Processing Question ${idx + 1}:`)
              console.log('  correct_answer_option:', q.correct_answer_option)
              console.log('  options original:', q.options)
              console.log('  options type:', typeof q.options)
              console.log('  options object:', optionsObj)
              console.log('  correctAnswerText:', correctAnswerText)
              console.log('  typeof correctAnswerText:', typeof correctAnswerText)
              
              if (!correctAnswerText) {
                console.error('❌ ERROR: correctAnswerText is empty/null/undefined!')
                alert(`Question ${idx + 1}: Cannot find text for option '${q.correct_answer_option}'`)
                throw new Error(`Question ${idx + 1}: correct_answer is empty`)
              }
              
              return {
                question: q.question,
                question_type: q.question_type,
                score: q.score,
                options: optionsObj,
                correct_answer_option: q.correct_answer_option,
                correct_answer: correctAnswerText  // ✅ FIXED: Set to actual option text
              }
            } else {
              // Descriptive question
              return {
                question: q.question,
                question_type: q.question_type,
                score: q.score,
                options: q.options,
                correct_answer_option: null,
                correct_answer: q.correct_answer  // ✅ FIXED: Use the text from textarea
              }
            }
          })

          // DEBUG: Log what we're sending
          console.log('\n=== FINAL PREPARED QUESTIONS ===')
          preparedQuestions.forEach((q, idx) => {
            console.log(`Question ${idx + 1}:`)
            console.log('  - Type:', q.question_type)
            console.log('  - Question:', q.question)
            console.log('  - Correct Answer Option:', q.correct_answer_option)
            console.log('  - Correct Answer:', q.correct_answer)
            console.log('  - Correct Answer Type:', typeof q.correct_answer)
            console.log('  - Options:', q.options)
          })
          
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-test-questions-create`,
            {
              test_id: response.data.test_id,
              questions: preparedQuestions
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        }

        showSuccess(`${contentData.content_type === 'test' ? 'Test' : 'Practice'} created successfully with ${questions.length} questions!`)
        closeModal()
        fetchContents()
      } catch (err) {
        console.error('=== ERROR CREATING TEST ===')
        console.error('Error:', err)
        console.error('Response:', err.response?.data)
        
        // More detailed error message
        let errorMessage = `Failed to create ${contentData.content_type}`
        if (err.response?.data?.message) {
          errorMessage = err.response.data.message
        } else if (err.message) {
          errorMessage = err.message
        }
        
        alert(errorMessage)
      } finally {
        setLoadingSubmit(false)
      }
    }

    return (
      <form onSubmit={handleSubmit} style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Create {contentData.content_type === 'test' ? 'Test' : 'Practice'} Questions</h3>
        <div style={{ 
          padding: '12px', 
          background: '#f3f4f6', 
          borderRadius: '8px', 
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          <p><strong>{contentData.content_type === 'test' ? 'Test' : 'Practice'}:</strong> {testData.test_title}</p>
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
                {Object.entries(q.options).map(([key, value]) => (
                  <div key={key} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                      value={value}
                      onChange={(e) => updateOption(qIndex, key, e.target.value)}
                      placeholder={`Option ${key.toUpperCase()}`}
                      required
                      style={{ flex: 1 }}
                    />
                    {Object.keys(q.options).length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qIndex, key)}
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
                    {Object.entries(q.options).map(([key, value]) => (
                      <option key={key} value={key}>
                        Option {key.toUpperCase()}: {value || '(empty)'}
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
            {loadingSubmit ? 'Creating...' : `Create ${contentData.content_type === 'test' ? 'Test' : 'Practice'} with ${questions.length} Questions`}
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
      if (form.content_type === 'video' && !selectedFile) {
        newErrors.file = 'Please select a video file to upload'
      }
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) return

      if (form.content_type === 'test' || form.content_type === 'practice') {
        const createNow = window.confirm(
          `Do you want to create the ${form.content_type} questions now?\n\nClick OK to continue with ${form.content_type} creation, or Cancel to create the content only.`
        )
        
        if (createNow) {
          openModal(() => <CreateTestModal contentData={form} closeModal={closeModal} />)
          return
        }
      }

      setUploading(true)

      try {
        const token = getAuthToken()

        if ((form.content_type === 'file' || form.content_type === 'video') && selectedFile) {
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
            <option value="practice">Practice</option>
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
            <label>Upload Video File *</label>
            <input
              type="file"
              accept="video/*"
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
                Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={uploading}>
            {uploading ? 'Processing...' : ((form.content_type === 'test' || form.content_type === 'practice') ? 'Continue' : 'Save')}
          </button>
          <button type="button" onClick={closeModal} disabled={uploading}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Edit Content Modal (FIXED VERSION)
  const EditContentModal = ({ content, closeModal, showSuccess }) => {
    const [form, setForm] = useState({
      content_topic: content.content_topic || '',
      content_type: content.content_type || 'video',
      content_file_name: content.content_file_name || '',
      test_title: '',
      total_no: '',
      passing_score: '',
      test_time: '',
    })
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [errors, setErrors] = useState({})
    const [testData, setTestData] = useState(null)

    useEffect(() => {
      // If content is a test, load test details
      if (content.content_type === 'test' && content.tests && content.tests.length > 0) {
        const test = content.tests[0]
        setTestData(test)
        setForm(prev => ({
          ...prev,
          test_title: test.test_title || '',
          total_no: test.total_no || '',
          passing_score: test.passing_score || '',
          test_time: test.test_time || '',
        }))
      }
    }, [content])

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
      
      if (form.content_type === 'test' || form.content_type === 'practice') {
        if (!form.test_title.trim()) newErrors.test_title = 'Test title is required'
        if (!form.total_no) newErrors.total_no = 'Total questions is required'
        if (!form.passing_score) newErrors.passing_score = 'Passing score is required'
        if (!form.test_time) newErrors.test_time = 'Test time is required'
      }
      
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validate()) return

      // If it's a test or practice type, proceed to edit questions
      if (form.content_type === 'test' || form.content_type === 'practice') {
        // First update the basic content and test info
        setUploading(true)
        try {
          const token = getAuthToken()
          
          // ✅ FIX: Include course_id and course_curriculum_id in the payload
          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/admin/course-class-content-update/${content.id}`,
            {
              content_topic: form.content_topic,
              content_type: form.content_type,
              course_id: course.id,                    // ✅ ADDED
              course_curriculum_id: curriculum.id,     // ✅ ADDED
              test_title: form.test_title,
              total_no: form.total_no,
              passing_score: form.passing_score,
              test_time: form.test_time
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
          
          // Refetch contents to get the updated data
          await fetchContents()
          
          // Then open the questions edit modal
          openModal(() => <EditTestQuestionsModal 
            content={content}
            testData={testData}
            testInfo={{
              test_title: form.test_title,
              total_no: form.total_no,
              passing_score: form.passing_score,
              test_time: form.test_time
            }}
            closeModal={closeModal}
            showSuccess={showSuccess}
            fetchContents={fetchContents}
          />)
          
        } catch (err) {
          console.error(err)
          alert(err.response?.data?.message || `Failed to update ${form.content_type} info`)
        } finally {
          setUploading(false)
        }
        return
      }

      // For file/video content
      setUploading(true)

      try {
        const token = getAuthToken()

        if ((form.content_type === 'file' || form.content_type === 'video') && selectedFile) {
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
            <option value="practice">Practice</option>
          </select>
          {errors.content_type && (
            <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
              {errors.content_type}
            </p>
          )}
        </div>

        {/* Test-specific fields */}
        {(form.content_type === 'test' || form.content_type === 'practice') && (
          <div style={{ 
            background: '#f9fafb', 
            padding: '16px', 
            borderRadius: '8px',
            marginTop: '12px'
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>
              {form.content_type === 'test' ? 'Test Information' : 'Practice Information'}
            </h4>
            
            <div>
              <label>{form.content_type === 'test' ? 'Test' : 'Practice'} Title *</label>
              <input
                name="test_title"
                value={form.test_title}
                onChange={handleChange}
                placeholder="Chapter 1 Quiz"
                required
                style={{ borderColor: errors.test_title ? '#dc2626' : '' }}
              />
              {errors.test_title && (
                <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
                  {errors.test_title}
                </p>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px' }}>
              <div>
                <label>Total Questions *</label>
                <input
                  name="total_no"
                  value={form.total_no}
                  onChange={handleChange}
                  placeholder="10"
                  type="number"
                  required
                  style={{ borderColor: errors.total_no ? '#dc2626' : '' }}
                />
                {errors.total_no && (
                  <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
                    {errors.total_no}
                  </p>
                )}
              </div>
              <div>
                <label>Passing Score *</label>
                <input
                  name="passing_score"
                  value={form.passing_score}
                  onChange={handleChange}
                  placeholder="70"
                  type="number"
                  required
                  style={{ borderColor: errors.passing_score ? '#dc2626' : '' }}
                />
                {errors.passing_score && (
                  <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
                    {errors.passing_score}
                  </p>
                )}
              </div>
            </div>

            <div style={{ marginTop: '12px' }}>
              <label>{form.content_type === 'test' ? 'Test' : 'Practice'} Time (minutes) *</label>
              <input
                name="test_time"
                value={form.test_time}
                onChange={handleChange}
                placeholder="30"
                type="number"
                required
                style={{ borderColor: errors.test_time ? '#dc2626' : '' }}
              />
              {errors.test_time && (
                <p style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>
                  {errors.test_time}
                </p>
              )}
            </div>
          </div>
        )}
        
        {/* File upload for file type */}
        {form.content_type === 'file' && (
          <div>
            <label>Current File: {content.content_file_name ? content.content_file_name.split('/').pop() : 'None'}</label>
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
        
        {/* Video upload for video type */}
        {form.content_type === 'video' && (
          <div>
            <label>Current Video: {content.content_file_name ? content.content_file_name.split('/').pop() : 'None'}</label>
            <label style={{ marginTop: '8px', display: 'block' }}>Upload New Video (optional)</label>
            <input
              type="file"
              accept="video/*"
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
                New video: <strong>{selectedFile.name}</strong> ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <button type="submit" disabled={uploading}>
            {uploading ? 'Updating...' : ((form.content_type === 'test' || form.content_type === 'practice') ? 'Next: Edit Questions' : 'Update')}
          </button>
          <button type="button" onClick={closeModal} disabled={uploading}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  // Edit Test Questions Modal (FIXED VERSION)
  const EditTestQuestionsModal = ({ content, testData, testInfo, closeModal, showSuccess }) => {
    const [questions, setQuestions] = useState([])
    const [loadingSubmit, setLoadingSubmit] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      // Load existing questions
      if (testData && testData.test_contents) {
        const formattedQuestions = testData.test_contents.map(q => ({
          id: q.id,
          question: q.question || '',
          question_type: q.question_type || 'multiple-choice',
          options: q.question_type === 'multiple-choice' 
            ? (typeof q.options === 'string' ? JSON.parse(q.options) : q.options)
            : { 'a': '', 'b': '' },
          correct_answer_option: q.correct_answer_option || '',
          correct_answer: q.correct_answer || '',
          score: q.score || '',
        }))
        setQuestions(formattedQuestions)
      } else {
        // No existing questions, start with one empty question
        setQuestions([{
          question: '',
          question_type: 'multiple-choice',
          options: { 'a': '', 'b': '' },
          correct_answer_option: '',
          correct_answer: '',
          score: '',
        }])
      }
      setLoading(false)
    }, [testData])

    const addQuestion = () => {
      setQuestions([...questions, {
        question: '',
        question_type: 'multiple-choice',
        options: { 'a': '', 'b': '' },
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
      const currentOptions = updated[questionIndex].options
      const keys = Object.keys(currentOptions)
      const lastKey = keys[keys.length - 1]
      const nextKey = String.fromCharCode(lastKey.charCodeAt(0) + 1)
      updated[questionIndex].options[nextKey] = ''
      setQuestions(updated)
    }

    const removeOption = (questionIndex, optionKey) => {
      const updated = [...questions]
      if (Object.keys(updated[questionIndex].options).length > 2) {
        delete updated[questionIndex].options[optionKey]
        setQuestions(updated)
      }
    }

    const updateOption = (questionIndex, optionKey, value) => {
      const updated = [...questions]
      updated[questionIndex].options[optionKey] = value
      setQuestions(updated)
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      setLoadingSubmit(true)
      
      try {
        const token = getAuthToken()
        
        // FIXED: Prepare questions with correct_answer populated for multiple-choice
        const preparedQuestions = questions.map(q => {
          if (q.question_type === 'multiple-choice') {
            // Get the actual text of the correct option
            const correctAnswerText = q.options[q.correct_answer_option]
            
            return {
              ...q,
              correct_answer: correctAnswerText  // ✅ FIXED: Set correct_answer to the option text
            }
          }
          // For descriptive questions, correct_answer is already set
          return q
        })
        
        // Update questions
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/admin/course-test-questions-update/${testData.id}`,
          {
            questions: preparedQuestions
          },
          { headers: { Authorization: `Bearer ${token}` } }
        )

        showSuccess(`${content.content_type === 'test' ? 'Test' : 'Practice'} updated successfully with ${questions.length} questions!`)
        closeModal()
        fetchContents()
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || `Failed to update ${content.content_type} questions`)
      } finally {
        setLoadingSubmit(false)
      }
    }

    if (loading) {
      return <div style={{ padding: '20px', textAlign: 'center' }}>Loading questions...</div>
    }

    return (
      <form onSubmit={handleSubmit} style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <h3>Edit {content.content_type === 'test' ? 'Test' : 'Practice'} Questions</h3>
        <div style={{ 
          padding: '12px', 
          background: '#f3f4f6', 
          borderRadius: '8px', 
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          <p><strong>{content.content_type === 'test' ? 'Test' : 'Practice'}:</strong> {testInfo.test_title}</p>
          <p><strong>Total Questions:</strong> {testInfo.total_no} | <strong>Time:</strong> {testInfo.test_time} mins | <strong>Passing:</strong> {testInfo.passing_score}%</p>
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
                {Object.entries(q.options).map(([key, value]) => (
                  <div key={key} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                      value={value}
                      onChange={(e) => updateOption(qIndex, key, e.target.value)}
                      placeholder={`Option ${key.toUpperCase()}`}
                      required
                      style={{ flex: 1 }}
                    />
                    {Object.keys(q.options).length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qIndex, key)}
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
                    {Object.entries(q.options).map(([key, value]) => (
                      <option key={key} value={key}>
                        Option {key.toUpperCase()}: {value || '(empty)'}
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
            {loadingSubmit ? 'Updating...' : `Update ${content.content_type === 'test' ? 'Test' : 'Practice'} with ${questions.length} Questions`}
          </button>
          <button type="button" onClick={closeModal} disabled={loadingSubmit}>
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
          {(content.content_type === 'test' || content.content_type === 'practice')
            ? `This will permanently delete the ${content.content_type} and all associated questions.`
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
    const handleDownload = () => {
      if (content.content_file_name) {
        window.open(content.content_file_name, '_blank')
      }
    }

    // For test or practice content type
    if (content.content_type === 'test' || content.content_type === 'practice') {
      const test = content.tests && content.tests.length > 0 ? content.tests[0] : null
      
      return (
        <div style={{ maxWidth: '900px', maxHeight: '80vh', overflowY: 'auto' }}>
          <h3>{content.content_type === 'test' ? 'Test Details' : 'Practice Details'}</h3>
          <div style={{ 
            background: '#f9fafb', 
            padding: '16px', 
            borderRadius: '8px', 
            marginBottom: '20px' 
          }}>
            <h4 style={{ marginTop: 0, marginBottom: '12px', color: '#111827' }}>
              {content.content_topic}
            </h4>
            {test ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
                <p><strong>{content.content_type === 'test' ? 'Test' : 'Practice'} Title:</strong> {test.test_title}</p>
                <p><strong>Total Questions:</strong> {test.total_no}</p>
                <p><strong>Passing Score:</strong> {test.passing_score}</p>
                <p><strong>{content.content_type === 'test' ? 'Test' : 'Practice'} Time:</strong> {test.test_time} minutes</p>
              </div>
            ) : (
              <p style={{ color: '#6b7280' }}>No {content.content_type} details available</p>
            )}
          </div>

          {test && test.test_contents && test.test_contents.length > 0 ? (
            <>
              <h4 style={{ marginBottom: '16px' }}>Questions ({test.test_contents.length})</h4>
              {test.test_contents.map((question, index) => (
                <div 
                  key={question.id} 
                  style={{ 
                    border: '1px solid #e5e7eb', 
                    borderRadius: '8px', 
                    padding: '16px', 
                    marginBottom: '16px',
                    background: '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <h5 style={{ margin: 0, color: '#1f2937' }}>Question {index + 1}</h5>
                    <span style={{ 
                      background: '#dbeafe', 
                      color: '#1e40af', 
                      padding: '4px 12px', 
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {question.score} points
                    </span>
                  </div>
                  
                  <p style={{ 
                    fontSize: '15px', 
                    color: '#374151', 
                    marginBottom: '12px',
                    fontWeight: '500'
                  }}>
                    {question.question}
                  </p>

                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
                    <strong>Type:</strong> {question.question_type === 'multiple-choice' ? 'Multiple Choice' : 'Descriptive'}
                  </div>

                  {question.question_type === 'multiple-choice' && question.options ? (
                    <div style={{ marginTop: '12px' }}>
                      <strong style={{ fontSize: '13px', color: '#374151' }}>Options:</strong>
                      <div style={{ marginTop: '8px', marginLeft: '12px' }}>
                        {(() => {
                          try {
                            const options = typeof question.options === 'string' 
                              ? JSON.parse(question.options) 
                              : question.options
                            return Object.entries(options).map(([key, value]) => (
                              <div 
                                key={key} 
                                style={{ 
                                  padding: '8px 12px', 
                                  marginBottom: '6px',
                                  background: key === question.correct_answer_option ? '#d1fae5' : '#f9fafb',
                                  border: `1px solid ${key === question.correct_answer_option ? '#6ee7b7' : '#e5e7eb'}`,
                                  borderRadius: '6px',
                                  fontSize: '14px'
                                }}
                              >
                                <strong>{key.toUpperCase()}:</strong> {value}
                                {key === question.correct_answer_option && (
                                  <span style={{ 
                                    marginLeft: '8px', 
                                    color: '#059669',
                                    fontWeight: '600'
                                  }}>
                                    ✓ Correct
                                  </span>
                                )}
                              </div>
                            ))
                          } catch (e) {
                            return <p style={{ color: '#dc2626' }}>Error parsing options</p>
                          }
                        })()}
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginTop: '12px' }}>
                      <strong style={{ fontSize: '13px', color: '#374151' }}>Correct Answer:</strong>
                      <div style={{ 
                        marginTop: '8px', 
                        padding: '12px', 
                        background: '#d1fae5',
                        border: '1px solid #6ee7b7',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#065f46'
                      }}>
                        {question.correct_answer}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </>
          ) : (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px' }}>
              No questions available for this {content.content_type}
            </p>
          )}

          <button 
            type="button" 
            onClick={closeModal} 
            style={{ marginTop: '20px', width: '100%' }}
          >
            Close
          </button>
        </div>
      )
    }

    // For video content type
    if (content.content_type === 'video') {
      return (
        <div style={{ maxWidth: '800px' }}>
          <h3>Video Content</h3>
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: '#111827', marginBottom: '8px' }}>{content.content_topic}</h4>
            {content.content_file_name && (
              <div style={{ 
                background: '#000', 
                borderRadius: '8px', 
                overflow: 'hidden',
                marginTop: '16px'
              }}>
                <video 
                  controls 
                  style={{ width: '100%', maxHeight: '450px' }}
                  src={`${import.meta.env.VITE_FILE_BASE_URL}/${content.content_file_name}`}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}
            {!content.content_file_name && (
              <p style={{ color: '#6b7280', padding: '20px', textAlign: 'center', background: '#f9fafb', borderRadius: '8px' }}>
                No video file available
              </p>
            )}
          </div>
          <button type="button" onClick={closeModal} style={{ width: '100%' }}>
            Close
          </button>
        </div>
      )
    }

    // For file content type (doc/pdf)
    if (content.content_type === 'file') {
      const isPDF = content.content_file_name && content.content_file_name.toLowerCase().endsWith('.pdf')
      
      return (
        <div style={{ maxWidth: '900px', maxHeight: '80vh' }}>
          <h3>File Content</h3>
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: '#111827', marginBottom: '8px' }}>{content.content_topic}</h4>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>
              <strong>File:</strong> {content.content_file_name ? content.content_file_name.split('/').pop() : 'N/A'}
            </p>
            
            {content.content_file_name && (
              <>
                <button 
                  type="button" 
                  onClick={handleDownload}
                  style={{ 
                    background: '#3b82f6', 
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📥 Download File
                </button>

                {isPDF ? (
                  <div style={{ 
                    border: '1px solid #e5e7eb', 
                    borderRadius: '8px', 
                    overflow: 'hidden',
                    height: '500px'
                  }}>
                    <iframe
                      src={`${import.meta.env.VITE_FILE_BASE_URL}/${content.content_file_name}`}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                      title="PDF Viewer"
                    />
                  </div>
                ) : (
                  <div style={{ 
                    padding: '40px', 
                    background: '#f9fafb', 
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <p style={{ color: '#6b7280' }}>
                      Preview not available for this file type. Please download to view.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
          <button type="button" onClick={closeModal} style={{ width: '100%' }}>
            Close
          </button>
        </div>
      )
    }

    // Default view
    return (
      <div>
        <h3>Content Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p><strong>Topic:</strong> {content.content_topic}</p>
          <p><strong>Type:</strong> {content.content_type}</p>
          <p><strong>File Name:</strong> {content.content_file_name || 'N/A'}</p>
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