import { motion } from 'framer-motion';
import logoIcon from '../assets/logo/manastra-icon.png';

export default function LoadingScreen() {
  return (
    <div className="mload-overlay">
      <div className="mload-center">
        {/* Orbiting ring */}
        <div className="mload-orbit">
          <div className="mload-orbit-dot" />
        </div>

        {/* Logo */}
        <motion.div
          className="mload-logo"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={logoIcon} alt="Manastra AI" />
        </motion.div>

        {/* Text */}
        <motion.div
          className="mload-text"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          Initializing Manastra AI…
        </motion.div>

        {/* Progress bar */}
        <div className="mload-bar">
          <motion.div
            className="mload-bar-fill"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.5, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </div>
  );
}
