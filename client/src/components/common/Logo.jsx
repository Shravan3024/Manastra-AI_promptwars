import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import logoIcon from '../../assets/logo/manastra-icon.png';

const sizes = {
  xs: { img: 24, text: 12, sub: 8 },
  sm: { img: 32, text: 14, sub: 9 },
  md: { img: 38, text: 16, sub: 10 },
  lg: { img: 48, text: 22, sub: 11 },
  xl: { img: 64, text: 28, sub: 12 },
};

export default function Logo({
  size = 'md',
  showText = true,
  animated = true,
  collapsed = false,
  className = '',
  onClick,
  subtitle,
  badge,
}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const s = sizes[size] || sizes.md;

  const imgSize = s.img;
  const effectiveShowText = showText && !collapsed;

  const glowColor = isLight
    ? 'rgba(99, 102, 241, 0.15)'
    : 'rgba(99, 102, 241, 0.4)';

  const Wrapper = animated ? motion.div : 'div';
  const wrapperProps = animated
    ? {
        whileHover: { scale: 1.02 },
        transition: { type: 'spring', stiffness: 400, damping: 20 },
      }
    : {};

  return (
    <Wrapper
      className={`mlogo ${className}`}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: effectiveShowText ? 10 : 0,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
      {...wrapperProps}
    >
      {/* Icon */}
      <div
        className="mlogo-icon"
        style={{
          width: imgSize,
          height: imgSize,
          borderRadius: imgSize > 40 ? 14 : 10,
          overflow: 'hidden',
          flexShrink: 0,
          boxShadow: `0 0 ${imgSize / 2}px ${glowColor}`,
          transition: 'box-shadow 0.3s ease',
        }}
      >
        <img
          src={logoIcon}
          alt="Manastra AI"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          loading="lazy"
        />
      </div>

      {/* Text */}
      {effectiveShowText && (
        <div className="mlogo-text" style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: s.text,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: 'var(--on-surface)',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}
          >
            Manastra{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AI
            </span>
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: s.sub,
                color: 'var(--on-surface-variant)',
                fontWeight: 600,
                letterSpacing: '0.03em',
                marginTop: 1,
                whiteSpace: 'nowrap',
              }}
            >
              {subtitle}
            </div>
          )}
          {badge && (
            <span
              style={{
                display: 'inline-block',
                fontSize: 9,
                fontWeight: 800,
                padding: '2px 6px',
                borderRadius: 4,
                background: 'rgba(139,92,246,0.12)',
                color: '#8b5cf6',
                letterSpacing: '0.06em',
                marginTop: 3,
              }}
            >
              {badge}
            </span>
          )}
        </div>
      )}
    </Wrapper>
  );
}
