import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, User, DollarSign, CheckCircle, Lock, Award, PlayCircle, X, Download, FileText, ClipboardList, AlertCircle, Share2, RefreshCw } from 'lucide-react';
import './styles/CoursePage.css'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface StudentTest {
  id: number;
  course_test_id: number;
  course_enrollment_id: number;
  test_score: string;
  test_result: 'passed' | 'failed';
  correct_answer: number;
  wrong_answer: number;
  created_at: string;
  updated_at: string;
}

interface Test {
  id: number;
  course_id: number;
  course_curriculum_id: number;
  course_class_content_id: number;
  test_title: string;
  slug: string;
  total_no: string;
  passing_score: string;
  test_time: string;
  created_at: string | null;
  updated_at: string | null;
}

interface Content {
  id: number;
  content_topic: string;
  content_type: 'video' | 'file' | 'test' | 'practice';
  content_file_name: string | null;
  test: Test | null;
  student_test: StudentTest | null;
}

interface Class {
  id: number;
  title: string;
  free: 'yes' | 'no';
  completed: boolean;
  contents: Content[];
}

interface Curriculum {
  id: number;
  chapter: string;
  name: string;
  classes: Class[];
  completion_percentage: number;
}

interface Instructor {
  id: number;
  name: string;
  designation: string;
  photo: string | null;
  about: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface CourseData {
  id?: number;
  name: string;
  slug: string;
  course_code: string;
  course_description: string;
  course_overview: string | null;
  course_outcome: string | null;
  prospective_students: string | null;
  duration: string;
  lecture_no: string;
  level: string;
  mode: string;
  language: string;
  job_placement: 'yes' | 'no';
  course_fee: string;
  course_image?: string;
  instructor: Instructor;
  enrollment: 'active' | 'requested' | 'passed' | 'pending' | 'hold' | null;
  enrollment_id?: number;
  curriculum: Curriculum[];
  certificate?: string;
}

interface VideoInfo {
  url: string;
  title: string;
  classId: number;
  contentId: number;
}

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: ToastType;
}

interface PracticeAttempt {
  id: number;
  score: string;
  result: 'passed' | 'failed';
  correct_answer: number;
  wrong_answer: number;
  created_at: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CoursePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  // Course data state
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI state
  const [expandedSections, setExpandedSections] = useState<number[]>([]);
  const [expandedClasses, setExpandedClasses] = useState<number[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoInfo | null>(null);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // Practice attempts state
  const [practiceAttempts, setPracticeAttempts] = useState<Record<number, PracticeAttempt[]>>({});
  const [loadingPracticeAttempts, setLoadingPracticeAttempts] = useState<Record<number, boolean>>({});

  const [expandedPracticeAttempts, setExpandedPracticeAttempts] = useState<number[]>([]);

  const togglePracticeAttempts = useCallback((contentId: number) => {
  setExpandedPracticeAttempts(prev => 
    prev.includes(contentId) 
      ? prev.filter(id => id !== contentId)
      : [...prev, contentId]
  );
}, []);
  
  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // Form state
  const [enrollFormData, setEnrollFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    slot: '',
    batch_no: '',
    payment: '',
    password: '', // Add password field
    create_account: false
  });


  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  const showToast = useCallback((title: string, message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: ToastMessage = { id, title, message, type };
    
    setToasts(prev => [...prev, newToast]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const getToastColor = (type: ToastType) => {
    switch (type) {
      case 'success': return { bg: '#16a34a', icon: '✓' };
      case 'error': return { bg: '#dc2626', icon: '✕' };
      case 'warning': return { bg: '#f59e0b', icon: '⚠' };
      case 'info': return { bg: '#3b82f6', icon: 'ℹ' };
      default: return { bg: '#6b7280', icon: '•' };
    }
  };

  // ============================================================================
  // META TAGS FOR SOCIAL SHARING
  // ============================================================================

  const updateMetaTags = useCallback((courseData: CourseData) => {
    const courseUrl = window.location.href;
    const courseImage = courseData.course_image || 'https://api.ehaspatal.com/default-course-image.jpg';
    
    // Update or create meta tags
    const metaTags = [
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: courseUrl },
      { property: 'og:title', content: `${courseData.name} - Online Course` },
      { property: 'og:description', content: courseData.course_description },
      { property: 'og:image', content: courseImage },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'fb:app_id', content: 'YOUR_FACEBOOK_APP_ID' }, // Replace with your Facebook App ID
      
      // Twitter Card tags
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: `${courseData.name} - Online Course` },
      { name: 'twitter:description', content: courseData.course_description },
      { name: 'twitter:image', content: courseImage },
    ];

    metaTags.forEach(({ property, name, content }) => {
      const attribute = property ? 'property' : 'name';
      const value = property || name;
      
      let element = document.querySelector(`meta[${attribute}="${value}"]`);
      
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, value!);
        document.head.appendChild(element);
      }
      
      element.setAttribute('content', content);
    });

