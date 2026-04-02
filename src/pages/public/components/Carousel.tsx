// Carousel.tsx - Fixed TypeScript errors
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Carousel.css';

interface Slide {
  title: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
}

interface CarouselProps {
  slides: Slide[];
  autoPlay?: boolean;
  interval?: number;
}

const Carousel = ({ slides, autoPlay = true, interval = 5000 }: CarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === slides.length - 1 ? 0 : prevIndex + 1
      );
    }, interval);

    return () => clearInterval(timer);
  }, [autoPlay, interval, slides.length]);

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? slides.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === slides.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const transformStyle = `translateX(-${currentIndex * 100}%)`;

  return (
    <div className="carousel-container">
      <div 
        className="carousel-slides-wrapper" 
        style={{ transform: transformStyle }}
      >
        {slides.map((slide: Slide, index: number) => (
          <div key={index} className="carousel-slide">
            <div className="carousel-content">
              <h2 className="carousel-title">{slide.title}</h2>
              <p className="carousel-description">{slide.description}</p>
              {slide.buttonText && (
                <a href={slide.buttonLink} className="carousel-button">
                  {slide.buttonText}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={goToPrevious} 
        className="carousel-nav-button carousel-nav-button-prev" 
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} />
      </button>
      
      <button 
        onClick={goToNext} 
        className="carousel-nav-button carousel-nav-button-next" 
        aria-label="Next slide"
      >
        <ChevronRight size={24} />
      </button>

      <div className="carousel-dots">
        {slides.map((_: Slide, index: number) => {
          const dotClass = index === currentIndex 
            ? 'carousel-dot carousel-dot-active' 
            : 'carousel-dot';
          return (
            <button 
              key={index} 
              onClick={() => goToSlide(index)} 
              className={dotClass} 
              aria-label={`Go to slide ${index + 1}`} 
            />
          );
        })}
      </div>
    </div>
  );
};

export default Carousel;