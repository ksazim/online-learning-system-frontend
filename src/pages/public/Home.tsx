// Home.tsx - Fixed Version
import { useState, useEffect } from 'react';
import '../../styles/Home.css';
// import Banner from './components/Banner';
import Carousel from './components/CarouselOne';
import { Link } from 'react-router-dom';
import { getAuthToken } from '../../utils/auth';

interface Instructor {
  id: number;
  name: string;
  designation?: string;
  photo?: string;
  about?: string;
  created_at?: string;
  updated_at?: string;
}

interface Course {
  name: string;
  course_code: string;
  course_description: string;
  course_overview: string;
  course_outcome: string;
  prospective_students: string;
  duration: string;
  lecture_no: number;
  level: string;
  mode: string;
  language: string;
  job_placement: boolean;
  course_fee: string;
  instructor: Instructor; // Now correctly typed as an object
  enrolled: boolean;
}

interface TeamMember {
  id: number;
  name: string;
  role: string;
  image: string;
}

interface Facility {
  id: number;
  title: string;
  description: string;
}

interface ContactFormData {
  name: string;
  contact_number: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  contact_number?: string;
  subject?: string;
  message?: string;
}

const Home = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Contact Form Starts 
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    contact_number: '',
    subject: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validateContact = (contact: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Bangladesh phone (01XXXXXXXXX) OR international (+8801XXXXXXXXX)
    const phoneRegex = /^(?:\+8801|01)[3-9]\d{8}$/;

    return emailRegex.test(contact) || phoneRegex.test(contact);
  };


  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.contact_number.trim()) {
      errors.contact_number = 'Your contact is required';
    } else if (!validateContact(formData.contact_number)) {
      errors.contact_number = 'Please enter a valid Contact Number';
    }

    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 5) {
      errors.subject = 'Subject must be at least 5 characters';
    }

    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name as keyof FormErrors]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setSubmitSuccess(false);
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

      if (data.status === 200 || data.success) {
        setSubmitSuccess(true);
        setFormData({
          name: '',
          contact_number: '',
          subject: '',
          message: ''
        });
        
        setTimeout(() => {
          setSubmitSuccess(false);
        }, 5000);
      } else {
        throw new Error(data.message || 'Failed to send message');
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error submitting form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Contact Form Ends

  // const bannerData = {
  //   title: "Master Japanese Language & Caregiving Skills",
  //   subtitle: "Learn from certified instructors and prepare for a rewarding career in Japan's healthcare sector. Start your professional journey today.",
  //   buttons: [
  //     { text: "Browse Courses", link: "#courses", primary: true },
  //     { text: "About Our Programs", link: "/about", primary: false }
  //   ]
  // };

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const token = getAuthToken();
        
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/course-list`, {
          method: 'GET',
          headers,
        });

        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }

        const data = await response.json();
        
        if (data.status === 200 && data.list) {
          setCourses(data.list);
        } else {
          throw new Error('Invalid response format');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Get course slug from course code
  const getCourseSlug = (courseCode: string): string => {
    return courseCode.toLowerCase().replace(/\s+/g, '-');
  };

  // Format student count
  const formatStudentCount = (prospectiveStudents: string): string => {
    return prospectiveStudents || 'N/A';
  };

  // Get initials from name
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const teamMembers: TeamMember[] = [
    {
      id: 1,
      name: "MD Omar Faruqe",
      role: "Lead Instructor",
      image: "https://via.placeholder.com/150"
    },
    {
      id: 2,
      name: "MD Omar Faruqe",
      role: "Lead Instructor",
      image: "https://via.placeholder.com/150"
    },
    {
      id: 3,
      name: "MD Omar Faruqe",
      role: "Lead Instructor",
      image: "https://via.placeholder.com/150"
    },
  ];

  const facilities: Facility[] = [
    {
      id: 1,
      title: "24/7 Online Access",
      description: "Learn at your own pace, anytime, anywhere"
    },
    {
      id: 2,
      title: "Live Interactive Sessions",
      description: "Real-time classes with expert instructors"
    },
    {
      id: 3,
      title: "Career Support",
      description: "Job placement assistance and resume building"
    },
    {
      id: 4,
      title: "Certification",
      description: "Industry-recognized certificates upon completion"
    },
    {
      id: 5,
      title: "Community Forum",
      description: "Connect with peers and mentors"
    },
    {
      id: 6,
      title: "Resource Library",
      description: "Extensive collection of learning materials"
    }
  ];

  return (
    <div className="home">
      {/* Banner Section */}
      {/* <Banner 
        title={bannerData.title}
        subtitle={bannerData.subtitle}
        buttons={bannerData.buttons}
      /> */}

      <Carousel />
      {/* Courses Section */}
      <section id="courses" className="courses-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Popular Courses</h2>
            <p>Discover our most sought-after programs designed to boost your career</p>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading courses...</p>
            </div>
          ) : error ? (
            <div className="error-container">
              <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>{error}</p>
              <button onClick={() => window.location.reload()} className="retry-btn">
                Try Again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="empty-container">
              <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No courses available at the moment</p>
            </div>
          ) : (
            <div className="courses-grid">
              {courses.map((course: Course, index: number) => (
                <div key={course.course_code || index} className="course-card">
                  {/* Job Placement Badge */}
                  {course.job_placement && (
                    <div className="job-placement-badge">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Job Placement
                    </div>
                  )}

                  {/* Fee Badge */}
                  {course.course_fee && (
                    <div className="course-fee-badge">
                      {course.course_fee}
                    </div>
                  )}

                  {/* Course Header */}
                  <div className="course-header">
                    <div className="course-icon">
                      <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                  </div>

                  {/* Course Body */}
                  <div className="course-body">
                    <h3>{course.name}</h3>
                    <p className="course-description">
                      {course.course_description || course.course_overview}
                    </p>

                    {/* Course Tags */}
                    <div className="course-tags">
                      <span className="course-tag tag-duration">
                        <svg className="tag-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {course.duration}
                      </span>
                      <span className="course-tag tag-level">
                        <svg className="tag-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        {course.level}
                      </span>
                    </div>

                    {/* Course Meta Info */}
                    <div className="course-meta-grid">
                      <div className="course-meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <span><strong>{course.lecture_no}</strong> Lectures</span>
                      </div>
                      <div className="course-meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                        </svg>
                        <span>{course.language}</span>
                      </div>
                      <div className="course-meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <span>{course.mode}</span>
                      </div>
                      <div className="course-meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {/* FIXED: Render instructor name safely */}
                        <span>{course.instructor?.name || 'Unknown Instructor'}</span>
                      </div>
                    </div>

                    {/* Course Footer */}
                    <div className="course-footer">
                      <span className="students-count">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {formatStudentCount(course.prospective_students)}
                      </span>
                      <div className="course-actions">
                        {course.enrolled ? (
                          <>
                            <span className="enrolled-badge">
                              <svg className="badge-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Enrolled
                            </span>
                            <Link 
                              to={`/course/${course.slug}`} 
                              className="course-btn course-btn-secondary"
                            >
                              View Course
                              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                              </svg>
                            </Link>
                          </>
                        ) : (
                          <Link 
                            to={`/course/${course.slug}`} 
                            className="course-btn course-btn-primary"
                          >
                            Learn More
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="section-container">
          <div className="about-content">
            <div className="about-text">
              <h2>About Online Education Portal</h2>
              <p>
                We are dedicated to providing world-class online education that empowers learners to achieve their goals. 
                Our platform combines cutting-edge technology with expert instruction to deliver an unparalleled learning experience.
              </p>
              <p>
                Since our founding, we've helped thousands of students transform their careers and lives through accessible, 
                high-quality education. Our courses are designed by industry professionals and updated regularly to reflect 
                the latest trends and best practices.
              </p>
              <div className="about-features">
                <div className="feature-item">
                  <svg className="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Industry-recognized certifications</span>
                </div>
                <div className="feature-item">
                  <svg className="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Flexible learning schedules</span>
                </div>
                <div className="feature-item">
                  <svg className="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Lifetime access to course materials</span>
                </div>
              </div>
            </div>
            <div className="about-image">
              <div className="image-placeholder">
                <svg className="placeholder-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="team-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Meet Our Expert Instructors</h2>
            <p>Learn from industry professionals with years of real-world experience</p>
          </div>
          <div className="team-grid">
            {teamMembers.map((member: TeamMember) => (
              <div key={member.id} className="team-card">
                <div className="team-avatar">
                  {getInitials(member.name)}
                </div>
                <h3>{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <div className="team-social">
                  <a href="#" className="social-icon-link">
                    <svg className="small-icon" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"/>
                    </svg>
                  </a>
                  <a href="#" className="social-icon-link">
                    <svg className="small-icon" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="facilities-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Our Facilities & Features</h2>
            <p>Everything you need for a successful learning journey</p>
          </div>
          <div className="facilities-grid">
            {facilities.map((facility: Facility) => (
              <div key={facility.id} className="facility-card">
                <div className="facility-icon">
                  <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3>{facility.title}</h3>
                <p>{facility.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="section-container">
          <div className="contact-content">
            <div className="contact-info">
              <h2>Get in Touch</h2>
              <p>Have questions? We're here to help you start your learning journey.</p>
              <div className="contact-details">
                <div className="contact-item">
                  <svg className="contact-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <h4>Email</h4>
                    <p>info@ehaspatal.com</p>
                  </div>
                </div>
                <div className="contact-item">
                  <svg className="contact-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div>
                    <h4>Phone</h4>
                    <p>01511-564656</p>
                  </div>
                </div>
                <div className="contact-item">
                  <svg className="contact-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div>
                    <h4>Address</h4>
                    <p>79, Banani Chairman Bari, Banani, Dhaka, Bangladesh</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="contact-form">
              {submitSuccess && (
                <div className="success-message">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div>
                    <h4>Message Sent Successfully!</h4>
                    <p>Thank you for contacting us. We'll get back to you soon.</p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="error-message">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4>Error Sending Message</h4>
                    <p>{submitError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Full Name <span className="required">*</span></label>
                  <input 
                    type="text" 
                    id="name" 
                    name="name" 
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={formErrors.name ? 'error' : ''}
                  />
                  {formErrors.name && <span className="error-text">{formErrors.name}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="contact_number">Email Address or Phone Number<span className="required">*</span></label>
                  <input 
                    type="text" 
                    id="contact_number" 
                    name="contact_number" 
                    placeholder="john@example.com or 017xxxxxxxx"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    className={formErrors.contact_number ? 'error' : ''}
                  />
                  {formErrors.contact_number && <span className="error-text">{formErrors.contact_number}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="subject">Subject <span className="required">*</span></label>
                  <input 
                    type="text" 
                    id="subject" 
                    name="subject" 
                    placeholder="How can we help?"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className={formErrors.subject ? 'error' : ''}
                  />
                  {formErrors.subject && <span className="error-text">{formErrors.subject}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="message">Message <span className="required">*</span></label>
                  <textarea 
                    id="message" 
                    name="message" 
                    rows={5} 
                    placeholder="Your message here..."
                    value={formData.message}
                    onChange={handleInputChange}
                    className={formErrors.message ? 'error' : ''}
                  ></textarea>
                  {formErrors.message && <span className="error-text">{formErrors.message}</span>}
                </div>
                
                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;