    // Update page title
    document.title = `${courseData.name} - Online Course | eHaspatal`;
  }, []);

  // ============================================================================
  // FACEBOOK SHARE HANDLER
  // ============================================================================

  const handleFacebookShare = useCallback(() => {
    if (!course) return;

    // Use your Laravel backend URL for sharing
    // This ensures Facebook can access it and see the meta tags
    const backendUrl = 'https://api.ehaspatal.com';
    const shareUrl = `${backendUrl}/course/${course.slug}`;

    console.log(shareUrl)
    
    // Facebook share dialog
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    
    const width = 600;
    const height = 600;
    const left = Math.max(0, (window.screen.width - width) / 2);
    const top = Math.max(0, (window.screen.height - height) / 2);
    
    const popup = window.open(
      facebookUrl,
      'FacebookShare',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`
    );

    if (popup) {
      popup.focus();
      showToast('Opening Facebook', 'Share dialog opening with preview!', 'info');
    } else {
      showToast('Popup Blocked', 'Please allow popups to share.', 'warning');
    }
  }, [course, showToast]);

  // ============================================================================
  // PRACTICE ATTEMPTS FUNCTIONS
  // ============================================================================

  const fetchPracticeAttempts = useCallback(async (contentId: number, testId: number) => {
    if (loadingPracticeAttempts[contentId]) return;

    setLoadingPracticeAttempts(prev => ({ ...prev, [contentId]: true }));

    try {
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      // API endpoint matching your Laravel route
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/practice-attempts/${testId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('Practice attempts fetched:', data.attempts); // Debug log
        setPracticeAttempts(prev => ({
          ...prev,
          [contentId]: data.attempts || []
        }));
      } else {
        console.error('Failed to fetch practice attempts:', response.status);
      }
    } catch (err) {
      console.error('Error fetching practice attempts:', err);
    } finally {
      setLoadingPracticeAttempts(prev => ({ ...prev, [contentId]: false }));
    }
  }, [loadingPracticeAttempts]);

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const isEnrolled = useMemo(() => 
    ['active', 'hold', 'passed'].includes(course?.enrollment || ''),
    [course?.enrollment]
  );

  const hasPassed = useMemo(() => 
    course?.enrollment === 'passed',
    [course?.enrollment]
  );

  const hasEnrollmentRequest = useMemo(() => 
    course?.enrollment === 'requested' || course?.enrollment === 'pending',
    [course?.enrollment]
  );

  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  const fetchCourseData = useCallback(async () => {
    if (!slug) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/course/${slug}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch course data');
      }

      const data = await response.json();
      setCourse(data.single);
      
      // Update meta tags for social sharing
      updateMetaTags(data.single);
      
      if (data.single.curriculum && data.single.curriculum.length > 0) {
        setExpandedSections([data.single.curriculum[0].id]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      showToast('Error', errorMessage, 'error');
      console.error('Error fetching course:', err);
    } finally {
      setLoading(false);
    }
  }, [slug, showToast, updateMetaTags]);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    setIsLoggedIn(!!token);
    
    fetchCourseData();

    const handleTestCompletion = () => {
      const testCompletionData = sessionStorage.getItem('testCompletion');
      if (testCompletionData) {
        try {
          const data = JSON.parse(testCompletionData);
          if (data.courseSlug === slug) {
            markClassAttendance(data.classId, data.curriculumId);
            showToast(
              'Test Completed!',
              `Score: ${data.score}% - ${data.passed ? 'Passed! 🎉' : 'Keep trying!'}`,
              data.passed ? 'success' : 'warning'
            );
          }
          sessionStorage.removeItem('testCompletion');
        } catch (err) {
          console.error('Error parsing test completion data:', err);
        }
      }
    };

    handleTestCompletion();
  }, [slug, fetchCourseData, showToast]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const toggleSection = useCallback((sectionId: number) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  }, []);

  const toggleClass = useCallback((classId: number) => {
    setExpandedClasses(prev => 
      prev.includes(classId) 
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    );
  }, []);

  const handleEnroll = useCallback(() => {
    setShowEnrollModal(true);
  }, []);

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!course?.id) {
      showToast('Error', 'Course information is missing', 'error');
      return;
    }

    // Validate password for non-logged-in users
    if (!isLoggedIn && !enrollFormData.password) {
      showToast('Password Required', 'Please enter a password to create your account', 'error');
      return;
    }

    if (!isLoggedIn && enrollFormData.password.length < 6) {
      showToast('Password Too Short', 'Password must be at least 6 characters', 'error');
      return;
    }

    setEnrolling(true);

    try {
      const token = localStorage.getItem('auth_token');
      
      const payload: any = {
        full_name: enrollFormData.full_name,
        email: enrollFormData.email,
        phone: enrollFormData.phone,
        slot: enrollFormData.slot,
        batch_no: enrollFormData.batch_no,
        payment: enrollFormData.payment,
        course_id: course.id,
      };

      // Add password and create_account flag for non-logged-in users
      if (!isLoggedIn) {
        payload.password = enrollFormData.password;
        payload.create_account = 1;
      }
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.status === 200) {
        showToast('Success!', data.message || 'Enrollment successful! Please check your email.', 'success');
        setShowEnrollModal(false);
        setEnrollFormData({
          full_name: '',
          email: '',
          phone: '',
          slot: '',
          batch_no: '',
          payment: '',
          password: '',
          create_account: false
        });
        
        await fetchCourseData();
      } else {
        const errorMessages = data.errors 
          ? Object.values(data.errors).flat().join('\n')
          : data.message || 'Enrollment failed. Please try again.';
        showToast('Enrollment Failed', errorMessages, 'error');
      }
    } catch (err) {
      console.error('Error enrolling:', err);
      showToast('Error', 'An error occurred. Please try again.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  const isContentLocked = useCallback((classItem: Class, curriculumId: number) => {
    if (classItem.free === 'yes') {
      return false;
    }

    if (!isEnrolled) {
      return true;
    }

    const curriculum = course?.curriculum.find(c => c.id === curriculumId);
    if (!curriculum) return false;

    const classIndex = curriculum.classes.findIndex(c => c.id === classItem.id);
    
    if (classIndex === 0) return false;
    
    if (classIndex > 0) {
      const previousClass = curriculum.classes[classIndex - 1];
      return !previousClass.completed;
    }

    return false;
  }, [course, isEnrolled]);

  const handleVideoClick = useCallback((content: Content, classItem: Class, curriculumId: number) => {
    if (isContentLocked(classItem, curriculumId)) {
      if (!isEnrolled) {
        showToast('Enrollment Required', 'Please enroll in this course to access this content!', 'error');
      } else {
        showToast('Content Locked', 'Please complete the previous class to unlock this content!', 'warning');
      }
      return;
    }

    if (content.content_file_name) {
      setSelectedVideo({
        url: content.content_file_name,
        title: content.content_topic,
        classId: classItem.id,
        contentId: content.id
      });
    }
  }, [isContentLocked, isEnrolled, showToast]);

  const handlePrintCertificate = useCallback(() => {
    if (course?.certificate) {
      const printWindow = window.open(course.certificate, '_blank');
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
    }
  }, [course?.certificate]);

  const handleDownloadCertificate = useCallback(() => {
    if (course?.certificate) {
      const link = document.createElement('a');
      link.href = course.certificate;
      link.download = `${course.name}_Certificate.pdf`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [course?.certificate, course?.name]);

  const handleFileDownload = useCallback(async (content: Content, classItem: Class, curriculumId: number) => {
    if (isContentLocked(classItem, curriculumId)) {
      if (!isEnrolled) {
        showToast('Enrollment Required', 'Please enroll in this course to access this content!', 'error');
      } else {
        showToast('Content Locked', 'Please complete the previous class to unlock this content!', 'warning');
      }
      return;
    }

    if (content.content_file_name) {
      try {
        const fileUrl = `https://api.ehaspatal.com/storage/${content.content_file_name}`;
        const link = document.createElement('a');
        link.href = fileUrl;
        link.target = '_blank';
        
        const urlParts = content.content_file_name.split('/');
        const filename = urlParts[urlParts.length - 1] || `${content.content_topic}.pdf`;
        link.download = filename;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        if (!classItem.completed) {
          setTimeout(async () => {
            const success = await markClassAttendance(classItem.id, curriculumId);
            if (success) {
              showToast('Content Completed!', 'File downloaded successfully 🎉', 'success');
            }
          }, 500);
        } else {
          showToast('Download Started', 'File download initiated successfully!', 'info');
        }
      } catch (error) {
        console.error('Error downloading file:', error);
        showToast('Download Failed', 'Failed to download file. Please try again.', 'error');
      }
    } else {
      showToast('File Unavailable', 'File not available for download', 'error');
    }
  }, [isContentLocked, isEnrolled, showToast]);

  const handleTestClick = useCallback((content: Content, classItem: Class, curriculumId: number) => {
    if (isContentLocked(classItem, curriculumId)) {
      if (!isEnrolled) {
        showToast('Enrollment Required', 'Please enroll in this course to access this content!', 'error');
      } else {
        showToast('Content Locked', 'Please complete the previous class to unlock this content!', 'warning');
      }
      return;
    }

    if (content.student_test) {
      showToast('Test Completed', 'You have already completed this test. You can view your results below.', 'info');
      return;
    }

    if (!content.test) {
      showToast('Test Unavailable', 'Test information not available', 'error');
      return;
    }

    const testInfo = content.test;
    
    if (!testInfo.slug) {
      showToast('Configuration Error', 'Test is not properly configured', 'error');
      return;
    }

    if (!slug) {
      showToast('Error', 'Course information is missing. Please refresh the page.', 'error');
      return;
    }

    navigate(`/course/${slug}/${testInfo.slug}`, {
      state: {
        courseSlug: slug,
        classId: classItem.id,
        contentId: content.id,
        curriculumId: curriculumId,
        testTitle: testInfo.test_title,
        testInfo: {
          id: testInfo.id,
          course_id: testInfo.course_id,
          test_title: testInfo.test_title,
          slug: testInfo.slug,
          total_no: testInfo.total_no,
          passing_score: testInfo.passing_score,
          test_time: testInfo.test_time
        }
      }
    });
  }, [isContentLocked, isEnrolled, navigate, slug, showToast]);

  const handlePracticeClick = useCallback((content: Content, classItem: Class, curriculumId: number) => {
    if (isContentLocked(classItem, curriculumId)) {
      if (!isEnrolled) {
        showToast('Enrollment Required', 'Please enroll in this course to access this content!', 'error');
      } else {
        showToast('Content Locked', 'Please complete the previous class to unlock this content!', 'warning');
      }
      return;
    }

    if (!content.test) {
      showToast('Practice Unavailable', 'Practice information not available', 'error');
      return;
    }

    const testInfo = content.test;
    
    if (!testInfo.slug) {
      showToast('Configuration Error', 'Practice is not properly configured', 'error');
      return;
    }

    if (!slug) {
      showToast('Error', 'Course information is missing. Please refresh the page.', 'error');
      return;
    }

    // Navigate to practice test (using same test page but with isPractice flag)
    navigate(`/course/${slug}/${testInfo.slug}`, {
      state: {
        courseSlug: slug,
        classId: classItem.id,
        contentId: content.id,
        curriculumId: curriculumId,
        testTitle: testInfo.test_title,
        isPractice: true, // Flag to indicate this is a practice test
        testInfo: {
          id: testInfo.id,
          course_id: testInfo.course_id,
          test_title: testInfo.test_title,
          slug: testInfo.slug,
          total_no: testInfo.total_no,
          passing_score: testInfo.passing_score,
          test_time: testInfo.test_time
        }
      }
    });
  }, [isContentLocked, isEnrolled, navigate, slug, showToast]);

  const markClassAttendance = async (classId: number, curriculumId: number): Promise<boolean> => {
    if (!course?.id || !course?.enrollment_id) {
      console.error('Missing course ID or enrollment ID');
      showToast('Error', 'Unable to mark attendance. Please refresh the page and try again.', 'error');
      return false;
    }

    try {
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        console.error('No authentication token found');
        showToast('Authentication Required', 'Please log in again to continue.', 'error');
        return false;
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/student-class-attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          course_id: course.id,
          course_class_id: classId,
          course_curriculum_id: curriculumId,
          course_enrollment_id: course.enrollment_id,
          status: 'completed'
        })
      });

      const data = await response.json();
      
      if (response.ok && data.status === 200) {
        showToast('Content Completed!', 'Great job! Keep learning 🎉', 'success');
        await fetchCourseData();
        return true;
      } else {
        console.error('Failed to mark attendance:', data.errors || data.message);
        showToast('Error', 'Failed to mark class as completed. Please try again.', 'error');
        return false;
      }
    } catch (err) {
      console.error('Error marking class attendance:', err);
      showToast('Error', 'An error occurred. Please try again.', 'error');
      return false;
    }
  };

  const handleVideoEnd = useCallback(async () => {
    if (selectedVideo && slug && course) {
      let curriculumId = 0;
      for (const curriculum of course.curriculum) {
        const classItem = curriculum.classes.find(c => c.id === selectedVideo.classId);
        if (classItem) {
          curriculumId = curriculum.id;
          break;
        }
      }

      if (curriculumId > 0) {
        await markClassAttendance(selectedVideo.classId, curriculumId);
        closeVideoModal();
      }
    }
  }, [selectedVideo, slug, course]);

  const closeVideoModal = useCallback(() => {
    setSelectedVideo(null);
  }, []);

  // ============================================================================
  // HELPER FUNCTIONS FOR RENDERING
  // ============================================================================

  const getContentIcon = (content: Content, isCompleted: boolean) => {
    if (isCompleted) {
      return <CheckCircle size={20} style={{ color: '#16a34a' }} />;
    }
    
    switch (content.content_type) {
      case 'video':
        return <PlayCircle size={20} style={{ color: '#3b82f6' }} />;
      case 'file':
        return <FileText size={20} style={{ color: '#8b5cf6' }} />;
      case 'test':
        return <ClipboardList size={20} style={{ color: '#f59e0b' }} />;
      case 'practice':
        return <RefreshCw size={20} style={{ color: '#10b981' }} />;
      default:
        return <Award size={20} style={{ color: '#6b7280' }} />;
    }
  };

  const getEnrollmentStatusBadge = (status: string | null) => {
    if (!status) return null;

    const statusConfig: Record<string, { text: string; color: string; bg: string; icon: any }> = {
      active: { 
        text: 'Enrolled ✓', 
        color: 'white', 
        bg: '#16a34a',
        icon: CheckCircle
      },
      hold: {
        text: 'Enrolled (On Hold)', 
        color: 'white', 
        bg: '#f59e0b',
        icon: Clock
      },
      passed: {
        text: 'Course Completed ✓', 
        color: 'white', 
        bg: '#7c3aed',
        icon: Award
      },
      requested: { 
        text: 'Enrollment Requested', 
        color: '#78350f', 
        bg: '#fef3c7',
        icon: Clock
      },
      pending: { 
        text: 'Pending Approval', 
        color: 'white', 
        bg: '#f59e0b',
        icon: Clock
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;

    return (
      <span style={{ 
        backgroundColor: config.bg, 
        color: config.color, 
        padding: '0.5rem 1rem', 
        borderRadius: '9999px',
        fontSize: '0.875rem',
        fontWeight: '600',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        border: status === 'requested' ? '2px solid #f59e0b' : 'none'
      }}>
        <IconComponent size={16} />
        {config.text}
      </span>
    );
  };

  const renderTestResult = (content: Content) => {
    if (!content.student_test || !content.test) return null;

    const result = content.student_test;
    const isPassed = result.test_result === 'passed';
    const totalQuestions = parseInt(content.test.total_no);
    const passingScoreNum = parseInt(content.test.passing_score);

    return (
      <div style={{
        marginTop: '0.75rem',
        padding: '1rem',
        backgroundColor: isPassed ? '#f0fdf4' : '#fef2f2',
        border: `2px solid ${isPassed ? '#16a34a' : '#dc2626'}`,
        borderRadius: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {isPassed ? (
              <CheckCircle size={20} style={{ color: '#16a34a' }} />
            ) : (
              <AlertCircle size={20} style={{ color: '#dc2626' }} />
            )}
            <span style={{ 
              fontWeight: '700', 
              fontSize: '1rem',
              color: isPassed ? '#166534' : '#991b1b'
            }}>
              {isPassed ? 'Test Passed!' : 'Test Failed'}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
          <div>
            <div style={{ color: '#6b7280', marginBottom: '0.25rem' }}>Your Score</div>
            <div style={{ 
              fontWeight: '700', 
              fontSize: '1.25rem',
              color: isPassed ? '#16a34a' : '#dc2626'
            }}>
              {result.test_score}%
            </div>
          </div>

          <div>
            <div style={{ color: '#6b7280', marginBottom: '0.25rem' }}>Passing Score</div>
            <div style={{ fontWeight: '700', fontSize: '1.25rem', color: '#6b7280' }}>
              {passingScoreNum}%
            </div>
          </div>

          <div>
            <div style={{ color: '#6b7280', marginBottom: '0.25rem' }}>Correct Answers</div>
            <div style={{ fontWeight: '600', color: '#16a34a' }}>
              {result.correct_answer} / {totalQuestions}
            </div>
          </div>

          <div>
            <div style={{ color: '#6b7280', marginBottom: '0.25rem' }}>Wrong Answers</div>
            <div style={{ fontWeight: '600', color: '#dc2626' }}>
              {result.wrong_answer} / {totalQuestions}
            </div>
          </div>
        </div>

        <div style={{ 
          marginTop: '0.75rem', 
          paddingTop: '0.75rem', 
          borderTop: '1px solid rgba(0,0,0,0.1)',
          fontSize: '0.75rem',
          color: '#6b7280'
        }}>
          Completed on: {new Date(result.created_at).toLocaleString()}
        </div>
      </div>
    );
  };

  const renderPracticeAttempts = (content: Content) => {
    const attempts = practiceAttempts[content.id] || [];
    const isLoading = loadingPracticeAttempts[content.id];
    const isExpanded = expandedPracticeAttempts.includes(content.id);

    if (!content.test) return null;

    const totalQuestions = parseInt(content.test.total_no);
    const passingScoreNum = parseInt(content.test.passing_score);

    // Calculate best score
    const bestAttempt = attempts.length > 0 
      ? attempts.reduce((best, current) => 
          parseFloat(current.test_score) > parseFloat(best.test_score) ? current : best
        )
      : null;

    return (
      <div style={{
        marginTop: '0.75rem',
        padding: '1rem',
        backgroundColor: '#f0fdf4',
        border: '2px solid #10b981',
        borderRadius: '0.5rem'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: '0.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <RefreshCw size={20} style={{ color: '#10b981' }} />
            <span style={{ fontWeight: '700', fontSize: '1rem', color: '#047857' }}>
              Practice Attempts
            </span>
          </div>
          <span style={{
            backgroundColor: '#10b981',
            color: 'white',
            padding: '0.25rem 0.75rem',
            borderRadius: '0.25rem',
            fontSize: '0.75rem',
            fontWeight: '600'
          }}>
            {attempts.length} Attempt{attempts.length !== 1 ? 's' : ''}
          </span>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '1rem', color: '#6b7280' }}>
            Loading attempts...
          </div>
        ) : attempts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1rem', color: '#6b7280' }}>
            Click "View Attempt History" to check all previous attempts
          </div>
        ) : (
          <>
            {/* Best Score Summary */}
            {bestAttempt && (
              <div style={{
                backgroundColor: 'white',
                padding: '0.75rem',
                borderRadius: '0.375rem',
                marginBottom: '0.75rem',
                border: '1px solid #10b981'
              }}>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                  Best Score
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}>
                  <div style={{ 
                    fontWeight: '700', 
                    fontSize: '1.5rem',
                    color: '#10b981'
                  }}>
                    {bestAttempt.test_score}%
                  </div>
                  <div style={{ 
                    fontSize: '0.875rem',
                    color: '#047857',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <CheckCircle size={16} />
                    {bestAttempt.correct_answer} / {totalQuestions} correct
                  </div>
                </div>
              </div>
            )}

            {/* Toggle Button */}
            <button
              onClick={() => togglePracticeAttempts(content.id)}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: 'white',
                border: '1px solid #10b981',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#047857',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#f0fdf4';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              <span>{isExpanded ? 'Hide' : 'Show'} All Attempts ({attempts.length})</span>
              <span style={{
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
                display: 'inline-block'
              }}>
                ▼
              </span>
            </button>

            {/* Collapsible Attempts List */}
            {isExpanded && (
              <div style={{ 
                maxHeight: '300px', 
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                marginTop: '0.75rem',
                animation: 'slideDown 0.3s ease-out'
              }}>
                {attempts.map((attempt, index) => {
                  const isPassed = attempt.test_result === 'passed';
                  const score = parseFloat(attempt.test_score);
                  
                  return (
                    <div 
                      key={attempt.id}
                      style={{
                        backgroundColor: 'white',
                        padding: '0.75rem',
                        borderRadius: '0.375rem',
                        border: `1px solid ${isPassed ? '#10b981' : '#f59e0b'}`
                      }}
                    >
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ 
                            fontWeight: '600',
                            color: '#6b7280',
                            fontSize: '0.875rem'
                          }}>
                            Attempt #{index + 1}
                          </span>
                          {score === parseFloat(bestAttempt?.test_score || '0') && (
                            <span style={{
                              backgroundColor: '#fbbf24',
                              color: 'white',
                              padding: '0.125rem 0.5rem',
                              borderRadius: '0.25rem',
                              fontSize: '0.625rem',
                              fontWeight: '600'
                            }}>
                              BEST
                            </span>
                          )}
                        </div>
                        <span style={{
                          fontWeight: '700',
                          fontSize: '1.125rem',
                          color: isPassed ? '#10b981' : '#f59e0b'
                        }}>
                          {attempt.test_score}%
                        </span>
                      </div>

                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr',
                        gap: '0.5rem',
                        fontSize: '0.75rem'
                      }}>
                        <div>
                          <span style={{ color: '#6b7280' }}>Correct: </span>
                          <span style={{ fontWeight: '600', color: '#10b981' }}>
                            {attempt.correct_answer}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: '#6b7280' }}>Wrong: </span>
                          <span style={{ fontWeight: '600', color: '#dc2626' }}>
                            {attempt.wrong_answer}
                          </span>
                        </div>
                      </div>

                      <div style={{
                        marginTop: '0.5rem',
                        paddingTop: '0.5rem',
                        borderTop: '1px solid #e5e7eb',
                        fontSize: '0.625rem',
                        color: '#6b7280'
                      }}>
                        {new Date(attempt.created_at).toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  // ============================================================================
  // RENDER CONDITIONS
  // ============================================================================

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '1.25rem', color: '#6b7280' }}>Loading course...</div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '400px', gap: '1rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700' }}>{error || 'Course Not Found'}</h1>
        <button onClick={() => navigate('/')} style={{ padding: '0.5rem 1rem', backgroundColor: '#3b82f6', color: 'white', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
          Go Back Home
        </button>
      </div>
    );
  }

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Toast Notifications Container */}
      {toasts.length > 0 && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 10001,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          maxWidth: '400px',
          width: '100%'
        }}>
          {toasts.map(toast => {
            const colors = getToastColor(toast.type);
            return (
              <div
                key={toast.id}
                style={{
                  backgroundColor: colors.bg,
                  color: 'white',
                  padding: '1rem 1.25rem',
                  borderRadius: '0.5rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  animation: 'slideIn 0.3s ease-out'
                }}
              >
                <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{colors.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.25rem' }}>
                    {toast.title}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>
                    {toast.message}
                  </div>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    fontSize: '1.25rem',
                    lineHeight: 1,
                    opacity: 0.8
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseOut={(e) => e.currentTarget.style.opacity = '0.8'}
                  aria-label="Close notification"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Enrollment Modal */}
      {showEnrollModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '1rem'
        }} onClick={() => setShowEnrollModal(false)}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: '2rem',
              borderBottom: '1px solid #e5e7eb',
              position: 'sticky',
              top: 0,
              backgroundColor: 'white',
              zIndex: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ fontSize: '1.875rem', fontWeight: '700', margin: 0 }}>
                Enroll in {course?.name}
              </h2>
              <button
                onClick={() => setShowEnrollModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  color: '#6b7280'
                }}
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Registration Notice for Non-Logged-In Users */}
                {!isLoggedIn && (
                  <div style={{
                    backgroundColor: '#eff6ff',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    border: '2px solid #3b82f6',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem'
                  }}>
                    <User size={24} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '0.125rem' }} />
                    <div>
                      <div style={{ fontWeight: '700', color: '#1e40af', marginBottom: '0.5rem', fontSize: '1rem' }}>
                        Account Creation
                      </div>
                      <p style={{ fontSize: '0.875rem', color: '#1e40af', margin: 0, lineHeight: '1.5' }}>
                        You will be registered as a valid user during enrollment so that you can participate in learning activities. Please create a password for your account.
                      </p>
                    </div>
                  </div>
                )}

                {isLoggedIn && (
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    border: '2px solid #16a34a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}>
                    <CheckCircle size={24} style={{ color: '#16a34a' }} />
                    <div>
                      <div style={{ fontWeight: '700', color: '#166534', fontSize: '1rem' }}>
                        Logged in as registered user
                      </div>
                      <p style={{ fontSize: '0.875rem', color: '#166534', margin: 0 }}>
                        Complete the form below to enroll in this course
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Full Name <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollFormData.full_name}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, full_name: e.target.value}))}
                    placeholder="Enter your full name"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Email <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={enrollFormData.email}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, email: e.target.value}))}
                    placeholder="your.email@example.com"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Phone Number <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={enrollFormData.phone}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, phone: e.target.value}))}
                    placeholder="+880 1XXX-XXXXXX"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Password Field - Only for non-logged-in users */}
                {!isLoggedIn && (
                  <div>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Create Password <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="password"
                      required
                      value={enrollFormData.password}
                      onChange={(e) => setEnrollFormData(prev => ({...prev, password: e.target.value}))}
                      placeholder="Enter a password (min. 6 characters)"
                      minLength={6}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                    />
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', marginBottom: 0 }}>
                      Password must be at least 6 characters long
                    </p>
                  </div>
                )}

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Batch Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={enrollFormData.batch_no}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, batch_no: e.target.value}))}
                    placeholder="e.g., Batch 5"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Preferred Slot <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    required
                    value={enrollFormData.slot}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, slot: e.target.value}))}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  >
                    <option value="">Select a slot</option>
                    <option value="self-paced">Self Paced</option>
                    <option value="morning">Morning (8:00 AM - 12:00 PM)</option>
                    <option value="afternoon">Afternoon (2:00 PM - 6:00 PM)</option>
                    <option value="evening">Evening (6:00 PM - 10:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Payment Method (Optional)
                  </label>
                  <select
                    value={enrollFormData.payment}
                    onChange={(e) => setEnrollFormData(prev => ({...prev, payment: e.target.value}))}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  >
                    <option value="">Select payment method</option>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="card">Credit/Debit Card</option>
                  </select>
                </div>

                <div style={{
                  backgroundColor: '#fef3c7',
                  padding: '1rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #f59e0b',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontWeight: '600', color: '#92400e' }}>Course Fee:</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#92400e' }}>
                    {course?.course_fee}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={enrolling}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    backgroundColor: enrolling ? '#9ca3af' : '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    cursor: enrolling ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (!enrolling) e.currentTarget.style.backgroundColor = '#2563eb';
                  }}
                  onMouseOut={(e) => {
                    if (!enrolling) e.currentTarget.style.backgroundColor = '#3b82f6';
                  }}
                >
                  {enrolling ? (
                    <>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        border: '3px solid rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }} />
                      {isLoggedIn ? 'Submitting...' : 'Creating Account & Enrolling...'}
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      {isLoggedIn ? 'Submit Enrollment Request' : 'Create Account & Enroll'}
                    </>
                  )}
                </button>

                <p style={{
                  textAlign: 'center',
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  margin: 0
                }}>
                  By enrolling, you agree to our terms and conditions
                </p>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {selectedVideo && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '4rem 1rem 1rem 1rem'
        }} onClick={closeVideoModal}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '1200px',
            backgroundColor: '#000',
            borderRadius: '0.5rem',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            <button style={{
              position: 'absolute',
              top: '-3.5rem',
              right: '0',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '2px solid white',
              borderRadius: '50%',
              color: 'white',
              cursor: 'pointer',
              padding: '0.5rem',
              width: '3rem',
              height: '3rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }} onClick={closeVideoModal}>
              <X size={32} />
            </button>
            <div style={{ padding: '1rem', backgroundColor: '#1a1a1a' }}>
              <h3 style={{ color: 'white', margin: 0, fontSize: '1.25rem' }}>{selectedVideo.title}</h3>
            </div>
            <video 
              controls 
              autoPlay 
              style={{ width: '100%', height: 'auto', maxHeight: '80vh', backgroundColor: '#000' }}
              onEnded={handleVideoEnd}
            >
              <source src={'https://api.ehaspatal.com/storage/'+selectedVideo.url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}

      {/* Course Header */}
      <div style={{ backgroundColor: '#1e293b', color: 'white', padding: '3rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0 }}>{course.name}</h1>
            {getEnrollmentStatusBadge(course.enrollment)}
          </div>
          <p style={{ fontSize: '1.125rem', marginBottom: '2rem', opacity: 0.9 }}>{course.course_description}</p>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} />
              <span>{course.instructor?.name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} />
              <span>{course.duration}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={20} />
              <span>{course.lecture_no} Lectures</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <DollarSign size={20} />
              <span>{course.course_fee}</span>
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            {isEnrolled && !hasPassed && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '1rem 2rem',
                borderRadius: '0.5rem',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <CheckCircle size={24} style={{ color: '#4ade80' }} />
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>You're enrolled in this course</div>
                  <div style={{ fontSize: '1rem', fontWeight: '600' }}>Continue Learning →</div>
                </div>
              </div>
            )}

            {!isEnrolled && hasEnrollmentRequest && (
              <div style={{
                backgroundColor: '#fef3c7',
                color: '#78350f',
                padding: '1.25rem 1.5rem',
                borderRadius: '0.5rem',
                border: '2px solid #fbbf24',
                display: 'inline-flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                maxWidth: '600px'
              }}>
                <Clock size={24} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '0.125rem' }} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '700', marginBottom: '0.25rem', fontSize: '1rem' }}>
                    {course.enrollment === 'requested' ? 'Enrollment Request Submitted' : 'Pending Approval'}
                  </div>
                  <div style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
                    Your enrollment request is being reviewed. You'll be notified once it's approved and you can start learning.
                  </div>
                </div>
              </div>
            )}

            {!isEnrolled && !hasEnrollmentRequest && (
              <button onClick={handleEnroll} style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                padding: '1rem 2.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                fontSize: '1.125rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 8px rgba(0, 0, 0, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.2)';
              }}>
                Enroll Now - {course.course_fee}
                <Award size={20} />
              </button>
            )}

            {/* Facebook Share Button */}
            <button 
              onClick={handleFacebookShare}
              style={{
                backgroundColor: '#1877f2',
                color: 'white',
                padding: '1rem 2rem',
                borderRadius: '0.5rem',
                border: 'none',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#166fe5';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 8px rgba(0, 0, 0, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#1877f2';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.2)';
              }}
            >
              <Share2 size={20} />
              Share on Facebook
            </button>

            {hasPassed && course.certificate && (
              <div style={{ 
                maxWidth: '1200px', 
                margin: '3rem auto 2rem', 
                padding: '0 1rem',
                width: '100%'
              }}>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '1rem',
                  padding: '3rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  border: '3px solid #7c3aed',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: 0.03,
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%237c3aed' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    pointerEvents: 'none'
                  }} />

                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        backgroundColor: '#f0fdf4',
                        border: '6px solid #16a34a',
                        marginBottom: '1.5rem'
                      }}>
                        <Award size={60} style={{ color: '#16a34a' }} />
                      </div>
                      
                      <h2 style={{
                        fontSize: '2.5rem',
                        fontWeight: '800',
                        color: '#111827',
                        marginBottom: '0.5rem',
                        lineHeight: '1.2'
                      }}>
                        Congratulations! 🎉
                      </h2>
                      
                      <p style={{
                        fontSize: '1.25rem',
                        color: '#6b7280',
                        marginBottom: '0',
                        fontWeight: '500'
                      }}>
                        You have successfully completed this course
                      </p>
                    </div>

                    <div style={{
                      backgroundColor: '#f0fdf4',
                      padding: '2rem',
                      borderRadius: '0.75rem',
                      border: '2px solid #16a34a',
                      marginBottom: '1.5rem'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1rem',
                        marginBottom: '1.5rem',
                        flexWrap: 'wrap'
                      }}>
                        <Award size={32} style={{ color: '#166534' }} />
                        <h3 style={{
                          fontSize: '1.5rem',
                          fontWeight: '700',
                          color: '#166534',
                          margin: 0
                        }}>
                          Your Certificate is Ready!
                        </h3>
                      </div>
                      
                      <p style={{
                        textAlign: 'center',
                        color: '#166534',
                        fontSize: '1rem',
                        marginBottom: '1.5rem',
                        lineHeight: '1.6'
                      }}>
                        Download or print your official course completion certificate. 
                        Share it on LinkedIn or add it to your professional portfolio!
                      </p>

                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                      }}>
                        <button
                          onClick={handleDownloadCertificate}
                          style={{
                            padding: '1rem 2rem',
                            backgroundColor: '#7c3aed',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.5rem',
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            transition: 'all 0.2s',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#6d28d9';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 8px rgba(0, 0, 0, 0.15)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#7c3aed';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                          }}
                        >
                          <Download size={20} />
                          Download Certificate
                        </button>

                        <button
                          onClick={handlePrintCertificate}
                          style={{
                            padding: '1rem 2rem',
                            backgroundColor: 'white',
                            color: '#7c3aed',
                            border: '2px solid #7c3aed',
                            borderRadius: '0.5rem',
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            transition: 'all 0.2s',
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#f5f3ff';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
                          }}
                        >
                          <FileText size={20} />
                          Print Certificate
                        </button>
                      </div>
                    </div>

                    <div style={{
                      textAlign: 'center',
                      paddingTop: '2rem',
                      borderTop: '1px solid #e5e7eb'
                    }}>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        marginBottom: '1rem'
                      }}>
                        Share your achievement with your network
                      </p>
                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                      }}>
                        <a
                          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '0.75rem 1.5rem',
                            backgroundColor: '#0077b5',
                            color: 'white',
                            borderRadius: '0.5rem',
                            textDecoration: 'none',
                            fontSize: '0.9375rem',
                            fontWeight: '600',
                            transition: 'all 0.2s',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#006399';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#0077b5';
                          }}
                        >
                          Share on LinkedIn
                        </a>
                        
                        <button
                          onClick={handleFacebookShare}
                          style={{
                            padding: '0.75rem 1.5rem',
                            backgroundColor: '#1877f2',
                            color: 'white',
                            borderRadius: '0.5rem',
                            border: 'none',
                            fontSize: '0.9375rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#166fe5';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#1877f2';
                          }}
                        >
                          Share on Facebook
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>
        <div className="curriculum-container">
          <div>
            <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '1.5rem', color: '#271111' }}>Course Curriculum</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {course.curriculum.map((curriculum) => (
                  <div key={curriculum.id} style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem', overflow: 'hidden' }}>
                    <button 
                      className="curriculum-btn"
                      onClick={() => toggleSection(curriculum.id)}
                    >
                      <span style={{ color: '#111827' }}>{curriculum.chapter}: {curriculum.name}</span>
                      <div className="course-progress">
                        <span style={{ 
                          fontSize: '0.875rem', 
                          color: curriculum.completion_percentage === 100 ? '#16a34a' : '#6b7280',
                          fontWeight: '600'
                        }}>
                          {curriculum.completion_percentage}% Complete
                        </span>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{curriculum.classes.length} classes</span>
                      </div>
                    </button>

                    {expandedSections.includes(curriculum.id) && (
                      <div style={{ padding: '1rem', backgroundColor: 'white' }}>
                        {curriculum.classes.map((classItem) => {
                          const isLocked = isContentLocked(classItem, curriculum.id);
                          const hasContents = classItem.contents && classItem.contents.length > 0;
                          
                          return (
                            <div key={classItem.id} style={{ marginBottom: '1rem' }}>
                              <button
                                onClick={() => hasContents && toggleClass(classItem.id)}
                                disabled={!hasContents}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '1rem',
                                  padding: '1rem',
                                  backgroundColor: isLocked ? '#f3f4f6' : 'white',
                                  border: '1px solid #e5e7eb',
                                  borderRadius: '0.375rem',
                                  cursor: hasContents ? 'pointer' : 'not-allowed',
                                  opacity: hasContents ? 1 : 0.6,
                                  color: '#111827'
                                }}
                              >
                                <div>
                                  {isLocked ? (
                                    <Lock size={20} style={{ color: '#6b7280' }} />
                                  ) : classItem.completed ? (
                                    <CheckCircle size={20} style={{ color: '#16a34a' }} />
                                  ) : (
                                    <Award size={20} style={{ color: '#3b82f6' }} />
                                  )}
                                </div>

                                <div style={{ flex: 1, textAlign: 'left' }}>
                                  <div style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#111827' }}>
                                    {classItem.title}
                                    {classItem.free === 'yes' && (
                                      <span style={{
                                        backgroundColor: '#3b82f6',
                                        color: 'white',
                                        padding: '0.125rem 0.5rem',
                                        borderRadius: '0.25rem',
                                        fontSize: '0.75rem',
                                        fontWeight: '600'
                                      }}>
                                        FREE
                                      </span>
                                    )}
                                  </div>
                                  {classItem.completed && (
                                    <div style={{ fontSize: '0.875rem', color: '#16a34a', marginTop: '0.25rem' }}>
                                      ✓ Completed
                                    </div>
                                  )}
                                  {!hasContents && (
                                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                                      No content available yet
                                    </div>
                                  )}
                                </div>

                                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                  {hasContents ? `${classItem.contents.length} item${classItem.contents.length > 1 ? 's' : ''}` : ''}
                                </div>
                              </button>
                              
                              {hasContents && expandedClasses.includes(classItem.id) && (
                                <div style={{ marginTop: '0.5rem', marginLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                  {classItem.contents.map((content) => {
                                    const contentCompleted = classItem.completed;
                                    
                                    return (
                                      <div key={content.id}>
                                        {/* VIDEO CONTENT */}
                                        {content.content_type === 'video' && (
                                          <button
                                            onClick={() => handleVideoClick(content, classItem, curriculum.id)}
                                            disabled={isLocked || !content.content_file_name}
                                            style={{
                                              width: '100%',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '0.75rem',
                                              padding: '0.75rem',
                                              backgroundColor: '#dbeafe',
                                              border: '1px solid #3b82f6',
                                              borderRadius: '0.375rem',
                                              cursor: (isLocked || !content.content_file_name) ? 'not-allowed' : 'pointer',
                                              opacity: (isLocked || !content.content_file_name) ? 0.6 : 1,
                                              color: '#111827'
                                            }}
                                          >
                                            {getContentIcon(content, contentCompleted)}
                                            <div style={{ flex: 1, textAlign: 'left' }}>
                                              <span style={{ fontWeight: '600', color: '#111827' }}>{content.content_topic}</span>
                                              {!content.content_file_name && (
                                                <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>
                                                  Video not available
                                                </div>
                                              )}
                                            </div>
                                            {!isLocked && content.content_file_name && (
                                              <PlayCircle size={20} style={{ color: '#3b82f6' }} />
                                            )}
                                            {isLocked && <Lock size={16} style={{ color: '#6b7280' }} />}
                                          </button>
                                        )}

                                        {/* FILE CONTENT */}
                                        {content.content_type === 'file' && (
                                          <button
                                            onClick={() => handleFileDownload(content, classItem, curriculum.id)}
                                            disabled={isLocked || !content.content_file_name}
                                            style={{
                                              width: '100%',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '0.75rem',
                                              padding: '0.75rem',
                                              backgroundColor: '#f3e8ff',
                                              border: '1px solid #8b5cf6',
                                              borderRadius: '0.375rem',
                                              cursor: (isLocked || !content.content_file_name) ? 'not-allowed' : 'pointer',
                                              opacity: (isLocked || !content.content_file_name) ? 0.6 : 1,
                                              color: '#111827'
                                            }}
                                          >
                                            {getContentIcon(content, contentCompleted)}
                                            <div style={{ flex: 1, textAlign: 'left' }}>
                                              <span style={{ fontWeight: '600', color: '#111827' }}>{content.content_topic}</span>
                                              {!content.content_file_name && (
                                                <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>
                                                  File not available
                                                </div>
                                              )}
                                            </div>
                                            {!isLocked && content.content_file_name && (
                                              <Download size={20} style={{ color: '#8b5cf6' }} />
                                            )}
                                            {isLocked && <Lock size={16} style={{ color: '#6b7280' }} />}
                                          </button>
                                        )}

                                        {/* TEST CONTENT */}
                                        {content.content_type === 'test' && (
                                          <div>
                                            <button
                                              onClick={() => handleTestClick(content, classItem, curriculum.id)}
                                              disabled={isLocked || !content.test || content.student_test !== null}
                                              style={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                padding: '0.75rem',
                                                backgroundColor: content.student_test ? '#f0fdf4' : '#fef3c7',
                                                border: `1px solid ${content.student_test ? '#16a34a' : '#fbbf24'}`,
                                                borderRadius: '0.375rem',
                                                cursor: (isLocked || !content.test || content.student_test) ? 'not-allowed' : 'pointer',
                                                opacity: isLocked ? 0.6 : 1,
                                                color: '#111827'
                                              }}
                                            >
                                              {getContentIcon(content, contentCompleted)}
                                              <div style={{ flex: 1, textAlign: 'left' }}>
                                                <span style={{ fontWeight: '600', color: '#111827' }}>{content.content_topic}</span>
                                                {content.test && !content.student_test && (
                                                  <div style={{ fontSize: '0.75rem', color: '#92400e', marginTop: '0.25rem' }}>
                                                    Duration: {content.test.test_time} min • 
                                                    Questions: {content.test.total_no} • 
                                                    Pass: {content.test.passing_score}%
                                                  </div>
                                                )}
                                                {content.student_test && (
                                                  <div style={{ fontSize: '0.75rem', color: '#166534', marginTop: '0.25rem' }}>
                                                    ✓ Test Completed - View results below
                                                  </div>
                                                )}
                                                {(!content.test) && (
                                                  <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>
                                                    Test not configured
                                                  </div>
                                                )}
                                              </div>
                                              {!isLocked && content.test && !content.student_test && (
                                                <span style={{
                                                  backgroundColor: '#f59e0b',
                                                  color: 'white',
                                                  padding: '0.25rem 0.75rem',
                                                  borderRadius: '0.25rem',
                                                  fontSize: '0.75rem',
                                                  fontWeight: '600'
                                                }}>
                                                  Take Test
                                                </span>
                                              )}
                                              {isLocked && <Lock size={16} style={{ color: '#6b7280' }} />}
                                            </button>
                                            
                                            {/* Render test results if available */}
                                            {content.student_test && renderTestResult(content)}
                                          </div>
                                        )}

                                        {/* PRACTICE CONTENT */}
                                        {content.content_type === 'practice' && (
                                          <div>
                                            <button
                                              onClick={() => {
                                                // First, navigate to the practice
                                                handlePracticeClick(content, classItem, curriculum.id);
                                              }}
                                              disabled={isLocked || !content.test}
                                              style={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                padding: '0.75rem',
                                                backgroundColor: '#d1fae5',
                                                border: '1px solid #10b981',
                                                borderRadius: '0.375rem',
                                                cursor: (isLocked || !content.test) ? 'not-allowed' : 'pointer',
                                                opacity: isLocked ? 0.6 : 1,
                                                color: '#111827'
                                              }}>
                                              {getContentIcon(content, contentCompleted)}
                                              <div style={{ flex: 1, textAlign: 'left' }}>
                                                <span style={{ fontWeight: '600', color: '#111827' }}>{content.content_topic}</span>
                                                {content.test && (
                                                  <div style={{ fontSize: '0.75rem', color: '#047857', marginTop: '0.25rem' }}>
                                                    Duration: {content.test.test_time} min • 
                                                    Questions: {content.test.total_no} • 
                                                    Retakable Practice
                                                  </div>
                                                )}
                                                {!content.test && (
                                                  <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>
                                                    Practice not configured
                                                  </div>
                                                )}
                                              </div>
                                              {!isLocked && content.test && (
                                                <span style={{
                                                  backgroundColor: '#10b981',
                                                  color: 'white',
                                                  padding: '0.25rem 0.75rem',
                                                  borderRadius: '0.25rem',
                                                  fontSize: '0.75rem',
                                                  fontWeight: '600',
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  gap: '0.25rem'
                                                }}>
                                                  <RefreshCw size={14} />
                                                  Practice
                                                </span>
                                              )}
                                              {isLocked && <Lock size={16} style={{ color: '#6b7280' }} />}
                                            </button>
                                            
                                            {/* Load attempts button - separate from navigation */}
                                            {!isLocked && content.test && (
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  if (!practiceAttempts[content.id] && !loadingPracticeAttempts[content.id]) {
                                                    fetchPracticeAttempts(content.id, content.test.id);
                                                  }
                                                }}
                                                style={{
                                                  width: '100%',
                                                  marginTop: '0.5rem',
                                                  padding: '0.5rem',
                                                  backgroundColor: 'white',
                                                  border: '1px solid #10b981',
                                                  borderRadius: '0.375rem',
                                                  cursor: 'pointer',
                                                  fontSize: '0.875rem',
                                                  fontWeight: '600',
                                                  color: '#047857',
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  gap: '0.5rem'
                                                }}
                                              >
                                                {loadingPracticeAttempts[content.id] ? (
                                                  <>
                                                    <div style={{
                                                      width: '16px',
                                                      height: '16px',
                                                      border: '2px solid rgba(16, 185, 129, 0.3)',
                                                      borderTopColor: '#10b981',
                                                      borderRadius: '50%',
                                                      animation: 'spin 1s linear infinite'
                                                    }} />
                                                    Loading attempts...
                                                  </>
                                                ) : practiceAttempts[content.id] ? (
                                                  <>
                                                    <RefreshCw size={16} />
                                                    Refresh Attempts
                                                  </>
                                                ) : (
                                                  <>
                                                    <RefreshCw size={16} />
                                                    View Attempts History
                                                  </>
                                                )}
                                              </button>
                                            )}
                                            
                                            {/* Render practice attempts if available */}
                                            {renderPracticeAttempts(content)}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div style={{ color: '#111827', backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Your Instructor</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.5rem',
                  fontWeight: '700'
                }}>
                  {course.instructor?.photo ? (
                    <img src={course.instructor?.photo} alt={course.instructor?.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  ) : (
                    course.instructor?.name.charAt(0)
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>{course.instructor?.name}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>{course.instructor?.designation}</div>
                </div>
              </div>
              {course.instructor?.about && (
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.5' }}>{course.instructor?.about}</p>
              )}
            </div>

            <div style={{ color: '#111827', backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Course Information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Award size={20} style={{ color: '#3b82f6' }} />
                  <span>Level: {course.level}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Clock size={20} style={{ color: '#3b82f6' }} />
                  <span>Mode: {course.mode}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <CheckCircle size={20} style={{ color: '#3b82f6' }} />
                  <span>Language: {course.language}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FileText size={20} style={{ color: '#3b82f6' }} />
                  <span>Code: {course.course_code}</span>
                </div>
                {course.job_placement === 'yes' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Award size={20} style={{ color: '#3b82f6' }} />
                    <span>Job Placement Support</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Award size={20} style={{ color: '#3b82f6' }} />
                  <span>Certificate upon completion</span>
                </div>
              </div>
            </div>

            {course.course_overview && (
              <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Course Overview</h3>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.5' }}>{course.course_overview}</p>
              </div>
            )}

            {course.course_outcome && (
              <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Learning Outcomes</h3>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.5' }}>{course.course_outcome}</p>
              </div>
            )}

            {course.prospective_students && (
              <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Who Should Enroll</h3>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.5' }}>{course.prospective_students}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: '1fr 350px'"] {
            grid-template-columns: 1fr !important;
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            max-height: 0;
          }
          to {
            opacity: 1;
            max-height: 300px;
          }
        }
      `}</style>
    </div>
  );
};

export default CoursePage;