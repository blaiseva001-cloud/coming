'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Twitter, Linkedin, Mail, Clock, Calendar, Zap, Sparkles, X } from 'lucide-react';

// Define types for our state
interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
}

interface CountdownItem {
  value: number;
  label: string;
  icon: JSX.Element;
}

interface TextEffect {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

// Particle component for the background
const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const animationFrameId = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Create particles
    const createParticles = () => {
      particles.current = [];
      const particleCount = Math.min(100, Math.floor(width * height / 10000));
      
      for (let i = 0; i < particleCount; i++) {
        particles.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2 + 1,
          speedX: (Math.random() - 0.5) * 2,
          speedY: (Math.random() - 0.5) * 2,
          color: `rgba(41, 140, 181, ${Math.random() * 0.5 + 0.2})`
        });
      }
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Update and draw particles
      particles.current.forEach(particle => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        // Wrap around edges
        if (particle.x > width) particle.x = 0;
        if (particle.x < 0) particle.x = width;
        if (particle.y > height) particle.y = 0;
        if (particle.y < 0) particle.y = height;
        
        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.fill();
      });
      
      // Draw connections between particles
      ctx.strokeStyle = 'rgba(41, 140, 181, 0.1)';
      ctx.lineWidth = 0.5;
      
      for (let i = 0; i < particles.current.length; i++) {
        for (let j = i + 1; j < particles.current.length; j++) {
          const dx = particles.current[i].x - particles.current[j].x;
          const dy = particles.current[i].y - particles.current[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.beginPath();
            ctx.moveTo(particles.current[i].x, particles.current[i].y);
            ctx.lineTo(particles.current[j].x, particles.current[j].y);
            ctx.stroke();
          }
        }
      }
      
      animationFrameId.current = requestAnimationFrame(animate);
    };

    createParticles();
    animate();

    // Handle resize
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      createParticles();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full"
      style={{ background: '#112236' }}
    />
  );
};

// Typewriter component
const TypewriterText = ({ text, delay = 0, className = "" }: { text: string, delay?: number, className?: string }) => {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) {
      const pauseTimeout = setTimeout(() => {
        setIsPaused(false);
        setIsDeleting(true);
      }, 2000);
      return () => clearTimeout(pauseTimeout);
    }

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (currentIndex < text.length) {
          setDisplayText(text.substring(0, currentIndex + 1));
          setCurrentIndex(currentIndex + 1);
        } else {
          setIsPaused(true);
        }
      } else {
        if (currentIndex > 0) {
          setDisplayText(text.substring(0, currentIndex - 1));
          setCurrentIndex(currentIndex - 1);
        } else {
          setIsDeleting(false);
        }
      }
    }, isDeleting ? 50 : 100 + Math.random() * 50);

    return () => clearTimeout(timeout);
  }, [currentIndex, isDeleting, isPaused, text]);

  return (
    <span className={`typewriter-text ${className}`}>
      {displayText}
      <span className="cursor">|</span>
    </span>
  );
};

// Morphing text component
const MorphingText = ({ texts, className = "" }: { texts: string[], className?: string }) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prevIndex) => (prevIndex + 1) % texts.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [texts.length]);

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={currentTextIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className={`morphing-text ${className}`}
      >
        {texts[currentTextIndex]}
      </motion.span>
    </AnimatePresence>
  );
};

