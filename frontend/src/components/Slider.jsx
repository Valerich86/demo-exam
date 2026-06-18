import React, { useState, useEffect, useRef } from "react";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const images = [
  { original: "/images/image0.webp", originalAlt: "слайд №1" },
  { original: "/images/image1.webp", originalAlt: "слайд №2" },
  { original: "/images/image2.webp", originalAlt: "слайд №3" },
  { original: "/images/image3.webp", originalAlt: "слайд №4" },
];

function Slider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const timerRef = useRef(null);

  // Автопереключение слайдов
  useEffect(() => {
    if (isAutoPlay) {
      timerRef.current = setTimeout(() => {
        goToNextSlide();
      }, 3000);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentIndex, isAutoPlay]);

  const goToNextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1,
    );
  };

  const goToPrevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1,
    );
  };

  return (
    <div className="slider">
      {/* Контейнер слайдов */}
      <div className="slides">
        {images.map((image, index) => (
          <div
            key={index}
            className={`slide ${index === currentIndex ? "active" : ""}`}
            onMouseEnter={() => setIsAutoPlay(false)}
            onMouseLeave={() => setIsAutoPlay(true)}
          >
            <img
              src={image.original}
              alt={image.originalAlt}
              className="image"
            />
          </div>
        ))}
        {/* Кнопки навигации */}
        <div
          className="nav nav-prev"
          onClick={goToPrevSlide}
          aria-label="Предыдущий слайд"
        >
          <MdNavigateBefore size={50} />
        </div>
        <div
          className="nav nav-next"
          onClick={goToNextSlide}
          aria-label="Следующий слайд"
        >
          <MdNavigateNext size={50} />
        </div>
      </div>

      {/* Индикаторы */}
      <div className="indicators">
        {images.map((_, index) => (
          <button
            key={index}
            className={`indicator ${index === currentIndex ? "active" : ""}`}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Перейти к слайду ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default Slider;
