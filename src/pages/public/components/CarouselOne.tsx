import React, { useState, useEffect } from 'react';

export default function ShantaCarousel() {
  const slides = [
    { id: 1, title: "Caregiving Excellence", subtitle: "Professional Training", image: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=2070" },
    { id: 2, title: "日本語コース", subtitle: "Japanese Language", image: "https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=2070" },
    { id: 3, title: "Healthcare Future", subtitle: "Start Your Journey", image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=2070" },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const duration = 6000;

  const getTransitionType = (index) => {
    const types = ['reveal-center', 'zoom-fade', 'mask-up'];
    return types[index % types.length];
  };

  useEffect(() => {
    const step = 100 / (duration / 50);
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev < 100) {
          return prev + step;
        } else {
          setCurrentSlide(curr => (curr + 1) % slides.length);
          return 0;
        }
      });
    }, 50);

    return () => clearInterval(timer);
  }, [currentSlide, slides.length]);

  const goToSlide = (index) => {
    setProgress(0);
    setCurrentSlide(index);
  };

  return (
    <div className="shanta-carousel">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`slide-wrapper ${currentSlide === index ? 'active' : ''} ${getTransitionType(index)}`}
          style={{ display: currentSlide === index ? 'block' : 'none' }}
        >
          <div className="image-container">
            <img src={slide.image} alt={slide.title} className="main-img" />
            <div className="dark-overlay"></div>
          </div>

          <div className="content-overlay">
            <div className="text-group">
              <p className="subtitle animate-up">{slide.subtitle}</p>
              <h1 className="title animate-up-slow">{slide.title}</h1>
              <button className="cta-btn animate-fade">Explore Program</button>
            </div>
          </div>
        </div>
      ))}

      <div className="navigation">
        {slides.map((slide, index) => (
          <div
            key={index}
            onClick={() => goToSlide(index)}
            className="nav-block"
          >
            <div className="progress-container">
              <div
                className="progress-fill"
                style={{ width: currentSlide === index ? `${progress}%` : '0%' }}
              ></div>
            </div>
            <span className="nav-label">0{index + 1}</span>
          </div>
        ))}
      </div>

      <style jsx>{`
        .shanta-carousel {
          position: relative;
          width: 100%;
          height: 100vh;
          background: #000;
          overflow: hidden;
        }

        .slide-wrapper {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          animation: fadeIn 1.5s ease;
        }

        .slide-wrapper.reveal-center.active {
          animation: revealCenter 1.4s cubic-bezier(0.77, 0, 0.175, 1);
        }

        .slide-wrapper.zoom-fade.active {
          animation: zoomFade 1.8s ease;
        }

        .slide-wrapper.mask-up.active {
          animation: maskUp 1.2s cubic-bezier(0.19, 1, 0.22, 1);
        }

        .image-container {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .main-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .dark-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.4);
        }

        .content-overlay {
          position: absolute;
          inset: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          padding: 0 8%;
          color: white;
          pointer-events: none;
        }

        .text-group {
          pointer-events: auto;
        }

        .subtitle {
          color: #fbbf24;
          text-transform: uppercase;
          letter-spacing: 0.5em;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .title {
          font-size: clamp(3rem, 10vw, 7rem);
          font-weight: 300;
          margin: 0 0 40px 0;
          font-family: serif;
        }

        .cta-btn {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.4);
          color: white;
          padding: 16px 40px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .cta-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: white;
        }

        .navigation {
          position: absolute;
          bottom: 50px;
          left: 8%;
          display: flex;
          gap: 30px;
          z-index: 30;
        }

        .nav-block {
          width: 120px;
          cursor: pointer;
        }

        .progress-container {
          height: 2px;
          background: rgba(255,255,255,0.1);
          margin-bottom: 10px;
          position: relative;
        }

        .progress-fill {
          position: absolute;
          height: 100%;
          background: white;
          transition: width 0.05s linear;
        }

        .nav-label {
          font-size: 10px;
          color: rgba(255,255,255,0.5);
        }

        .animate-up {
          animation: up 1.2s cubic-bezier(0.19, 1, 0.22, 1) 0.5s both;
        }

        .animate-up-slow {
          animation: up 1.2s cubic-bezier(0.19, 1, 0.22, 1) 0.7s both;
        }

        .animate-fade {
          animation: fade 1.5s ease 1s both;
        }

        @keyframes revealCenter {
          from {
            clip-path: inset(0 50% 0 50%);
          }
          to {
            clip-path: inset(0 0% 0 0%);
          }
        }

        @keyframes zoomFade {
          from {
            transform: scale(1.3);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes maskUp {
          from {
            clip-path: inset(100% 0 0 0);
          }
          to {
            clip-path: inset(0 0 0 0);
          }
        }

        @keyframes up {
          from {
            transform: translateY(50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes fade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}