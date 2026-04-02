// src/store/courseSlice.ts - Fixed TypeScript errors
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface Lecture {
  id: number;
  title: string;
  duration: string;
  type: string;
  videoUrl?: string;
  assessmentId?: string;
  resources?: { name: string; url: string }[];
  completed: boolean;
  locked: boolean;
  passed?: boolean;
}

interface Section {
  id: number;
  title: string;
  lectures: Lecture[];
}

interface Course {
  id: number;
  title: string;
  slug: string;
  instructor: string;
  instructorBio: string;
  duration: string;
  fee: number;
  description: string;
  whatYouLearn?: string[];
  curriculum: Section[];
  enrolled: boolean;
}

interface CourseState {
  courses: {
    [key: string]: Course;
  };
  assessmentResults: {
    [key: string]: any;
  };
}

interface CompleteLecturePayload {
  courseSlug: string;
  sectionId: number;
  lectureId: number;
  passed: boolean;
}

interface SaveAssessmentResultPayload {
  assessmentId: string;
  result: any;
}

interface ResetCoursePayload {
  courseSlug: string;
}

interface CompleteVideoLecturePayload {
  courseSlug: string;
  sectionId: number;
  lectureId: number;
}

const initialState: CourseState = {
  courses: {
    'web-development': {
      id: 1,
      title: 'Complete Web Development Bootcamp',
      slug: 'web-development',
      instructor: 'Dr. Sarah Johnson',
      instructorBio: 'Senior Full-Stack Developer with 10+ years of experience',
      duration: '12 weeks',
      fee: 299,
      description: 'Master modern web development from scratch. Learn HTML, CSS, JavaScript, React, Node.js and build real-world projects.',
      whatYouLearn: [
        'Build responsive websites with HTML5 and CSS3',
        'Master JavaScript and ES6+ features',
        'Create dynamic applications with React',
        'Develop backend APIs with Node.js and Express',
        'Work with databases (MongoDB & SQL)',
        'Deploy applications to production'
      ],
      curriculum: [
        {
          id: 1,
          title: 'Introduction to Web Development',
          lectures: [
            {
              id: 1,
              title: 'Welcome and Course Overview',
              duration: '10:00',
              type: 'video',
              videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
              completed: false,
              locked: false
            },
            {
              id: 2,
              title: 'Setting Up Your Development Environment',
              duration: '15:00',
              type: 'video',
              videoUrl: 'https://www.w3schools.com/html/movie.mp4',
              resources: [
                { name: 'Installation Guide.pdf', url: '#' },
                { name: 'VS Code Extensions.txt', url: '#' }
              ],
              completed: false,
              locked: true
            },
            {
              id: 3,
              title: 'Quiz: Development Basics',
              duration: '20:00',
              type: 'assessment',
              assessmentId: 'quiz-1',
              completed: false,
              locked: true
            }
          ]
        },
        {
          id: 2,
          title: 'HTML & CSS Fundamentals',
          lectures: [
            {
              id: 4,
              title: 'HTML Structure and Semantics',
              duration: '25:00',
              type: 'video',
              videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
              completed: false,
              locked: true
            },
            {
              id: 5,
              title: 'CSS Styling and Layouts',
              duration: '30:00',
              type: 'video',
              videoUrl: 'https://www.w3schools.com/html/movie.mp4',
              resources: [
                { name: 'CSS Cheat Sheet.pdf', url: '#' },
                { name: 'Starter Code.zip', url: '#' }
              ],
              completed: false,
              locked: true
            }
          ]
        }
      ],
      enrolled: true
    },
    'japanese-nursing-care-skill-test': {
      id: 2,
      title: 'Japanese nursing care skill test',
      slug: 'japanese-nursing-care-skill-test',
      instructor: 'MD Omar Faruqe',
      instructorBio: 'Senior Instructor',
      duration: '1 month',
      fee: 1200,
      description: 'Complete Japanese nursing care skill preparation course with comprehensive assessments',
      enrolled: true,
      curriculum: [
        {
          id: 1,
          title: 'পর্ব 1 : নার্সিং কেয়ারের মৌলিক বিষয',
          lectures: [
            {
              id: 1,
              title: 'অধ্যায় 1 : নার্সিং কেয়ারের ক্ষেত্রে মানুষের মর্যাদা এবং আত্ম-নির্ভরতা',
              duration: '05:00',
              type: 'assessment',
              assessmentId: 'quiz-chapter-1',
              completed: false,
              locked: false,
              passed: false
            },
            {
              id: 2,
              title: 'অধ্যায় 2 : নার্সিং কেয়ার কর্মীর ভূমিকা পেশাগত নৈতিকতা',
              duration: '05:00',
              type: 'assessment',
              assessmentId: 'quiz-chapter-2',
              completed: false,
              locked: true,
              passed: false
            },
            {
              id: 3,
              title: 'অধ্যায় 3 : নার্সিং কেয়ারে নিরাপত্তা নিশ্চিত করা এবং ঝুঁকি ব্যবস্থাপনা',
              duration: '05:00',
              type: 'assessment',
              assessmentId: 'quiz-chapter-3',
              completed: false,
              locked: true,
              passed: false
            }
          ]
        },
        {
          id: 2,
          title: 'পর্ব 2 : মন এবং শরীরের গঠন',
          lectures: [
            {
              id: 5,
              title: 'অধ্যায় 1 : মন এবং শরীরের গঠন বোঝা',
              duration: '05:00',
              type: 'assessment',
              assessmentId: 'quiz-chapter-4',
              completed: false,
              locked: true,
              passed: false
            },
            {
              id: 6,
              title: 'অধ্যায় 2 : নার্সিং কেয়ারের প্রয়োজন এমন ব্যক্তিদের বোঝা',
              duration: '05:00',
              type: 'assessment',
              assessmentId: 'quiz-chapter-5',
              completed: false,
              locked: true,
              passed: false
            }
          ]
        }
      ]
    }
  },
  assessmentResults: {}
};

