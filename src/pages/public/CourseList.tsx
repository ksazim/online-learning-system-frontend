import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAuthToken } from '../../utils/auth';
import './styles/CourseList.css';

interface Instructor {
  id: number;
  name: string;
  designation?: string;
  photo?: string;
  about?: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Course {
  id: number;
  name: string;
  slug: string;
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
  instructor: Instructor;
  category?: Category;
  enrolled: boolean;
}

const CourseList = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedMode, setSelectedMode] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showJobPlacement, setShowJobPlacement] = useState<boolean>(false);

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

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

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/categories`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 200 && data.list) {
          setCategories(data.list);
        }
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  // Filter courses based on all criteria
  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === 'all' || course.category?.slug === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || course.level.toLowerCase() === selectedLevel.toLowerCase();
    const matchesMode = selectedMode === 'all' || course.mode.toLowerCase() === selectedMode.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.course_description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesJobPlacement = !showJobPlacement || course.job_placement;

    return matchesCategory && matchesLevel && matchesMode && matchesSearch && matchesJobPlacement;
  });

  // Get unique levels and modes for filters
  const levels = ['all', ...Array.from(new Set(courses.map(c => c.level)))];
  const modes = ['all', ...Array.from(new Set(courses.map(c => c.mode)))];

  // Format student count
  const formatStudentCount = (prospectiveStudents: string): string => {
    return prospectiveStudents || 'N/A';
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSelectedMode('all');
    setSearchQuery('');
    setShowJobPlacement(false);
  };

  return (
    <div className="course-list-page">
      {/* Hero Section */}
      <section className="course-hero">
        <div className="section-container">
          <h1>Explore Our Courses</h1>
          <p>Discover the perfect course to advance your career and achieve your goals</p>
        </div>
      </section>

      {/* Main Content */}
      <section className="course-content-section">
        <div className="section-container">
          {/* Search Bar */}
          <div className="search-section">
            <div className="search-bar">
              <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search courses by name, description, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Category Tabs */}
          {categories.length > 0 && (
            <div className="category-tabs">
              <button
                className={`category-tab ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Courses
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`category-tab ${selectedCategory === category.slug ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.slug)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          )}

          {/* Filters Section */}
          <div className="filters-section">
            <div className="filters-container">
              <div className="filter-group">
                <label htmlFor="level-filter">Level</label>
                <select
                  id="level-filter"
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                >
                  {levels.map((level) => (
                    <option key={level} value={level}>
                      {level === 'all' ? 'All Levels' : level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="mode-filter">Mode</label>
                <select
                  id="mode-filter"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                >
                  {modes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode === 'all' ? 'All Modes' : mode}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group checkbox-filter">
                <label>
                  <input
                    type="checkbox"
                    checked={showJobPlacement}
                    onChange={(e) => setShowJobPlacement(e.target.checked)}
                  />
                  <span>Job Placement Only</span>
                </label>
              </div>

              <button className="reset-filters-btn" onClick={resetFilters}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset Filters
              </button>
            </div>

            <div className="results-info">
              <p>Showing <strong>{filteredCourses.length}</strong> of <strong>{courses.length}</strong> courses</p>
            </div>
          </div>

          {/* Courses Grid */}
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
          ) : filteredCourses.length === 0 ? (
            <div className="empty-container">
              <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No courses found matching your criteria</p>
              <button onClick={resetFilters} className="retry-btn">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="courses-grid">
              {filteredCourses.map((course) => (
                <div key={course.id} className="course-card">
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
                    {course.category && (
                      <span className="course-category-badge">{course.category.name}</span>
                    )}
                    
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
    </div>
  );
};

export default CourseList;