// AssessmentPage.tsx - API Integrated Version
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, AlertTriangle, CheckCircle, XCircle, Award, ChevronLeft, Loader } from 'lucide-react';

interface LocationState {
  courseSlug: string;
  classId: number;
  contentId: number;
  curriculumId: number;
  testTitle: string;
  testInfo: any;
}

interface TestContent {
  id: number;
  course_test_id: number;
  question: string;
  correct_answer: string;
  question_type: string;
  options: string;
  correct_answer_option: string;
  score: number;
}

interface TestData {
  id: number;
  course_id: number;
  course_curriculum_id: number;
  course_class_content_id: number;
  test_title: string;
  slug: string;
  total_no: string;
  passing_score: string;
  test_time: string;
  test_contents: TestContent[];
}

interface ParsedOptions {
  [key: string]: string;
}

interface Results {
  score: number;
  totalScore: number;
  percentage: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
}

const AssessmentPage = () => {
  const { courseSlug, testSlug } = useParams<{ courseSlug: string; testSlug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { classId, contentId, curriculumId } = (location.state as LocationState) || {};
  
  const [testData, setTestData] = useState<TestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [results, setResults] = useState<Results | null>(null);
  
  const timerRef = useRef<number | null>(null);
  const visibilityRef = useRef(true);

  useEffect(() => {
  fetchTestData();
}, [courseSlug, testSlug]);

  const fetchTestData = async () => {
    try {
      setLoading(true);
      
      // Use courseSlug from URL params, not from location.state
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/course/${courseSlug}/${testSlug}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch test data');
      }

      const data = await response.json();
      
      if (data.status === 200 && data.test) {
        setTestData(data.test);
        const timeInMinutes = parseInt(data.test.test_time);
        setTimeRemaining(timeInMinutes * 60);
      } else {
        throw new Error('Test not found');
      }
    } catch (err) {
      console.error('Error fetching test:', err);
      alert('Failed to load test. Please try again.');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!started || submitted) return;

    timerRef.current = window.setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleForceSubmit('Time is up!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.hidden && !submitted) {
        handleForceSubmit('Test submitted due to switching tabs/minimizing window.');
      }
    };

    const handleBlur = () => {
      if (!submitted && visibilityRef.current) {
        visibilityRef.current = false;
        setWarningMessage('Warning: Do not switch windows or tabs!');
        setShowWarning(true);
        
        setTimeout(() => {
          setShowWarning(false);
        }, 3000);
      }
    };

    const handleFocus = () => {
      visibilityRef.current = true;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [started, submitted]);

  const handleForceSubmit = (reason: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setWarningMessage(reason);
    setShowWarning(true);
    setTimeout(() => {
      handleSubmitLogic();
    }, 2000);
  };

  const handleStartTest = () => {
    setStarted(true);
  };

  const handleAnswerSelect = (questionId: number, optionKey: string) => {
    if (submitted) return;
    
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionKey
    }));
  };

  const handleSubmit = () => {
    if (window.confirm('Are you sure you want to submit the test? You cannot change answers after submission.')) {
      if (timerRef.current) clearInterval(timerRef.current);
      handleSubmitLogic();
    }
  };

  const handleSubmitLogic = async () => {
    if (!testData) return;

    setSubmitting(true);
    
    // Calculate results
    const calculatedResults = calculateResults();
    setResults(calculatedResults);

    // Prepare submission data
    const submissionData = {
      course_id: testData.course_id,
      course_curriculum_id: testData.course_curriculum_id,
      course_class_id: classId,
      course_class_content_id: testData.course_class_content_id,
      course_test_id: testData.id,
      score: calculatedResults.score,
      total_score: calculatedResults.totalScore,
      percentage: calculatedResults.percentage,
      passed: calculatedResults.passed ? 1 : 0,
      time_taken: parseInt(testData.test_time) * 60 - timeRemaining, // in seconds
      answers: testData.test_contents.map((question) => ({
        question_id: question.id,
        selected_answer: answers[question.id] || null,
        correct_answer: question.correct_answer_option,
        is_correct: answers[question.id] === question.correct_answer_option ? 1 : 0,
        score_earned: answers[question.id] === question.correct_answer_option ? question.score : 0
      }))
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/test-submission`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(submissionData)
      });

      const data = await response.json();

      if (response.ok && data.status === 200) {
        console.log('Test submitted successfully:', data);
        
        // Store in sessionStorage for course page to pick up
        sessionStorage.setItem('testCompletion', JSON.stringify({
          courseSlug: courseSlug,
          classId: classId,
          curriculumId: curriculumId,
          score: calculatedResults.percentage,
          passed: calculatedResults.passed
        }));
        
        setSubmitted(true);
        setShowWarning(false);
      } else {
        throw new Error(data.message || 'Failed to submit test');
      }
    } catch (err) {
      console.error('Error submitting test:', err);
      alert('Failed to submit test. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateResults = (): Results => {
    if (!testData) return { 
      score: 0, 
      totalScore: 0, 
      percentage: 0, 
      passed: false,
      correctAnswers: 0,
      totalQuestions: 0
    };
    
    let correctCount = 0;
    let earnedScore = 0;
    let totalScore = 0;

    testData.test_contents.forEach((question) => {
      totalScore += question.score;
      
      if (answers[question.id] === question.correct_answer_option) {
        correctCount++;
        earnedScore += question.score;
      }
    });

    const percentage = totalScore > 0 ? (earnedScore / totalScore) * 100 : 0;
    const passingPercentage = parseInt(testData.passing_score.replace('%', ''));
    const passed = percentage >= passingPercentage;

    return { 
      score: earnedScore,
      totalScore: totalScore,
      percentage: Math.round(percentage * 10) / 10,
      passed: passed,
      correctAnswers: correctCount,
      totalQuestions: testData.test_contents.length
    };
  };

  const parseOptions = (optionsString: string): ParsedOptions => {
    try {
      return JSON.parse(optionsString);
    } catch (e) {
      console.error('Error parsing options:', e);
      return {};
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleBackToCourse = () => {
    if (courseSlug) {
      navigate(`/course/${courseSlug}`);
    } else {
      navigate(-1);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <Loader size={48} style={{ animation: 'spin 1s linear infinite' }} />
        <div style={{ fontSize: '1.25rem', color: '#6b7280' }}>Loading test...</div>
      </div>
    );
  }

  if (!testData) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        gap: '1rem'
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700' }}>Test Not Found</h1>
        <button 
          onClick={() => navigate(-1)} 
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            borderRadius: '0.375rem',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <ChevronLeft size={20} />
          Go Back
        </button>
      </div>
    );
  }

  if (!started) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#f9fafb', 
        padding: '2rem 1rem',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{ 
          maxWidth: '800px', 
          margin: '0 auto',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          padding: '3rem',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <Award size={64} style={{ color: '#f59e0b', margin: '0 auto 1rem' }} />
            <h1 style={{ color: '#111827', fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
              {testData.test_title}
            </h1>
          </div>

          <div style={{ 
            color: '#111827', 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '1.5rem',
            marginBottom: '2rem',
            padding: '1.5rem',
            backgroundColor: '#f9fafb',
            borderRadius: '0.5rem'
          }}>
            <div style={{ textAlign: 'center' }}>
              <Clock size={32} style={{ color: '#3b82f6', margin: '0 auto 0.5rem' }} />
              <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Duration</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{testData.test_time} min</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Award size={32} style={{ color: '#f59e0b', margin: '0 auto 0.5rem' }} />
              <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Questions</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{testData.total_no}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <CheckCircle size={32} style={{ color: '#16a34a', margin: '0 auto 0.5rem' }} />
              <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Passing Score</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{testData.passing_score}</div>
            </div>
          </div>

          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '1.5rem', 
            borderRadius: '0.5rem',
            border: '1px solid #fbbf24',
            marginBottom: '2rem'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', color: '#92400e' }}>
              Instructions
            </h2>
            <ul style={{ paddingLeft: '1.5rem', color: '#78350f', lineHeight: '1.8' }}>
              <li>This test has {testData.total_no} questions</li>
              <li>You have {testData.test_time} minutes to complete</li>
              <li>You need to score at least {testData.passing_score} to pass</li>
              <li>Do not switch tabs or minimize the browser during the test</li>
              <li>Once submitted, you cannot change your answers</li>
            </ul>
          </div>

          <button 
            onClick={handleStartTest}
            style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              fontSize: '1.125rem',
              fontWeight: '600',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f9fafb',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {showWarning && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#dc2626',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          zIndex: 1000,
          boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
        }}>
          <AlertTriangle size={24} />
          <span style={{ fontWeight: '600' }}>{warningMessage}</span>
        </div>
      )}

      <div style={{
        backgroundColor: '#1e293b',
        color: 'white',
        padding: '1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>
            {testData.test_title}
          </h1>
          
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={24} />
              <span style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600',
                color: timeRemaining < 60 ? '#fca5a5' : 'white'
              }}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={24} />
              <span style={{ fontSize: '1.125rem' }}>
                Total: {testData.test_contents.reduce((sum, q) => sum + q.score, 0)} marks
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {testData.test_contents.map((question, qIndex) => {
            const options = parseOptions(question.options);
            const userAnswer = answers[question.id];
            const isCorrect = submitted && userAnswer === question.correct_answer_option;

            return (
              <div 
                key={question.id}
                style={{
                  backgroundColor: 'white',
                  padding: '2rem',
                  borderRadius: '0.75rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  border: submitted ? (isCorrect ? '2px solid #16a34a' : '2px solid #dc2626') : '1px solid #e5e7eb'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem'
                }}>
                  <span style={{ 
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '600'
                  }}>
                    Question {qIndex + 1}
                  </span>
                  {submitted && (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      color: isCorrect ? '#16a34a' : '#dc2626',
                      fontWeight: '600'
                    }}>
                      {isCorrect ? (
                        <>
                          <CheckCircle size={24} />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle size={24} />
                          <span>Incorrect</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <h3 style={{ 
                  color: '#111827',
                  fontSize: '1.25rem', 
                  fontWeight: '600', 
                  marginBottom: '1.5rem',
                  lineHeight: '1.6'
                }}>
                  {question.question}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {Object.entries(options).map(([key, value], index) => {
                    const isSelected = userAnswer === key;
                    const isCorrectOption = key === question.correct_answer_option;
                    
                    let backgroundColor = 'white';
                    let borderColor = '#e5e7eb';
                    
                    if (submitted) {
                      if (isCorrectOption) {
                        backgroundColor = '#dcfce7';
                        borderColor = '#16a34a';
                      } else if (isSelected && !isCorrectOption) {
                        backgroundColor = '#fee2e2';
                        borderColor = '#dc2626';
                      }
                    } else if (isSelected) {
                      backgroundColor = '#dbeafe';
                      borderColor = '#3b82f6';
                    }

                    return (
                      <button
                        key={key}
                        onClick={() => handleAnswerSelect(question.id, key)}
                        disabled={submitted}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          padding: '1rem',
                          backgroundColor: backgroundColor,
                          border: `2px solid ${borderColor}`,
                          borderRadius: '0.5rem',
                          cursor: submitted ? 'not-allowed' : 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => {
                          if (!submitted && !isSelected) {
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                          }
                        }}
                        onMouseOut={(e) => {
                          if (!submitted && !isSelected) {
                            e.currentTarget.style.backgroundColor = 'white';
                          }
                        }}
                      >
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          border: `2px solid ${isSelected ? '#3b82f6' : '#d1d5db'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {isSelected && (
                            <div style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: '#3b82f6'
                            }} />
                          )}
                        </div>
                        <span style={{ 
                          color: '#111827',
                          fontWeight: '500', 
                          fontSize: '1rem',
                          flex: 1
                        }}>
                          {index + 1}. {value}
                        </span>
                        {submitted && isCorrectOption && (
                          <CheckCircle size={24} style={{ color: '#16a34a' }} />
                        )}
                        {submitted && isSelected && !isCorrectOption && (
                          <XCircle size={24} style={{ color: '#dc2626' }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: '#f0fdf4',
                    borderRadius: '0.5rem',
                    border: '1px solid #16a34a'
                  }}>
                    <div style={{ fontWeight: '600', color: '#15803d', marginBottom: '0.25rem' }}>
                      Correct Answer:
                    </div>
                    <div style={{ color: '#166534' }}>
                      {question.correct_answer_option.toUpperCase()}. {options[question.correct_answer_option]}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted ? (
          <div style={{ 
            marginTop: '2rem', 
            padding: '2rem',
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <button 
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                padding: '1rem 3rem',
                backgroundColor: submitting ? '#9ca3af' : '#16a34a',
                color: 'white',
                fontSize: '1.125rem',
                fontWeight: '600',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: submitting ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              {submitting ? (
                <>
                  <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  Submitting...
                </>
              ) : (
                'Submit Test'
              )}
            </button>
          </div>
        ) : results && (
          <div style={{
            marginTop: '2rem',
            padding: '2rem',
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              textAlign: 'center',
              marginBottom: '2rem'
            }}>
              Test Results
            </h2>
            
            <div style={{ 
              textAlign: 'center',
              marginBottom: '2rem'
            }}>
              <div style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                backgroundColor: results.passed ? '#dcfce7' : '#fee2e2',
                border: `8px solid ${results.passed ? '#16a34a' : '#dc2626'}`,
                marginBottom: '1rem'
              }}>
                <div style={{ 
                  fontSize: '3rem', 
                  fontWeight: '700',
                  color: results.passed ? '#15803d' : '#991b1b'
                }}>
                  {results.percentage}%
                </div>
                <div style={{ 
                  fontSize: '1.125rem', 
                  fontWeight: '600',
                  color: results.passed ? '#15803d' : '#991b1b'
                }}>
                  {results.passed ? 'Passed!' : 'Failed'}
                </div>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#f0fdf4',
                borderRadius: '0.5rem',
                border: '2px solid #16a34a'
              }}>
                <CheckCircle size={32} style={{ color: '#16a34a', marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.875rem', color: '#15803d', marginBottom: '0.25rem' }}>
                  Correct Answers
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: '700', color: '#15803d' }}>
                  {results.correctAnswers} / {results.totalQuestions}
                </div>
              </div>
              
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#fef3c7',
                borderRadius: '0.5rem',
                border: '2px solid #f59e0b'
              }}>
                <Award size={32} style={{ color: '#f59e0b', marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.875rem', color: '#92400e', marginBottom: '0.25rem' }}>
                  Score Obtained
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: '700', color: '#92400e' }}>
                  {results.score} / {results.totalScore}
                </div>
              </div>
            </div>

            {results.passed ? (
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#dcfce7',
                borderRadius: '0.5rem',
                border: '2px solid #16a34a',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <CheckCircle size={32} style={{ color: '#16a34a' }} />
                <p style={{ margin: 0, color: '#15803d', fontSize: '1.125rem', fontWeight: '600' }}>
                  Congratulations! You have unlocked the next lesson.
                </p>
              </div>
            ) : (
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#fee2e2',
                borderRadius: '0.5rem',
                border: '2px solid #dc2626',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <XCircle size={32} style={{ color: '#dc2626' }} />
                <p style={{ margin: 0, color: '#991b1b', fontSize: '1.125rem', fontWeight: '600' }}>
                  Please try again. You need {testData.passing_score} to pass.
                </p>
              </div>
            )}

            <button 
              onClick={handleBackToCourse}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                fontSize: '1.125rem',
                fontWeight: '600',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <ChevronLeft size={20} />
              Back to Course
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AssessmentPage;