const courseSlice = createSlice({
  name: 'course',
  initialState,
  reducers: {
    completeLecture: (state, action: PayloadAction<CompleteLecturePayload>) => {
      const { courseSlug, sectionId, lectureId, passed } = action.payload;
      const course = state.courses[courseSlug];
      
      if (!course) return;

      course.curriculum.forEach((section: Section, sectionIndex: number) => {
        if (section.id === sectionId) {
          section.lectures.forEach((lecture: Lecture, lectureIndex: number) => {
            if (lecture.id === lectureId) {
              lecture.completed = true;
              lecture.passed = passed;

              // Unlock next lecture if passed
              if (passed && lectureIndex + 1 < section.lectures.length) {
                section.lectures[lectureIndex + 1].locked = false;
              }
              
              // If last lecture in section and passed, unlock first lecture of next section
              if (passed && lectureIndex === section.lectures.length - 1) {
                if (sectionIndex + 1 < course.curriculum.length) {
                  course.curriculum[sectionIndex + 1].lectures[0].locked = false;
                }
              }
            }
          });
        }
      });
    },
    
    saveAssessmentResult: (state, action: PayloadAction<SaveAssessmentResultPayload>) => {
      const { assessmentId, result } = action.payload;
      state.assessmentResults[assessmentId] = result;
    },
    
    resetCourse: (state, action: PayloadAction<ResetCoursePayload>) => {
      const { courseSlug } = action.payload;
      const course = state.courses[courseSlug];
      
      if (!course) return;

      course.curriculum.forEach((section: Section, sectionIndex: number) => {
        section.lectures.forEach((lecture: Lecture, lectureIndex: number) => {
          if (sectionIndex === 0 && lectureIndex === 0) {
            lecture.locked = false;
          } else {
            lecture.locked = true;
          }
          lecture.completed = false;
          lecture.passed = false;
        });
      });
    },

    completeVideoLecture: (state, action: PayloadAction<CompleteVideoLecturePayload>) => {
      const { courseSlug, sectionId, lectureId } = action.payload;
      const course = state.courses[courseSlug];
      
      if (!course) return;

      course.curriculum.forEach((section: Section, sectionIndex: number) => {
        if (section.id === sectionId) {
          section.lectures.forEach((lecture: Lecture, lectureIndex: number) => {
            if (lecture.id === lectureId) {
              lecture.completed = true;

              // Unlock next lecture after video completion
              if (lectureIndex + 1 < section.lectures.length) {
                section.lectures[lectureIndex + 1].locked = false;
              }
              
              // If last lecture in section, unlock first lecture of next section
              if (lectureIndex === section.lectures.length - 1) {
                if (sectionIndex + 1 < course.curriculum.length) {
                  course.curriculum[sectionIndex + 1].lectures[0].locked = false;
                }
              }
            }
          });
        }
      });
    }
  }
});

export const { 
  completeLecture, 
  saveAssessmentResult, 
  resetCourse,
  completeVideoLecture 
} = courseSlice.actions;

export default courseSlice.reducer;