// Interactive text component
const InteractiveText = ({ text, className = "" }: { text: string, className?: string }) => {
  const letters = text.split("");
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      className={`interactive-text ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {letters.map((letter, index) => (
        <motion.span
          key={index}
          animate={hovered ? {
            y: [0, -20, 0],
            rotate: [0, Math.random() * 20 - 10, 0],
            color: ["#d2e5fa", "#298cb5", "#d2e5fa"],
          } : {}}
          transition={{
            duration: 0.5,
            delay: index * 0.02,
          }}
          className="inline-block"
        >
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </div>
  );
};

// Thank You Modal Component
const ThankYouModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
            className="relative bg-gradient-to-br from-[#112236]/70 to-[#0d1a2d]/90 rounded-3xl p-8 max-w-md w-full border border-[#298cb5]/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-[#d2e5fa] hover:text-[#298cb5] transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-[#298cb5] to-[#1e87b0] flex items-center justify-center"
              >
                <Sparkles size={40} className="text-white" />
              </motion.div>
              
              <h3 className="text-2xl font-bold text-[#d2e5fa] mb-4">WELCOME TO THE FUTURE</h3>
              
              <div className="bg-[#112236]/50 p-6 rounded-2xl border border-[#298cb5]/20 mb-6">
                <p className="text-[#d2e5fa] text-lg leading-relaxed">
                  Thanks for joining <span className="text-[#298cb5] font-bold">BlaiseVA</span>! 
                  You will be first to know when we launch. Big things are coming - stay excited with us!
                </p>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-to-r from-[#298cb5] to-[#1e87b0] text-white rounded-full font-medium"
                onClick={onClose}
              >
                CONTINUE EXPLORING
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function ComingSoon() {
  const [days, setDays] = useState<number>(0);
  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [email, setEmail] = useState<string>('');
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [showThankYou, setShowThankYou] = useState<boolean>(false);
  const [textEffects, setTextEffects] = useState<TextEffect[]>([]);
  const effectId = useRef(0);

  // Set the launch date (30 days from now)
  const launchDate = new Date();
  launchDate.setDate(launchDate.getDate() + 30);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const difference = launchDate.getTime() - now.getTime();

      if (difference <= 0) {
        setDays(0);
        setHours(0);
        setMinutes(0);
        setSeconds(0);
        return;
      }

      const d = Math.floor(difference / (1000 * 60 * 60 * 24));
      setDays(d);

      const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      setHours(h);

      const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      setMinutes(m);

      const s = Math.floor((difference % (1000 * 60)) / 1000);
      setSeconds(s);
    }, 1000);

    return () => clearInterval(interval);
  }, [launchDate]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save to localStorage
    const subscriptions = JSON.parse(localStorage.getItem('blaisevaSubscriptions') || '[]');
    subscriptions.push({ email, date: new Date().toISOString() });
    localStorage.setItem('blaisevaSubscriptions', JSON.stringify(subscriptions));
    
    setSubscribed(true);
    setShowThankYou(true);
    setEmail('');
  };

  const createTextEffect = (e: React.MouseEvent) => {
    const texts = ["WOW!", "AMAZING!", "COOL!", "AWESOME!", "RADICAL!"];
    const colors = ["#298cb5", "#d2e5fa", "#ff6b6b", "#4ecdc4", "#f9c74f"];
    
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const newEffect: TextEffect = {
      id: effectId.current++,
      x: e.clientX,
      y: e.clientY,
      text: randomText,
      color: randomColor
    };
    
    setTextEffects(prev => [...prev, newEffect]);
    
    // Remove effect after animation completes
    setTimeout(() => {
      setTextEffects(prev => prev.filter(effect => effect.id !== newEffect.id));
    }, 2000);
  };

  const countdownItems: CountdownItem[] = [
    { value: days, label: 'Days', icon: <Calendar size={14} /> },
    { value: hours, label: 'Hours', icon: <Clock size={14} /> },
    { value: minutes, label: 'Minutes', icon: <Zap size={14} /> },
    { value: seconds, label: 'Seconds', icon: <Sparkles size={14} /> }
  ];

  const morphingTexts = ["Digital Future", "Revolution", "Innovation", "Transformation"];

  return (
    <div 
      className="relative min-h-screen w-full overflow-hidden cursor-default"
      onClick={createTextEffect}
    >
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#112236] via-[#0d1a2d] to-[#09121e] animate-gradient"></div>
      
      {/* Particle Background */}
      <ParticleBackground />
      
      {/* Text Effects */}
      <AnimatePresence>
        {textEffects.map(effect => (
          <motion.div
            key={effect.id}
            className="fixed text-lg font-bold pointer-events-none z-50"
            style={{
              left: effect.x - 50,
              top: effect.y - 20,
              color: effect.color
            }}
            initial={{ 
              opacity: 1,
              y: 0,
              scale: 0.5
            }}
            animate={{ 
              opacity: 0,
              y: -50,
              scale: 1.5
            }}
            transition={{ 
              duration: 2,
              ease: "easeOut"
            }}
          >
            {effect.text}
          </motion.div>
        ))}
      </AnimatePresence>
      
      {/* Thank You Modal */}
      <ThankYouModal isOpen={showThankYou} onClose={() => setShowThankYou(false)} />
      
      {/* Content Container */}
      <div className="relative z-10 flex flex-col min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation */}
        <nav className="flex justify-center items-center py-6 md:py-8">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-2xl md:text-3xl font-bold flex items-center"
          >
            <span className="text-[#d2e5fa] tracking-tighter font-black">BLAISE</span>
            <motion.span 
              className="text-[#298cb5] font-black"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >VA</motion.span>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="ml-2"
            >
              <Sparkles size={16} className="text-[#298cb5]" />
            </motion.div>
          </motion.div>
        </nav>

        {/* Main Content - Reversed order on mobile */}
        <main className="flex flex-col-reverse md:flex-row flex-1 items-center justify-between py-8 md:py-12 lg:py-16 gap-8">
          {/* Text Content */}
          <motion.div 
            className="flex-1 flex flex-col justify-center md:items-start text-left max-w-md lg:max-w-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex items-center justify-center  px-4 py-2 rounded-full mb-6 border border-[#298cb5] border-opacity-30 sm:mb-4"
            >
              <Clock size={16} className="text-[#298cb5] mr-2" />
              <span className="text-sm text-[#d2e5fa]">Are you ready <span className="text-[#298cb5] font-bold">?</span></span>
            </motion.div>

            <div className="mb-4">
              <p className="text-lg text-[#d2e5fa] text-opacity-90 max-w-md">
                <TypewriterText 
                  text="Special things building, launch soon." 
                  delay={1000}
                />
              </p>
            </div>

            {/* Next level with me inspired text */}
            <motion.div 
              className="mb-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-[#d2e5fa] text-sm md:text-sm font-black tracking-tighter uppercase mb-2">
                blaise<span className="text-[#298cb5]">va</span> is the <MorphingText texts={morphingTexts} className="ml-2" />
              </div>
            </motion.div>

            {/* Title */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-[#d2e5fa] mb-4 leading-none tracking-tighter uppercase">
              COMING <span className="text-[#298cb5]">SOON</span>
            </h1>

            {/* Countdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 w-full max-w-sm">
              {countdownItems.map((item, index) => (
                <motion.div 
                  key={index}
                  className="flex flex-col items-center p-4 bg-[#112236] bg-opacity-50 rounded-xl border border-[#298cb5] border-opacity-20 glass-card"
                  whileHover={{ y: -5, backgroundColor: 'rgba(41, 140, 181, 0.1)' }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-2xl font-bold text-[#d2e5fa] mb-1">{item.value}</div>
                  <div className="flex items-center text-xs text-[#d2e5fa] text-opacity-80">
                    {item.icon}
                    <span className="ml-1">{item.label}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Subscription */}
            <div className="w-full max-w-md">
              <p className="text-[#d2e5fa] text-opacity-90 mb-4 text-sm">Get notified when we launch</p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1 px-4 py-3 bg-[#112236] bg-opacity-50 text-[#d2e5fa] placeholder-[#d2e5fa] placeholder-opacity-60 rounded-lg border border-[#298cb5] border-opacity-30 focus:outline-none focus:ring-2 focus:ring-[#298cb5] transition duration-300 text-sm glass-input"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-[#298cb5] to-[#1e87b0] text-white rounded-lg font-medium flex items-center justify-center space-x-2 text-sm"
                >
                  <Mail size={16} />
                  <span>{subscribed ? 'Subscribed!' : 'Notify Me'}</span>
                </motion.button>
              </form>
              <AnimatePresence>
                {subscribed && (
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[#298cb5] mt-3 text-sm"
                  >
                    Thanks for subscribing! We will notify you when we launch.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Social Media Links */}
            <motion.div 
              className="flex space-x-6 mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <motion.a 
                href="https://www.instagram.com/blai_seva/" 
                className="text-[#d2e5fa] hover:text-[#298cb5] transition-colors duration-300"
                whileHover={{ scale: 1.2, y: -2 }}
              >
                <Instagram size={24} />
              </motion.a>
              <motion.a 
                href="https://x.com/BlaiseVA001" 
                className="text-[#d2e5fa] hover:text-[#298cb5] transition-colors duration-300"
                whileHover={{ scale: 1.2, y: -2 }}
              >
                <Twitter size={24} />
              </motion.a>
              <motion.a 
                href="https://www.linkedin.com/in/blaiseva-va-444a27381/" 
                className="text-[#d2e5fa] hover:text-[#298cb5] transition-colors duration-300"
                whileHover={{ scale: 1.2, y: -2 }}
              >
                <Linkedin size={24} />
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Video - Now appears above on mobile */}
          <motion.div 
            className="flex-1 flex items-center justify-center w-full mb-8 md:mb-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <motion.div 
              className="relative rounded-2xl overflow-hidden shadow-2xl w-full max-w-2xl glass-card"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div className="absolute inset-0 rounded-2xl border-2 border-[#298cb5] border-opacity-30 pointer-events-none"></div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-transparent via-transparent to-[#298cb5] opacity-10 pointer-events-none"></div>
              <div className="absolute inset-0 rounded-2xl shadow-[inset_0_0_50px_rgba(41,140,181,0.2)] pointer-events-none"></div>
              
              <div
                className="absolute -inset-2 bg-gradient-to-r from-[#298cb5] to-[#112236] rounded-2xl opacity-40 blur-lg pointer-events-none"
              />

              <video
                autoPlay
                loop
                muted
                playsInline
                className="relative z-10 w-full h-auto rounded-2xl"
              >
                <source src="/blaise.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </motion.div>
          </motion.div>
        </main>

        {/* Footer */}
        <motion.footer 
          className="py-6 text-center text-[#d2e5fa] text-opacity-80 text-xs border-t border-[#298cb5] border-opacity-20 mt-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <p>© {new Date().getFullYear()} BlaiseVA. All rights reserved.</p>
        </motion.footer>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 15s ease infinite;
        }
        
        .typewriter-text {
          border-right: 2px solid #298cb5;
          white-space: nowrap;
          overflow: hidden;
          display: inline-block;
        }
        
        .cursor {
          animation: blink 1s infinite;
        }
        
        @keyframes blink {
          0%, 50% {
            opacity: 1;
          }
          51%, 100% {
            opacity: 0;
          }
        }
        
        .interactive-text span {
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .interactive-text span:hover {
          color: #298cb5 !important;
          transform: translateY(-5px) rotate(5deg);
        }
        
        .glass-card {
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.36);
        }
        
        .glass-input {
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  );
}

export default ComingSoon;