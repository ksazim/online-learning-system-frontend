// Banner.tsx - Fixed TypeScript errors (Complete Working Version)
import { Link } from 'react-router-dom';
import './Banner.css';

interface Button {
  text: string;
  link: string;
  primary: boolean;
}

interface BannerProps {
  title: string;
  subtitle: string;
  buttons: Button[];
}

const Banner = ({ title, subtitle, buttons }: BannerProps) => {
  return (
    <section className="banner">
      <div className="banner-container">
        <div className="banner-header">
          <h1 className="banner-title">{title}</h1>
          <p className="banner-subtitle">{subtitle}</p>
          <div className="banner-buttons">
            {buttons.map((button: Button, index: number) => (
              <Link
                key={index}
                to={button.link}
                className={button.primary ? 'banner-btn banner-btn-primary' : 'banner-btn banner-btn-secondary'}
              >
                {button.text}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;