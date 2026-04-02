import { useState, useEffect } from 'react';
import './styles/About.css';

interface AboutData {
  title: string;
  description: string;
  mission: string;
  vision: string;
  values: string[];
  story: string;
  established_year?: string;
  total_students?: string;
  success_rate?: string;
  instructors_count?: string;
}

interface TeamMember {
  id: number;
  name: string;
  designation: string;
  photo?: string;
  about?: string;
  expertise?: string;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  year?: string;
}

const AboutUs = () => {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAboutData();
    fetchTeamMembers();
  }, []);

  const fetchAboutData = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/about`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 200) {
          setAboutData(data.data);
        }
      } else {
        // Use default data if API fails
        setAboutData({
          title: "Welcome to eHaspatal",
          description: "We are committed to providing world-class education and training to help you achieve your career goals.",
          mission: "To empower individuals through quality education and comprehensive training programs.",
          vision: "To become a leading educational institution recognized for excellence and innovation.",
          values: [
            "Excellence in Education",
            "Student-Centered Learning",
            "Innovation and Adaptability",
            "Integrity and Ethics",
            "Community Engagement"
          ],
          story: "Founded with a passion for education and a vision to make quality learning accessible to everyone, we have grown into a trusted institution serving thousands of students.",
          established_year: "2020",
          total_students: "5000+",
          success_rate: "95%",
          instructors_count: "50+"
        });
      }
    } catch (err) {
      console.error('Error fetching about data:', err);
      // Use default data
      setAboutData({
        title: "Welcome to Our Learning Platform",
        description: "We are committed to providing world-class education and training to help you achieve your career goals.",
        mission: "To empower individuals through quality education and comprehensive training programs.",
        vision: "To become a leading educational institution recognized for excellence and innovation.",
        values: [
          "Excellence in Education",
          "Student-Centered Learning",
          "Innovation and Adaptability",
          "Integrity and Ethics",
          "Community Engagement"
        ],
        story: "Founded with a passion for education and a vision to make quality learning accessible to everyone, we have grown into a trusted institution serving thousands of students.",
        established_year: "2020",
        total_students: "5000+",
        success_rate: "95%",
        instructors_count: "50+"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/instructors`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 200 && data.list) {
          setTeamMembers(data.list.slice(0, 6)); // Show only first 6
        }
      }
    } catch (err) {
      console.error('Error fetching team members:', err);
    }
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const achievements: Achievement[] = [
    {
      id: 1,
      title: "Industry Recognition",
      description: "Awarded Best Online Learning Platform 2023",
      year: "2023"
    },
    {
      id: 2,
      title: "Student Success",
      description: "95% of our graduates secure employment within 6 months",
      year: "2023"
    },
    {
      id: 3,
      title: "Global Reach",
      description: "Students from over 30 countries enrolled in our programs",
      year: "2023"
    },
    {
      id: 4,
      title: "Certified Excellence",
      description: "ISO 9001:2015 certified for quality management",
      year: "2022"
    }
  ];

  if (loading) {
    return (
      <div className="about-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="section-container">
          <div className="hero-content">
            <h1>{aboutData?.title || "About Us"}</h1>
            <p className="hero-description">
              {aboutData?.description || "Learn more about our mission, vision, and commitment to excellence in education."}
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="section-container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3>{aboutData?.total_students || "5000+"}</h3>
              <p>Happy Students</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h3>{aboutData?.success_rate || "95%"}</h3>
              <p>Success Rate</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3>{aboutData?.instructors_count || "50+"}</h3>
              <p>Expert Instructors</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3>{aboutData?.established_year || "2020"}</h3>
              <p>Year Founded</p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="story-section">
        <div className="section-container">
          <div className="story-content">
            <div className="story-text">
              <h2>Our Story</h2>
              <p>{aboutData?.story}</p>
              <p>
                Over the years, we have continuously evolved our programs to meet the changing needs of 
                the industry and our students. Our commitment to excellence has made us a preferred choice 
                for those seeking quality education and professional development.
              </p>
            </div>
            <div className="story-image">
              <div className="image-placeholder">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="mission-vision-section">
        <div className="section-container">
          <div className="mission-vision-grid">
            <div className="mission-card">
              <div className="card-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3>Our Mission</h3>
              <p>{aboutData?.mission}</p>
            </div>

            <div className="vision-card">
              <div className="card-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3>Our Vision</h3>
              <p>{aboutData?.vision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="values-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Our Core Values</h2>
            <p>The principles that guide everything we do</p>
          </div>
          <div className="values-grid">
            {aboutData?.values?.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-number">{String(index + 1).padStart(2, '0')}</div>
                <h4>{value}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="achievements-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Our Achievements</h2>
            <p>Milestones that reflect our commitment to excellence</p>
          </div>
          <div className="achievements-grid">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="achievement-card">
                <div className="achievement-year">{achievement.year}</div>
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      {teamMembers.length > 0 && (
        <section className="team-section">
          <div className="section-container">
            <div className="section-header">
              <h2>Meet Our Team</h2>
              <p>Dedicated professionals committed to your success</p>
            </div>
            <div className="team-grid">
              {teamMembers.map((member) => (
                <div key={member.id} className="team-card">
                  <div className="team-avatar">
                    {member.photo ? (
                      <img src={member.photo} alt={member.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {getInitials(member.name)}
                      </div>
                    )}
                  </div>
                  <h3>{member.name}</h3>
                  <p className="team-role">{member.designation}</p>
                  {member.expertise && (
                    <p className="team-expertise">{member.expertise}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="cta-section">
        <div className="section-container">
          <div className="cta-content">
            <h2>Ready to Start Your Journey?</h2>
            <p>Join thousands of successful students who have transformed their careers with us</p>
            <div className="cta-buttons">
              <a href="/courses" className="btn btn-primary">Browse Courses</a>
              <a href="/contact" className="btn btn-secondary">Contact Us</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;