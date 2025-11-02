const { useState, useEffect, useRef, useCallback } = React;

// ==================== ENTERPRISE-GRADE FEATURES ====================

// Analytics Manager
class AnalyticsManager {
  constructor() {
    this.events = [];
    this.initGoogleAnalytics();
  }

  initGoogleAnalytics() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-XXXXXXXXXX');
    console.log('📊 Analytics initialized');
  }

  trackEvent(category, action, label, value) {
    const event = { category, action, label, value, timestamp: Date.now() };
    this.events.push(event);
    if (window.gtag) {
      window.gtag('event', action, {
        event_category: category,
        event_label: label,
        value: value
      });
    }
    console.log('📊 Event tracked:', event);
  }

  trackPageView(page) {
    this.trackEvent('navigation', 'page_view', page);
  }

  trackError(error, context) {
    this.trackEvent('error', 'error_occurred', `${context}: ${error.message}`);
  }

  trackPerformance(metric, value) {
    this.trackEvent('performance', metric, null, value);
  }
}

const analytics = new AnalyticsManager();

// Loading State Manager
class LoadingManager {
  constructor() {
    this.loadingStates = {};
  }

  startLoading(elementId) {
    this.loadingStates[elementId] = true;
    return elementId;
  }

  stopLoading(elementId) {
    this.loadingStates[elementId] = false;
  }

  isLoading(elementId) {
    return this.loadingStates[elementId] || false;
  }
}

const loadingManager = new LoadingManager();

// Error Handler
class ErrorHandler {
  constructor() {
    this.setupGlobalErrorHandler();
  }

  setupGlobalErrorHandler() {
    window.addEventListener('error', (event) => {
      console.error('🚨 Global error:', event.error);
      analytics.trackError(event.error, 'global');
    });

    window.addEventListener('unhandledrejection', (event) => {
      console.error('🚨 Unhandled promise rejection:', event.reason);
      analytics.trackError(new Error(event.reason), 'promise');
    });
  }

  handleError(error, context, showToast) {
    console.error(`🚨 Error in ${context}:`, error);
    analytics.trackError(error, context);
    
    if (showToast) {
      const message = this.getErrorMessage(error);
      showToast(message, 'error', 5000);
    }
  }

  getErrorMessage(error) {
    if (error.message.includes('network')) return 'Check your internet connection';
    if (error.message.includes('timeout')) return 'Request timed out. Please try again.';
    if (error.message.includes('validation')) return 'Please check the highlighted fields';
    return 'An unexpected error occurred. Contact support.';
  }
}

const errorHandler = new ErrorHandler();

// Performance Monitor
class PerformanceMonitor {
  constructor() {
    this.metrics = {};
    this.startTime = performance.now();
  }

  trackMetric(name, value) {
    this.metrics[name] = value;
    analytics.trackPerformance(name, value);
  }

  measurePageLoad() {
    if (window.performance && window.performance.timing) {
      const timing = window.performance.timing;
      const loadTime = timing.loadEventEnd - timing.navigationStart;
      this.trackMetric('page_load_time', loadTime);
      console.log(`⚡ Page load time: ${loadTime}ms`);
    }
  }

  startMeasure(name) {
    this.metrics[`${name}_start`] = performance.now();
  }

  endMeasure(name) {
    const start = this.metrics[`${name}_start`];
    if (start) {
      const duration = performance.now() - start;
      this.trackMetric(name, duration);
      console.log(`⚡ ${name}: ${duration.toFixed(2)}ms`);
      return duration;
    }
  }

  logMetrics() {
    console.log('📊 Performance Metrics:', this.metrics);
  }
}

const performanceMonitor = new PerformanceMonitor();

// Keyboard Navigation Handler
class KeyboardNavigationHandler {
  constructor() {
    this.shortcuts = {};
    this.init();
  }

  init() {
    document.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shortcutKey = `${ctrl ? 'ctrl+' : ''}${key}`;
      
      if (this.shortcuts[shortcutKey]) {
        e.preventDefault();
        this.shortcuts[shortcutKey]();
      }

      // ESC to close modals
      if (key === 'escape') {
        this.handleEscape();
      }
    });
    console.log('⌨️ Keyboard navigation initialized');
  }

  registerShortcut(key, callback) {
    this.shortcuts[key] = callback;
  }

  handleEscape() {
    const modals = document.querySelectorAll('.modal-overlay');
    if (modals.length > 0) {
      modals[modals.length - 1].click();
    }
  }
}

const keyboardNav = new KeyboardNavigationHandler();

// Network Request Manager with retry logic
class NetworkManager {
  async makeRequest(url, options = {}, retries = 3) {
    const timeout = 10000;
    
    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        return response;
      } catch (error) {
        console.warn(`🔄 Request attempt ${i + 1} failed:`, error);
        
        if (i < retries - 1) {
          const delay = 1000 * Math.pow(2, i);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          throw error;
        }
      }
    }
  }
}

const networkManager = new NetworkManager();

// State Manager (in-memory storage only, no localStorage)
class StateManager {
  constructor() {
    this.state = {};
  }

  save(key, value) {
    this.state[key] = value;
  }

  load(key) {
    return this.state[key];
  }

  clear(key) {
    delete this.state[key];
  }

  clearAll() {
    this.state = {};
  }
}

const stateManager = new StateManager();

// Offline Detection
class OfflineManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.queuedRequests = [];
    this.init();
  }

  init() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('🌐 Back online!');
      this.syncQueuedRequests();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('📴 You are offline');
    });
  }

  queueRequest(request) {
    this.queuedRequests.push(request);
  }

  syncQueuedRequests() {
    console.log(`🔄 Syncing ${this.queuedRequests.length} queued requests...`);
    this.queuedRequests.forEach(req => req());
    this.queuedRequests = [];
  }
}

const offlineManager = new OfflineManager();

// Logger
class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000;
  }

  log(level, message, data) {
    const entry = { level, message, data, timestamp: new Date().toISOString() };
    this.logs.push(entry);
    
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    const emoji = { error: '🚨', warn: '⚠️', info: 'ℹ️', debug: '🔍' }[level] || '📝';
    console.log(`${emoji} [${level.toUpperCase()}]`, message, data || '');
  }

  error(message, data) { this.log('error', message, data); }
  warn(message, data) { this.log('warn', message, data); }
  info(message, data) { this.log('info', message, data); }
  debug(message, data) { this.log('debug', message, data); }

  getLogs() { return this.logs; }
}

const logger = new Logger();

// Toast notification system
function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now();
    const toast = { id, message, type };
    setToasts(prev => [...prev, toast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, showToast, removeToast };
}

// Toast Container Component
function ToastContainer({ toasts, removeToast }) {
  if (toasts.length === 0) return null;

  const getIcon = (type) => {
    switch(type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      default: return 'ℹ';
    }
  };

  const getTitle = (type) => {
    switch(type) {
      case 'success': return 'Success';
      case 'error': return 'Error';
      case 'warning': return 'Warning';
      default: return 'Info';
    }
  };

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast toast-${toast.type} scale-in`}>
          <div className="toast-icon">{getIcon(toast.type)}</div>
          <div className="toast-content">
            <div className="toast-title">{getTitle(toast.type)}</div>
            <div className="toast-message">{toast.message}</div>
          </div>
          <div className="toast-close" onClick={() => removeToast(toast.id)}>×</div>
        </div>
      ))}
    </div>
  );
}

// Skeleton loader component
function SkeletonCard() {
  return (
    <div className="card skeleton-card skeleton" style={{ marginBottom: '16px' }}>
    </div>
  );
}

function SkeletonText({ width = '100%' }) {
  return <div className="skeleton skeleton-text" style={{ width }}></div>;
}

// Loading state component
function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px' }}>
      <div className="spinner"></div>
      <p style={{ marginTop: '16px', color: 'var(--color-text-secondary)' }}>{message}</p>
    </div>
  );
}

// Translations
const translations = {
  en: {
    landing: {
      headline: "Ride Smart. Share More. Save Together.",
      tagline: "Join the eco-friendly carpooling revolution",
      start: "START",
    },
    roles: {
      driver: "DRIVER",
      passenger: "PASSENGER",
      selectRole: "Select Your Role",
    },
    auth: {
      locationPermission: "We need your location to find rides nearby",
      allow: "Allow Location",
      decline: "Decline",
      loginTitle: "Login to Continue",
      phoneNumber: "Phone Number",
      email: "Email Address",
      enterOtp: "Enter OTP",
      verify: "Verify",
      loginWithPhone: "Login with Phone",
      loginWithGoogle: "Login with Google",
    },
    driver: {
      kyc: "KYC Verification",
      fullName: "Full Name",
      dob: "Date of Birth",
      gender: "Gender",
      male: "Male",
      female: "Female",
      other: "Other",
      nationality: "Nationality",
      address: "Residential Address",
      emergencyContact: "Emergency Contact",
      licenseNumber: "License Number",
      vehicleNumber: "Vehicle Registration Number",
      submit: "Submit",
      routeManagement: "Route Management",
      from: "From",
      to: "To",
      addStop: "Add Stop",
      selectDays: "Select Days",
      everyday: "Everyday",
      startTime: "Start Time",
      stopBetween: "Do you stop between journey?",
      setPublic: "Set to Public",
      addMoreRoutes: "Add More Routes",
      ecomiles: "EcoMiles",
      tripsSchedule: "Trips Schedule",
    },
    passenger: {
      community: "COMMUNITY",
      driversNearby: "DRIVERS NEARBY",
      ecomiles: "ECOMILES",
      myTrips: "MY TRIPS",
      trackTrip: "Track My Trip",
      alert: "Alert (SOS & Whisper Mode)",
      settings: "Settings",
      profile: "Profile",
      myLocation: "My Location",
      destination: "Destination",
      filters: "Filters",
      vehicleType: "Vehicle Type",
      electric: "Electric",
      regular: "Regular",
      priceRange: "Price Range",
      onlyFemale: "Only Female Drivers",
      sendRequest: "Send Request",
      sos: "SOS",
      whisperMode: "Whisper Mode",
      trustedContacts: "Trusted Contacts",
      addComment: "Add your comment...",
      postComment: "Post",
    },
    common: {
      loading: "Loading...",
      success: "Success!",
      error: "Error",
      cancel: "Cancel",
      confirm: "Confirm",
      close: "Close",
    },
  },
  hi: {
    landing: {
      headline: "स्मार्ट यात्रा करें। अधिक साझा करें। एक साथ बचाएं।",
      tagline: "पर्यावरण के अनुकूल कारपूलिंग क्रांति में शामिल हों",
      start: "शुरू करें",
    },
    roles: {
      driver: "ड्राइवर",
      passenger: "यात्री",
      selectRole: "अपनी भूमिका चुनें",
    },
    auth: {
      locationPermission: "आस-पास की सवारी खोजने के लिए हमें आपके स्थान की आवश्यकता है",
      allow: "स्थान की अनुमति दें",
      decline: "अस्वीकार करें",
      loginTitle: "जारी रखने के लिए लॉगिन करें",
      phoneNumber: "फ़ोन नंबर",
      email: "ईमेल पता",
      enterOtp: "OTP दर्ज करें",
      verify: "सत्यापित करें",
      loginWithPhone: "फ़ोन से लॉगिन करें",
      loginWithGoogle: "Google से लॉगिन करें",
    },
    driver: {
      kyc: "KYC सत्यापन",
      fullName: "पूरा नाम",
      dob: "जन्म तिथि",
      gender: "लिंग",
      male: "पुरुष",
      female: "महिला",
      other: "अन्य",
      nationality: "राष्ट्रीयता",
      address: "आवासीय पता",
      emergencyContact: "आपातकालीन संपर्क",
      licenseNumber: "लाइसेंस नंबर",
      vehicleNumber: "वाहन पंजीकरण संख्या",
      submit: "जमा करें",
      routeManagement: "मार्ग प्रबंधन",
      from: "से",
      to: "तक",
      addStop: "स्टॉप जोड़ें",
      selectDays: "दिन चुनें",
      everyday: "हर दिन",
      startTime: "प्रारंभ समय",
      stopBetween: "क्या आप यात्रा के बीच रुकते हैं?",
      setPublic: "सार्वजनिक सेट करें",
      addMoreRoutes: "अधिक मार्ग जोड़ें",
      ecomiles: "इकोमाइल्स",
      tripsSchedule: "यात्रा अनुसूची",
    },
    passenger: {
      community: "समुदाय",
      driversNearby: "पास के ड्राइवर",
      ecomiles: "इकोमाइल्स",
      myTrips: "मेरी यात्राएं",
      trackTrip: "मेरी यात्रा ट्रैक करें",
      alert: "अलर्ट (SOS और व्हिस्पर मोड)",
      settings: "सेटिंग्स",
      profile: "प्रोफ़ाइल",
      myLocation: "मेरा स्थान",
      destination: "गंतव्य",
      filters: "फ़िल्टर",
      vehicleType: "वाहन प्रकार",
      electric: "इलेक्ट्रिक",
      regular: "नियमित",
      priceRange: "मूल्य सीमा",
      onlyFemale: "केवल महिला ड्राइवर",
      sendRequest: "अनुरोध भेजें",
      sos: "SOS",
      whisperMode: "व्हिस्पर मोड",
      trustedContacts: "विश्वसनीय संपर्क",
      addComment: "अपनी टिप्पणी जोड़ें...",
      postComment: "पोस्ट करें",
    },
    common: {
      loading: "लोड हो रहा है...",
      success: "सफलता!",
      error: "त्रुटि",
      cancel: "रद्द करें",
      confirm: "पुष्टि करें",
      close: "बंद करें",
    },
  },
  te: {
    landing: {
      headline: "స్మార్ట్‌గా ప్రయాణించండి. ఎక్కువ షేర్ చేయండి. కలిసి ఆదా చేయండి.",
      tagline: "పర్యావరణ అనుకూల కార్‌పూలింగ్ విప్లవంలో చేరండి",
      start: "ప్రారంభించండి",
    },
    roles: {
      driver: "డ్రైవర్",
      passenger: "ప్రయాణికుడు",
      selectRole: "మీ పాత్రను ఎంచుకోండి",
    },
    auth: {
      locationPermission: "సమీపంలో రైడ్‌లను కనుగొనడానికి మాకు మీ లొకేషన్ అవసరం",
      allow: "లొకేషన్‌ను అనుమతించండి",
      decline: "తిరస్కరించండి",
      loginTitle: "కొనసాగించడానికి లాగిన్ చేయండి",
      phoneNumber: "ఫోన్ నంబర్",
      email: "ఇమెయిల్ చిరునామా",
      enterOtp: "OTP నమోదు చేయండి",
      verify: "ధృవీకరించండి",
      loginWithPhone: "ఫోన్‌తో లాగిన్ చేయండి",
      loginWithGoogle: "Google‌తో లాగిన్ చేయండి",
    },
    driver: {
      kyc: "KYC ధృవీకరణ",
      fullName: "పూర్తి పేరు",
      dob: "పుట్టిన తేదీ",
      gender: "లింగం",
      male: "పురుషుడు",
      female: "స్త్రీ",
      other: "ఇతర",
      nationality: "జాతీయత",
      address: "నివాస చిరునామా",
      emergencyContact: "అత్యవసర సంప్రదింపు",
      licenseNumber: "లైసెన్స్ నంబర్",
      vehicleNumber: "వాహన రిజిస్ట్రేషన్ నంబర్",
      submit: "సమర్పించండి",
      routeManagement: "రూట్ నిర్వహణ",
      from: "నుండి",
      to: "కు",
      addStop: "స్టాప్ జోడించండి",
      selectDays: "రోజులను ఎంచుకోండి",
      everyday: "ప్రతిరోజు",
      startTime: "ప్రారంభ సమయం",
      stopBetween: "మీరు ప్రయాణం మధ్యలో ఆగుతారా?",
      setPublic: "పబ్లిక్‌గా సెట్ చేయండి",
      addMoreRoutes: "మరిన్ని రూట్లను జోడించండి",
      ecomiles: "ఎకోమైల్స్",
      tripsSchedule: "ట్రిప్‌ల షెడ్యూల్",
    },
    passenger: {
      community: "కమ్యూనిటీ",
      driversNearby: "సమీపంలో డ్రైవర్లు",
      ecomiles: "ఎకోమైల్స్",
      myTrips: "నా ట్రిప్‌లు",
      trackTrip: "నా ట్రిప్‌ను ట్రాక్ చేయండి",
      alert: "హెచ్చరిక (SOS & విస్పర్ మోడ్)",
      settings: "సెట్టింగ్‌లు",
      profile: "ప్రొఫైల్",
      myLocation: "నా లొకేషన్",
      destination: "గమ్యం",
      filters: "ఫిల్టర్‌లు",
      vehicleType: "వాహన రకం",
      electric: "ఎలక్ట్రిక్",
      regular: "రెగ్యులర్",
      priceRange: "ధర పరిధి",
      onlyFemale: "మహిళా డ్రైవర్లు మాత్రమే",
      sendRequest: "అభ్యర్థన పంపండి",
      sos: "SOS",
      whisperMode: "విస్పర్ మోడ్",
      trustedContacts: "విశ్వసనీయ పరిచయాలు",
      addComment: "మీ వ్యాఖ్యను జోడించండి...",
      postComment: "పోస్ట్ చేయండి",
    },
    common: {
      loading: "లోడ్ అవుతోంది...",
      success: "విజయం!",
      error: "లోపం",
      cancel: "రద్దు చేయండి",
      confirm: "నిర్ధారించండి",
      close: "మూసివేయండి",
    },
  },
  ta: {
    landing: {
      headline: "ஸ்மார்ட்டாக பயணம் செய்யுங்கள். அதிகம் பகிர்ந்துகொள்ளுங்கள். ஒன்றாக சேமிக்கவும்.",
      tagline: "சுற்றுச்சூழல் நட்பு கார்பூலிங் புரட்சியில் சேரவும்",
      start: "தொடங்கு",
    },
    roles: {
      driver: "ஓட்டுநர்",
      passenger: "பயணி",
      selectRole: "உங்கள் பாத்திரத்தைத் தேர்ந்தெடுக்கவும்",
    },
    auth: {
      locationPermission: "அருகிலுள்ள பயணங்களைக் கண்டறிய உங்கள் இருப்பிடம் தேவை",
      allow: "இருப்பிடத்தை அனுமதிக்கவும்",
      decline: "நிராகரிக்கவும்",
      loginTitle: "தொடர உள்நுழையவும்",
      phoneNumber: "தொலைபேசி எண்",
      email: "மின்னஞ்சல் முகவரி",
      enterOtp: "OTP உள்ளிடவும்",
      verify: "சரிபார்க்கவும்",
      loginWithPhone: "தொலைபேசியுடன் உள்நுழையவும்",
      loginWithGoogle: "Google உடன் உள்நுழையவும்",
    },
    driver: {
      kyc: "KYC சரிபார்ப்பு",
      fullName: "முழு பெயர்",
      dob: "பிறந்த தேதி",
      gender: "பாலினம்",
      male: "ஆண்",
      female: "பெண்",
      other: "மற்றவை",
      nationality: "தேசியம்",
      address: "குடியிருப்பு முகவரி",
      emergencyContact: "அவசர தொடர்பு",
      licenseNumber: "உரிமம் எண்",
      vehicleNumber: "வாகன பதிவு எண்",
      submit: "சமர்ப்பிக்கவும்",
      routeManagement: "வழி மேலாண்மை",
      from: "இருந்து",
      to: "வரை",
      addStop: "நிறுத்தம் சேர்க்கவும்",
      selectDays: "நாட்களைத் தேர்ந்தெடுக்கவும்",
      everyday: "தினமும்",
      startTime: "தொடக்க நேரம்",
      stopBetween: "பயணத்தின் இடையே நிறுத்துவீர்களா?",
      setPublic: "பொது அமை",
      addMoreRoutes: "மேலும் வழிகளைச் சேர்க்கவும்",
      ecomiles: "ஈகோமைல்ஸ்",
      tripsSchedule: "பயண அட்டவணை",
    },
    passenger: {
      community: "சமூகம்",
      driversNearby: "அருகிலுள்ள ஓட்டுநர்கள்",
      ecomiles: "ஈகோமைல்ஸ்",
      myTrips: "எனது பயணங்கள்",
      trackTrip: "எனது பயணத்தைக் கண்காணிக்கவும்",
      alert: "எச்சரிக்கை (SOS & விஸ்பர் பயன்முறை)",
      settings: "அமைப்புகள்",
      profile: "சுயவிவரம்",
      myLocation: "எனது இடம்",
      destination: "இலக்கு",
      filters: "வடிகட்டிகள்",
      vehicleType: "வாகன வகை",
      electric: "மின்சார",
      regular: "வழக்கமான",
      priceRange: "விலை வரம்பு",
      onlyFemale: "பெண் ஓட்டுநர்கள் மட்டும்",
      sendRequest: "கோரிக்கை அனுப்பவும்",
      sos: "SOS",
      whisperMode: "விஸ்பர் பயன்முறை",
      trustedContacts: "நம்பகமான தொடர்புகள்",
      addComment: "உங்கள் கருத்தைச் சேர்க்கவும்...",
      postComment: "இடுகை செய்யவும்",
    },
    common: {
      loading: "ஏற்றுகிறது...",
      success: "வெற்றி!",
      error: "பிழை",
      cancel: "ரத்து செய்",
      confirm: "உறுதிப்படுத்து",
      close: "மூடு",
    },
  },
};

// Mock data
const safetyQuotes = [
  "Don't Drink & Drive",
  "Wear Your Helmet",
  "Wear Your Seatbelt",
  "Drive Safe, Arrive Safe"
];

// Mock drivers in Visakhapatnam area
const mockDrivers = [
  {
    id: "D001",
    name: "Rajesh Kumar",
    vehicleType: "4wheeler",
    vehicleName: "Hyundai i20",
    vehicleNumber: "AP31AB1234",
    isEv: true,
    rating: 4.8,
    location: [17.6869, 83.2185], // Visakhapatnam Railway Station
    route: { from: "Visakhapatnam Railway Station", to: "Visakhapatnam Port", distance: 8.5 },
    price: 120,
    ecomiles: 1250
  },
  {
    id: "D002",
    name: "Priya Singh",
    vehicleType: "4wheeler",
    vehicleName: "Maruti Swift",
    vehicleNumber: "AP31CD5678",
    isEv: false,
    rating: 4.6,
    location: [17.7223, 83.2364], // Dwaraka Nagar
    route: { from: "Dwaraka Nagar", to: "Gajuwaka", distance: 12 },
    price: 150,
    ecomiles: 850
  },
  {
    id: "D003",
    name: "Arjun Patel",
    vehicleType: "3wheeler",
    vehicleName: "Auto Rickshaw",
    vehicleNumber: "AP31EF9012",
    isEv: true,
    rating: 4.9,
    location: [17.7301, 83.2547], // Waltair
    route: { from: "Waltair", to: "Beach Road", distance: 5 },
    price: 60,
    ecomiles: 2100
  },
  {
    id: "D004",
    name: "Lakshmi Reddy",
    vehicleType: "2wheeler",
    vehicleName: "Honda Activa",
    vehicleNumber: "AP31GH3456",
    isEv: true,
    rating: 4.7,
    location: [17.7547, 83.2183], // Gajuwaka
    route: { from: "Gajuwaka", to: "Pendurthi", distance: 8 },
    price: 80,
    ecomiles: 650
  },
  {
    id: "D005",
    name: "Vikram Sharma",
    vehicleType: "4wheeler",
    vehicleName: "Toyota Innova",
    vehicleNumber: "AP31IJ7890",
    isEv: false,
    rating: 4.5,
    location: [17.6974, 83.2858], // Visakhapatnam Port area
    route: { from: "Visakhapatnam Port", to: "Dwaraka Nagar", distance: 10 },
    price: 140,
    ecomiles: 920
  },
  {
    id: "D006",
    name: "Meera Nair",
    vehicleType: "4wheeler",
    vehicleName: "Honda City",
    vehicleNumber: "AP31KL4567",
    isEv: true,
    rating: 4.9,
    location: [17.7100, 83.2400], // Madhyampatnam
    route: { from: "Madhyampatnam", to: "Visakhapatnam Station", distance: 6 },
    price: 90,
    ecomiles: 1100
  }
];

const mockCommunityPosts = [
  {
    id: "C001",
    userName: "Amit Verma",
    message: "Heavy traffic on Beach Road today. Taking 20 mins extra. Stay safe!",
    timestamp: "2 hours ago",
    likes: 24,
    comments: 5
  },
  {
    id: "C002",
    userName: "Neha Reddy",
    message: "Earned 80 EcoMiles today! Just one more trip to redeem the 500 coupon 🎉",
    timestamp: "1 hour ago",
    likes: 18,
    comments: 3
  },
  {
    id: "C003",
    userName: "Vikram Sharma",
    message: "Looking for urgent ride from Jubilee Hills to Gachibowli. Anyone available?",
    timestamp: "30 mins ago",
    likes: 5,
    comments: 2
  },
  {
    id: "C004",
    userName: "Sanjana Iyer",
    message: "Pro tip: Book EV rides for more EcoMiles! Just saved ₹200 with my redeemed coupon.",
    timestamp: "3 hours ago",
    likes: 32,
    comments: 8
  },
  {
    id: "C005",
    userName: "Karthik Menon",
    message: "Road construction near Madhapur junction. Better to take the alternate route.",
    timestamp: "4 hours ago",
    likes: 15,
    comments: 4
  }
];

const mockCoupons = [
  { id: "CPN001", discount: 100, description: "₹100 off on next ride", ecomiles: 50 },
  { id: "CPN002", discount: 250, description: "₹250 off on next 3 rides", ecomiles: 150 },
  { id: "CPN003", discount: 500, description: "₹500 off on rides above ₹1000", ecomiles: 300 },
  { id: "CPN004", discount: 1000, description: "₹1000 off + free AC rides", ecomiles: 600 }
];

const trustedContacts = [
  { name: "Mom", phone: "+91 98765 00001", type: "family" },
  { name: "Dad", phone: "+91 98765 00002", type: "family" },
  { name: "Police Authority", phone: "100", type: "emergency" },
  { name: "Medical Emergency", phone: "102", type: "emergency" }
];

// Initialize enterprise features on load
window.addEventListener('load', () => {
  performanceMonitor.measurePageLoad();
  logger.info('Application loaded successfully');
  
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        logger.info('Service Worker registered', { scope: reg.scope });
      })
      .catch(err => {
        logger.error('Service Worker registration failed', err);
      });
  }
});

// Main App Component
function App() {
  const [page, setPage] = useState('splash');
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('en');
  const [userRole, setUserRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const t = translations[language];

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    showToast(`Switched to ${newTheme} mode`, 'success', 2000);
  };

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

  const handlePageTransition = (newPage, role = null) => {
    performanceMonitor.startMeasure('page_transition');
    analytics.trackPageView(newPage);
    logger.info('Page transition', { from: page, to: newPage });
    
    setIsLoading(true);
    setTimeout(() => {
      setPage(newPage);
      if (role) setUserRole(role);
      setIsLoading(false);
      performanceMonitor.endMeasure('page_transition');
    }, 300);
  };

  // Keyboard shortcuts
  useEffect(() => {
    keyboardNav.registerShortcut('escape', () => {
      logger.debug('ESC key pressed');
    });
  }, []);

  return (
    <div className="app">
      <a href="#main-content" className="skip-to-main">Skip to main content</a>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {!offlineManager.isOnline && (
        <div className="offline-indicator" role="alert" aria-live="polite">
          📴 You are offline. Some features may be limited.
        </div>
      )}
      
      {page !== 'splash' && (
        <>
          <div className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
          </div>
          <div className="language-selector">
            <select value={language} onChange={handleLanguageChange}>
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="te">తెలుగు</option>
              <option value="ta">தமிழ்</option>
            </select>
          </div>
        </>
      )}
      
      {page === 'splash' && (
        <SplashScreen onComplete={() => handlePageTransition('landing')} />
      )}
      
      {page === 'landing' && (
        <LandingPage t={t} onStart={() => handlePageTransition('roleSelection')} showToast={showToast} />
      )}
      
      {page === 'roleSelection' && (
        <RoleSelection t={t} onSelectRole={(role) => {
          handlePageTransition('auth', role);
          showToast(`Selected ${role} role`, 'success', 2000);
        }} />
      )}
      
      {page === 'auth' && (
        <AuthFlow 
          t={t} 
          userRole={userRole}
          locationPermission={locationPermission}
          setLocationPermission={setLocationPermission}
          showToast={showToast}
          onComplete={(user) => {
            setCurrentUser(user);
            showToast('Login successful!', 'success', 3000);
            handlePageTransition(userRole === 'driver' ? 'driverView' : 'passengerView');
          }}
        />
      )}
      
      {page === 'driverView' && (
        <DriverView t={t} user={currentUser} showToast={showToast} />
      )}
      
      {page === 'passengerView' && (
        <PassengerView t={t} user={currentUser} showToast={showToast} onNavigate={(newPage) => handlePageTransition(newPage)} />
      )}
      
      {page === 'contact' && (
        <ContactPage t={t} showToast={showToast} onBack={() => handlePageTransition('passengerView')} />
      )}
    </div>
  );
}

// Splash Screen Component
function SplashScreen({ onComplete }) {
  const [stage, setStage] = useState('title');
  
  useEffect(() => {
    // Title animation (0-2s)
    const titleTimer = setTimeout(() => {
      setStage('tagline');
    }, 2000);
    
    // Tagline animation (2-3s)
    const taglineTimer = setTimeout(() => {
      setStage('loading');
    }, 3000);
    
    // Loading animation (3-5s)
    const loadingTimer = setTimeout(() => {
      setStage('fade');
    }, 4500);
    
    // Complete and transition (5s)
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 5000);
    
    return () => {
      clearTimeout(titleTimer);
      clearTimeout(taglineTimer);
      clearTimeout(loadingTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);
  
  const renderTitle = () => {
    const letters = 'RIDE SHARE'.split('');
    return (
      <div className="splash-title">
        {letters.map((letter, index) => (
          <span 
            key={index}
            className="splash-letter"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {letter}
          </span>
        ))}
      </div>
    );
  };
  
  return (
    <div className="splash-screen" style={{ opacity: stage === 'fade' ? 0 : 1, transition: 'opacity 0.5s ease' }}>
      {renderTitle()}
      
      {(stage === 'tagline' || stage === 'loading' || stage === 'fade') && (
        <div className="splash-tagline">
          <span className="splash-tagline-line" style={{ animationDelay: '0s' }}>Ride Smart.</span>
          <span className="splash-tagline-line" style={{ animationDelay: '0.15s' }}>Share More.</span>
          <span className="splash-tagline-line" style={{ animationDelay: '0.3s' }}>Save Together.</span>
        </div>
      )}
      
      {(stage === 'loading' || stage === 'fade') && (
        <div className="splash-loading" style={{ opacity: 0, animation: 'fadeIn 0.5s ease forwards' }}>
          <div className="splash-dots">
            <div className="splash-dot"></div>
            <div className="splash-dot"></div>
            <div className="splash-dot"></div>
          </div>
          <div className="splash-subtitle">Preparing your journey...</div>
        </div>
      )}
    </div>
  );
}

// Landing Page Component
function LandingPage({ t, onStart }) {
  const [currentQuote, setCurrentQuote] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(prev => (prev + 1) % safetyQuotes.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="landing-container fade-in">
      <div className="landing-poster">
        <h1 className="landing-headline">{t.landing.headline}</h1>
        <p className="landing-tagline">{t.landing.tagline}</p>
        <div className="safety-quote">{safetyQuotes[currentQuote]}</div>
        <button className="btn btn-primary start-button" onClick={onStart}>
          {t.landing.start} →
        </button>
      </div>
    </div>
  );
}

// Role Selection Component
function RoleSelection({ t, onSelectRole }) {
  return (
    <div className="role-selection fade-in">
      <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '32px' }}>
        {t.roles.selectRole}
      </h2>
      <div className="role-cards">
        <div className="card role-card glass" onClick={() => onSelectRole('driver')}>
          <div className="role-icon">🚗</div>
          <div className="role-title">{t.roles.driver}</div>
        </div>
        <div className="card role-card glass" onClick={() => onSelectRole('passenger')}>
          <div className="role-icon">👤</div>
          <div className="role-title">{t.roles.passenger}</div>
        </div>
      </div>
    </div>
  );
}

// Auth Flow Component
function AuthFlow({ t, userRole, locationPermission, setLocationPermission, showToast, onComplete }) {
  const [step, setStep] = useState('location');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');  
  const [emailError, setEmailError] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [showDemoBadge, setShowDemoBadge] = useState(false);
  const [showDemoOtp, setShowDemoOtp] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showVerificationLink, setShowVerificationLink] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleLocationAllow = () => {
    setLocationPermission(true);
    showToast('Location permission granted', 'success', 2000);
    setTimeout(() => setStep('login'), 400);
  };

  const handleLogin = () => {
    if (!phone || phone.length < 10) {
      setPhoneError('Please enter a valid phone number');
      showToast('Invalid phone number', 'error', 3000);
      analytics.trackEvent('auth', 'login_failed', 'invalid_phone');
      logger.warn('Login failed: invalid phone number');
      return;
    }
    setPhoneError('');
    setIsLoading(true);
    setOtpSent(true);
    analytics.trackEvent('auth', 'otp_requested', phone);
    logger.info('OTP requested for phone', phone);
    
    // Generate demo OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setDemoOtp(generatedOtp);
    
    // Simulate sending OTP
    performanceMonitor.startMeasure('send_otp');
    setTimeout(() => {
      setIsLoading(false);
      performanceMonitor.endMeasure('send_otp');
      showToast('✓ OTP sent successfully', 'success', 2000);
      setStep('otp');
      analytics.trackEvent('auth', 'otp_sent', 'success');
      logger.info('OTP sent successfully');
      
      // Show demo badge after 1.5s
      setTimeout(() => {
        setShowDemoBadge(true);
      }, 1500);
      
      // Show demo OTP after 2s
      setTimeout(() => {
        setShowDemoOtp(true);
      }, 2000);
      
      // Auto-fill after 4s
      setTimeout(() => {
        setOtp(generatedOtp);
        setAutoFilled(true);
        showToast('OTP auto-filled from demo mode', 'info', 3000);
      }, 4000);
    }, 1500);
  };

  const handleVerifyOtp = () => {
    if (otp.length !== 6) {
      showToast('Please enter complete OTP', 'error', 3000);
      analytics.trackEvent('auth', 'otp_verify_failed', 'incomplete');
      return;
    }
    setIsLoading(true);
    performanceMonitor.startMeasure('verify_otp');
    analytics.trackEvent('auth', 'otp_verify_started');
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      performanceMonitor.endMeasure('verify_otp');
      showToast('✓ Phone verified successfully!', 'success', 2000);
      setStep('email');
      analytics.trackEvent('auth', 'otp_verified', 'success');
      logger.info('Phone verified successfully');
    }, 1500);
  };
  
  const handleSendVerificationEmail = () => {
    if (!email || !email.includes('@')) {
      setEmailError('Please enter a valid email address');
      showToast('Invalid email address', 'error', 3000);
      analytics.trackEvent('auth', 'email_verify_failed', 'invalid_email');
      return;
    }
    setEmailError('');
    setIsLoading(true);
    performanceMonitor.startMeasure('send_verification_email');
    analytics.trackEvent('auth', 'verification_email_requested', email);
    
    // Simulate sending verification email
    setTimeout(() => {
      setIsLoading(false);
      performanceMonitor.endMeasure('send_verification_email');
      showToast('✓ Verification email sent successfully!', 'success', 3000);
      setShowVerificationLink(true);
      analytics.trackEvent('auth', 'verification_email_sent', 'success');
      logger.info('Verification email sent to', email);
    }, 2000);
  };
  
  const handleResendEmail = () => {
    if (resendCooldown > 0) return;
    
    setResendCooldown(60);
    showToast('Verification email resent!', 'success', 2000);
    
    const interval = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  const handleMarkAsVerified = () => {
    setEmailVerified(true);
    showToast('✓ Email verified successfully!', 'success', 2000);
    analytics.trackEvent('auth', 'email_verified', 'success');
    logger.info('Email verified successfully');
    
    setTimeout(() => {
      const user = {
        id: `U${Date.now()}`,
        role: userRole,
        phone: phone,
        email: email,
        ecomiles: 0,
        verified: true,
        emailVerified: true
      };
      analytics.trackEvent('auth', 'user_registered', userRole);
      logger.info('User registration complete', user);
      onComplete(user);
    }, 1500);
  };

  return (
    <div className="auth-container fade-in">
      <div className="auth-box card glass">
        {step === 'location' && (
          <>
            <h2 className="auth-title">📍 Location Permission</h2>
            <p style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--color-text-secondary)' }}>
              {t.auth.locationPermission}
            </p>
            <button className="btn btn-primary btn-full-width" onClick={handleLocationAllow}
              style={{ marginBottom: '12px' }}>
              {t.auth.allow}
            </button>
            <button className="btn btn-secondary btn-full-width" onClick={() => setStep('login')}>
              {t.auth.decline}
            </button>
          </>
        )}
        
        {step === 'login' && (
          <>
            <h2 className="auth-title">{t.auth.loginTitle}</h2>
            <div className="form-group">
              <label className="form-label">{t.auth.phoneNumber}</label>
              <input 
                type="tel" 
                className={`form-control ${phoneError ? 'error' : ''}`}
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError('');
                }}
              />
              {phoneError && <div className="form-error">⚠ {phoneError}</div>}
            </div>
            <button 
              className="btn btn-primary btn-full-width" 
              onClick={handleLogin}
              disabled={isLoading}
              style={{ marginBottom: '12px', position: 'relative' }}
              aria-label="Login with phone">
              {isLoading ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
                  Sending OTP...
                </>
              ) : t.auth.loginWithPhone}
            </button>
            <button className="btn btn-secondary btn-full-width">
              🔐 {t.auth.loginWithGoogle}
            </button>
          </>
        )}
        
        {step === 'otp' && (
          <>
            {showDemoBadge && <div className="demo-badge">📌 Demo Mode</div>}
            
            <h2 className="auth-title">{t.auth.enterOtp}</h2>
            <p style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--color-text-secondary)' }}>
              OTP sent to {phone}
            </p>
            
            {showDemoOtp && (
              <div className="info-banner">
                <div className="info-banner-icon">ℹ️</div>
                <div className="info-banner-content">
                  <div className="info-banner-title">Demo OTP Generated</div>
                  <div className="info-banner-message">
                    Click to copy: <span className="demo-otp-display" onClick={() => {
                      navigator.clipboard.writeText(demoOtp);
                      showToast('OTP copied to clipboard', 'success', 2000);
                    }}>{demoOtp}</span>
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', marginTop: '8px', opacity: 0.8 }}>
                    OTP valid for 5 minutes
                  </div>
                </div>
              </div>
            )}
            
            <div className="form-group">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Enter 6-digit OTP"
                maxLength="6"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  setAutoFilled(false);
                }}
                style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px' }}
              />
              {autoFilled && (
                <div className="auto-fill-indicator">
                  ✓ Auto-filled from demo OTP
                </div>
              )}
            </div>
            <button 
              className="btn btn-primary btn-full-width" 
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6 || isLoading}
              aria-label="Verify OTP">
              {isLoading ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
                  Verifying...
                </>
              ) : t.auth.verify}
            </button>
          </>
        )}
        
        {step === 'email' && (
          <>
            <h2 className="auth-title">📧 Email Verification</h2>
            <p style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--color-text-secondary)' }}>
              We'll send a verification link to your email
            </p>
            
            {!showVerificationLink ? (
              <>
                <div className="form-group">
                  <label className="form-label">{t.auth.email}</label>
                  <input 
                    type="email" 
                    className={`form-control ${emailError ? 'error' : ''}`}
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError('');
                    }}
                  />
                  {emailError && <div className="form-error">⚠ {emailError}</div>}
                </div>
                <button 
                  className="btn btn-primary btn-full-width" 
                  onClick={handleSendVerificationEmail}
                  disabled={isLoading}
                  aria-label="Send verification email">
                  {isLoading ? (
                    <>
                      <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
                      Sending...
                    </>
                  ) : 'Send Verification Email'}
                </button>
              </>
            ) : (
              <>
                <div className="info-banner" style={{ background: 'var(--color-bg-3)' }}>
                  <div className="info-banner-icon">✓</div>
                  <div className="info-banner-content">
                    <div className="info-banner-title">Verification Email Sent!</div>
                    <div className="info-banner-message">
                      Check your inbox at <strong>{email}</strong>
                    </div>
                  </div>
                </div>
                
                <div className="card" style={{ marginBottom: '20px', padding: '16px', background: 'var(--color-bg-2)' }}>
                  <div style={{ fontSize: 'var(--font-size-sm)', marginBottom: '12px' }}>Mock verification link:</div>
                  <div style={{ 
                    fontFamily: 'var(--font-family-mono)', 
                    fontSize: 'var(--font-size-xs)', 
                    background: 'var(--color-secondary)',
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    wordBreak: 'break-all'
                  }}>
                    https://rideshare.app/verify?token=abc123xyz
                  </div>
                  <button 
                    className="btn btn-secondary" 
                    style={{ marginTop: '12px', width: '100%' }}
                    onClick={() => {
                      navigator.clipboard.writeText('https://rideshare.app/verify?token=abc123xyz');
                      showToast('Link copied to clipboard', 'success', 2000);
                    }}
                  >
                    📋 Copy Link
                  </button>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: '16px', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                  Didn't receive the email?
                </div>
                
                <button 
                  className="btn btn-secondary btn-full-width" 
                  onClick={handleResendEmail}
                  disabled={resendCooldown > 0}
                  style={{ marginBottom: '12px' }}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : '🔄 Resend Email'}
                </button>
                
                <button 
                  className="btn btn-secondary btn-full-width" 
                  onClick={() => {
                    setShowVerificationLink(false);
                    setEmail('');
                  }}
                  style={{ marginBottom: '12px' }}
                >
                  ✏️ Change Email
                </button>
                
                <button 
                  className="btn btn-primary btn-full-width" 
                  onClick={handleMarkAsVerified}
                >
                  ✓ Mark as Verified (Demo)
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Driver View Component
function DriverView({ t, user, showToast }) {
  const [activeTab, setActiveTab] = useState('kyc');
  const [kycData, setKycData] = useState({});
  const [routes, setRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="app-container">
      <div className="main-content" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '24px' }}>Driver Dashboard</h1>
        
        <div className="tabs">
          <button className={`tab ${activeTab === 'kyc' ? 'active' : ''}`} onClick={() => setActiveTab('kyc')}>
            {t.driver.kyc}
          </button>
          <button className={`tab ${activeTab === 'routes' ? 'active' : ''}`} onClick={() => setActiveTab('routes')}>
            {t.driver.routeManagement}
          </button>
          <button className={`tab ${activeTab === 'ecomiles' ? 'active' : ''}`} onClick={() => setActiveTab('ecomiles')}>
            {t.driver.ecomiles}
          </button>
          <button className={`tab ${activeTab === 'trips' ? 'active' : ''}`} onClick={() => setActiveTab('trips')}>
            {t.driver.tripsSchedule}
          </button>
        </div>
        
        {activeTab === 'kyc' && <KYCForm t={t} kycData={kycData} setKycData={setKycData} showToast={showToast} />}
        {activeTab === 'routes' && <RouteManagement t={t} routes={routes} setRoutes={setRoutes} showToast={showToast} />}
        {activeTab === 'ecomiles' && <EcoMilesView t={t} user={user} showToast={showToast} />}
        {activeTab === 'trips' && <TripsSchedule t={t} showToast={showToast} />}
      </div>
    </div>
  );
}

// KYC Form Component
function KYCForm({ t, kycData, setKycData, showToast }) {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field, value) => {
    setKycData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedFile(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!kycData.fullName || !kycData.license || !kycData.vehicleNumber) {
      showToast('Please fill all required fields', 'error', 3000);
      analytics.trackEvent('kyc', 'submit_failed', 'incomplete_data');
      return;
    }
    setIsSubmitting(true);
    performanceMonitor.startMeasure('submit_kyc');
    analytics.trackEvent('kyc', 'submit_started');
    
    // Simulate API call
    setTimeout(() => {
      performanceMonitor.endMeasure('submit_kyc');
      setIsSubmitting(false);
      showToast('✓ KYC submitted successfully! Verification in progress.', 'success', 4000);
      analytics.trackEvent('kyc', 'submit_success');
      logger.info('KYC submitted', kycData);
    }, 2000);
  };

  return (
    <div className="fade-in">
      <div className="card" style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '24px' }}>{t.driver.kyc}</h3>
        
        <div className="form-group">
          <label className="form-label">{t.driver.fullName}</label>
          <input 
            type="text" 
            className="form-control" 
            value={kycData.fullName || ''}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
          />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">{t.driver.dob}</label>
            <input 
              type="date" 
              className="form-control" 
              value={kycData.dob || ''}
              onChange={(e) => handleInputChange('dob', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">{t.driver.gender}</label>
            <select 
              className="form-control" 
              value={kycData.gender || ''}
              onChange={(e) => handleInputChange('gender', e.target.value)}
            >
              <option value="">{t.driver.gender}</option>
              <option value="male">{t.driver.male}</option>
              <option value="female">{t.driver.female}</option>
              <option value="other">{t.driver.other}</option>
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">{t.driver.nationality}</label>
          <input 
            type="text" 
            className="form-control" 
            value={kycData.nationality || ''}
            onChange={(e) => handleInputChange('nationality', e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">{t.driver.address}</label>
          <textarea 
            className="form-control" 
            rows="3"
            value={kycData.address || ''}
            onChange={(e) => handleInputChange('address', e.target.value)}
          ></textarea>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">{t.driver.licenseNumber}</label>
            <input 
              type="text" 
              className="form-control" 
              value={kycData.license || ''}
              onChange={(e) => handleInputChange('license', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">{t.driver.vehicleNumber}</label>
            <input 
              type="text" 
              className="form-control" 
              value={kycData.vehicleNumber || ''}
              onChange={(e) => handleInputChange('vehicleNumber', e.target.value)}
            />
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Upload Driver's License</label>
          <input 
            type="file" 
            className="form-control" 
            accept="image/*"
            onChange={handleFileUpload}
          />
          {uploadedFile && (
            <img 
              src={uploadedFile} 
              alt="License" 
              style={{ marginTop: '16px', maxWidth: '300px', borderRadius: '8px' }}
            />
          )}
        </div>
        
        <button className="btn btn-primary" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : t.driver.submit}
        </button>
      </div>
    </div>
  );
}

// ==================== GEOFENCING & LOCATION SERVICES ====================

// Visakhapatnam service area configuration
const SERVICE_AREA = {
  name: 'Visakhapatnam & Surroundings',
  center: { lat: 17.6869, lng: 83.2185 },
  radiusKm: 25
};

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Check if location is within Visakhapatnam service area
function isWithinServiceArea(latitude, longitude) {
  const distance = calculateDistance(
    SERVICE_AREA.center.lat,
    SERVICE_AREA.center.lng,
    latitude,
    longitude
  );
  return distance <= SERVICE_AREA.radiusKm;
}

// Get current location from browser
function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

// Route Management Component
function RouteManagement({ t, routes, setRoutes, showToast }) {
  const mapRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [serviceAreaCircle, setServiceAreaCircle] = useState(null);
  const [currentRoute, setCurrentRoute] = useState({
    from: '',
    to: '',
    stops: [],
    days: [],
    startTime: '',
    stopBetween: false,
    public: false,
    distance: 0,
    estimatedTime: 0
  });
  const [settingPublic, setSettingPublic] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('unknown');

  useEffect(() => {
    if (mapRef.current && !mapInstance) {
      // Center on Visakhapatnam
      const map = L.map(mapRef.current).setView([SERVICE_AREA.center.lat, SERVICE_AREA.center.lng], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);
      
      // Draw service area circle
      const circle = L.circle([SERVICE_AREA.center.lat, SERVICE_AREA.center.lng], {
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.1,
        radius: SERVICE_AREA.radiusKm * 1000 // Convert to meters
      }).addTo(map);
      circle.bindPopup(`Service Area: ${SERVICE_AREA.name}`);
      setServiceAreaCircle(circle);
      
      setMapInstance(map);
      
      // Try to get user's current location
      requestLocationPermission();
    }
  }, [mapInstance]);
  
  const requestLocationPermission = async () => {
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
      
      // Check if within service area
      const withinArea = isWithinServiceArea(location.lat, location.lng);
      setLocationStatus(withinArea ? 'inside' : 'outside');
      
      if (withinArea) {
        showToast('✓ You\'re in service area (Visakhapatnam)', 'success', 3000);
      } else {
        const distanceFromCenter = calculateDistance(
          SERVICE_AREA.center.lat,
          SERVICE_AREA.center.lng,
          location.lat,
          location.lng
        );
        showToast(`❌ Location outside service area (${distanceFromCenter.toFixed(1)} km away)`, 'error', 5000);
      }
      
      // Add user location marker
      if (mapInstance) {
        L.marker([location.lat, location.lng], {
          icon: L.divIcon({
            className: 'custom-marker',
            html: '<div style="background: #10B981; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20]
          })
        }).addTo(mapInstance).bindPopup('Your Location');
      }
      
      analytics.trackEvent('location', 'permission_granted', withinArea ? 'inside_area' : 'outside_area');
    } catch (error) {
      setLocationStatus('denied');
      showToast('Location permission denied. Enable in settings.', 'warning', 5000);
      analytics.trackEvent('location', 'permission_denied');
      logger.warn('Location permission denied', error);
    }
  };

  const handleDayToggle = (day) => {
    setCurrentRoute(prev => {
      const days = prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day];
      return { ...prev, days };
    });
  };

  const handleSetToPublic = async () => {
    // Validate route is complete
    if (!currentRoute.from || !currentRoute.to || currentRoute.days.length === 0 || !currentRoute.startTime) {
      showToast('Please complete all route details before setting to public', 'error', 3000);
      analytics.trackEvent('route', 'set_public_failed', 'incomplete_data');
      return;
    }
    
    setSettingPublic(true);
    performanceMonitor.startMeasure('set_route_public');
    
    try {
      // Get current location
      let location = userLocation;
      if (!location) {
        showToast('Getting your location...', 'info', 2000);
        location = await getCurrentLocation();
        setUserLocation(location);
      }
      
      // Check if within service area
      const withinArea = isWithinServiceArea(location.lat, location.lng);
      
      if (!withinArea) {
        const distanceFromCenter = calculateDistance(
          SERVICE_AREA.center.lat,
          SERVICE_AREA.center.lng,
          location.lat,
          location.lng
        );
        
        setSettingPublic(false);
        performanceMonitor.endMeasure('set_route_public');
        
        showToast(
          `❌ Your location is outside service area (${distanceFromCenter.toFixed(1)} km away from Visakhapatnam)`,
          'error',
          6000
        );
        
        // Show modal with error details
        setTimeout(() => {
          showToast('Service available only in Visakhapatnam & surroundings (25km radius)', 'warning', 5000);
        }, 1000);
        
        analytics.trackEvent('route', 'set_public_failed', 'outside_service_area');
        logger.warn('Route set to public failed - outside service area', { location, distanceFromCenter });
        return;
      }
      
      // Calculate route details
      const estimatedDistance = Math.random() * 15 + 5; // Mock: 5-20 km
      const estimatedTime = Math.round(estimatedDistance * 3); // Mock: ~3 min per km
      
      // Save route to public
      const publicRoute = {
        ...currentRoute,
        id: Date.now(),
        public: true,
        driverLocation: location,
        isWithinServiceArea: true,
        distance: estimatedDistance,
        estimatedTime: estimatedTime,
        createdAt: new Date().toISOString(),
        matchedPassengers: []
      };
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setRoutes(prev => [...prev, publicRoute]);
      
      performanceMonitor.endMeasure('set_route_public');
      setSettingPublic(false);
      
      // Success feedback
      showToast('✓ Route set to public!', 'success', 3000);
      setTimeout(() => {
        showToast('Route is now visible to passengers in Visakhapatnam', 'success', 4000);
      }, 500);
      
      analytics.trackEvent('route', 'set_public_success', `${currentRoute.from}-${currentRoute.to}`);
      logger.info('Route set to public successfully', publicRoute);
      
      // Reset form
      setCurrentRoute({
        from: '',
        to: '',
        stops: [],
        days: [],
        startTime: '',
        stopBetween: false,
        public: false,
        distance: 0,
        estimatedTime: 0
      });
      
    } catch (error) {
      setSettingPublic(false);
      performanceMonitor.endMeasure('set_route_public');
      
      if (error.code === 1) {
        showToast('❌ Location permission denied. Enable in settings to set route to public.', 'error', 5000);
      } else if (error.code === 2) {
        showToast('❌ Location unavailable. Check your GPS settings.', 'error', 4000);
      } else if (error.code === 3) {
        showToast('❌ Location request timeout. Try again.', 'error', 4000);
      } else {
        showToast('❌ Failed to get location. Try again.', 'error', 4000);
      }
      
      analytics.trackEvent('route', 'set_public_failed', 'location_error');
      logger.error('Location error in set to public', error);
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="fade-in">
      <div className="card" style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '24px' }}>{t.driver.routeManagement}</h3>
        
        <div ref={mapRef} className="map-container"></div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '24px' }}>
          <div className="form-group">
            <label className="form-label">{t.driver.from}</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g., Hitech City"
              value={currentRoute.from}
              onChange={(e) => setCurrentRoute(prev => ({ ...prev, from: e.target.value }))}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">{t.driver.to}</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g., KPHB"
              value={currentRoute.to}
              onChange={(e) => setCurrentRoute(prev => ({ ...prev, to: e.target.value }))}
            />
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">{t.driver.selectDays}</label>
          <div className="checkbox-group" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {days.map(day => (
              <label key={day} className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={currentRoute.days.includes(day)}
                  onChange={() => handleDayToggle(day)}
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">{t.driver.startTime}</label>
          <input 
            type="time" 
            className="form-control" 
            value={currentRoute.startTime}
            onChange={(e) => setCurrentRoute(prev => ({ ...prev, startTime: e.target.value }))}
          />
        </div>
        
        <div className="form-group">
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={currentRoute.stopBetween}
              onChange={(e) => setCurrentRoute(prev => ({ ...prev, stopBetween: e.target.checked }))}
            />
            <span>{t.driver.stopBetween}</span>
          </label>
        </div>
        
        {locationStatus === 'inside' && (
          <div className="info-banner" style={{ background: 'var(--color-bg-3)', marginBottom: '16px' }}>
            <div className="info-banner-icon">✓</div>
            <div className="info-banner-content">
              <div className="info-banner-title">You're in Service Area</div>
              <div className="info-banner-message">Visakhapatnam &amp; surroundings - Ready to set route public</div>
            </div>
          </div>
        )}
        
        {locationStatus === 'outside' && (
          <div className="info-banner" style={{ background: 'var(--color-bg-4)', marginBottom: '16px' }}>
            <div className="info-banner-icon">⚠</div>
            <div className="info-banner-content">
              <div className="info-banner-title">Outside Service Area</div>
              <div className="info-banner-message">Service available only in Visakhapatnam (25km radius)</div>
            </div>
          </div>
        )}
        
        {locationStatus === 'denied' && (
          <div className="info-banner" style={{ background: 'var(--color-bg-2)', marginBottom: '16px' }}>
            <div className="info-banner-icon">📍</div>
            <div className="info-banner-content">
              <div className="info-banner-title">Location Permission Required</div>
              <div className="info-banner-message">
                Enable location to set route to public
                <button 
                  className="btn btn-secondary" 
                  style={{ marginTop: '8px', padding: '6px 12px', fontSize: 'var(--font-size-sm)' }}
                  onClick={requestLocationPermission}
                >
                  Enable Location
                </button>
              </div>
            </div>
          </div>
        )}
        
        <button 
          className="btn btn-primary btn-full-width" 
          onClick={handleSetToPublic}
          disabled={settingPublic || locationStatus === 'denied' || locationStatus === 'outside'}
          aria-label="Set route to public"
          style={{
            fontSize: 'var(--font-size-lg)',
            padding: 'var(--space-16) var(--space-32)',
            fontWeight: 'var(--font-weight-semibold)',
            marginBottom: '16px',
            background: settingPublic ? 'var(--color-secondary)' : (locationStatus === 'inside' ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)' : 'var(--color-secondary)'),
            transform: settingPublic ? 'scale(1)' : 'scale(1)',
            transition: 'all 0.3s ease'
          }}
        >
          {settingPublic ? (
            <>
              <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '3px', marginRight: '12px' }}></span>
              Setting to Public...
            </>
          ) : currentRoute.public ? (
            <>✓ Route is Public</>
          ) : (
            <>🌍 {t.driver.setPublic}</>
          )}
        </button>
        
        {routes.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <h4 style={{ marginBottom: '16px' }}>Your Routes ({routes.length})</h4>
            {routes.map(route => (
              <div key={route.id} className="card" style={{ marginBottom: '16px', padding: '20px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--font-size-lg)', marginBottom: '8px' }}>
                      {route.from} → {route.to}
                    </div>
                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                      📅 {route.days.join(', ')} at {route.startTime}
                    </div>
                    {route.distance > 0 && (
                      <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                        📏 {route.distance.toFixed(1)} km • ⏱️ ~{route.estimatedTime} mins
                      </div>
                    )}
                  </div>
                  {route.public ? (
                    <div className="status status--success" style={{ fontSize: 'var(--font-size-xs)' }}>
                      🟢 Public
                    </div>
                  ) : (
                    <div className="status status--info" style={{ fontSize: 'var(--font-size-xs)' }}>
                      🔵 Private
                    </div>
                  )}
                </div>
                {route.public && (
                  <div style={{ marginTop: '12px', padding: '12px', background: 'var(--color-bg-3)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-success)', fontWeight: 'var(--font-weight-medium)' }}>
                      ✓ Visible to passengers in Visakhapatnam
                    </div>
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      {route.matchedPassengers?.length || 0} passengers interested
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// EcoMiles View Component
function EcoMilesView({ t, user, showToast }) {
  const userEcomiles = 450;
  const [redeeming, setRedeeming] = useState(null);

  const handleRedeem = (coupon) => {
    if (userEcomiles < coupon.ecomiles) {
      showToast('Not enough EcoMiles to redeem this coupon', 'error', 3000);
      analytics.trackEvent('ecomiles', 'redeem_failed', 'insufficient_miles');
      return;
    }
    setRedeeming(coupon.id);
    performanceMonitor.startMeasure('redeem_coupon');
    analytics.trackEvent('ecomiles', 'redeem_started', coupon.id);
    
    setTimeout(() => {
      performanceMonitor.endMeasure('redeem_coupon');
      setRedeeming(null);
      showToast(`✓ Coupon redeemed! ₹${coupon.discount} saved on your next ride!`, 'success', 4000);
      analytics.trackEvent('ecomiles', 'redeem_success', coupon.id, coupon.discount);
      logger.info('Coupon redeemed', { couponId: coupon.id, discount: coupon.discount });
    }, 1500);
  };

  return (
    <div className="fade-in">
      <div className="card" style={{ marginTop: '24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '48px', color: 'var(--color-success)', marginBottom: '8px' }}>
          {userEcomiles}
        </h2>
        <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-secondary)' }}>
          {t.driver.ecomiles}
        </p>
      </div>
      
      <h3 style={{ marginTop: '32px', marginBottom: '16px' }}>Redeem Coupons</h3>
      <div style={{ display: 'grid', gap: '16px' }}>
        {mockCoupons.map(coupon => (
          <div key={coupon.id} className="coupon-card">
            <div className="coupon-discount">₹{coupon.discount}</div>
            <div className="coupon-description">{coupon.description}</div>
            <div className="coupon-points">Required: {coupon.ecomiles} EcoMiles</div>
            <button 
              className="btn btn-secondary" 
              style={{ marginTop: '12px', background: 'rgba(255,255,255,0.2)' }}
              disabled={userEcomiles < coupon.ecomiles || redeeming === coupon.id}
              onClick={() => handleRedeem(coupon)}
              aria-label={`Redeem coupon for ${coupon.discount} rupees`}>
              {redeeming === coupon.id ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
                  Redeeming...
                </>
              ) : (userEcomiles >= coupon.ecomiles ? 'Redeem Now' : 'Earn More')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Trips Schedule Component
function TripsSchedule({ t }) {
  const trips = [
    { id: 1, route: 'Hitech City → KPHB', time: '08:00 AM', date: 'Nov 2, 2025', ecomiles: 15 },
    { id: 2, route: 'KPHB → Hitech City', time: '06:00 PM', date: 'Nov 2, 2025', ecomiles: 15 },
    { id: 3, route: 'Hitech City → KPHB', time: '08:00 AM', date: 'Nov 3, 2025', ecomiles: 15 },
  ];

  return (
    <div className="fade-in">
      <h3 style={{ marginTop: '24px', marginBottom: '16px' }}>{t.driver.tripsSchedule}</h3>
      {trips.map(trip => (
        <div key={trip.id} className="trip-card card">
          <div className="trip-details">
            <div className="trip-route">{trip.route}</div>
            <div className="trip-info">📅 {trip.date} at {trip.time}</div>
            <div className="trip-ecomiles">🌿 +{trip.ecomiles} EcoMiles</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Contact Page Component
function ContactPage({ t, showToast, onBack }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: 'support',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);
  
  const faqItems = [
    {
      id: 1,
      question: "How do I start using RideShare?",
      answer: "Sign up as a driver or passenger, complete KYC verification, and you're ready to go! Download the app and follow the onboarding."
    },
    {
      id: 2,
      question: "How are fares calculated?",
      answer: "Fares are calculated based on distance traveled and vehicle type. 2-wheeler: ₹10/km, 3-wheeler: ₹12/km, 4-wheeler: ₹15/km. Fares are split among all passengers."
    },
    {
      id: 3,
      question: "How safe is RideShare?",
      answer: "Safety is our priority. All drivers undergo KYC verification, background checks, and ratings. Passengers can track trips live and use SOS features."
    },
    {
      id: 4,
      question: "How do I earn EcoMiles?",
      answer: "Earn 1 EcoMile per km when both driver and passenger use electric vehicles. Redeem them for discounts on future rides."
    },
    {
      id: 5,
      question: "How do I contact support?",
      answer: "You can reach us via phone at +91 98765 43210, email at support@rideshare.com, or use the live chat feature available 24/7."
    }
  ];
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill all required fields', 'error', 3000);
      analytics.trackEvent('contact', 'submit_failed', 'incomplete_data');
      return;
    }
    setIsSubmitting(true);
    performanceMonitor.startMeasure('submit_contact_form');
    analytics.trackEvent('contact', 'submit_started', formData.category);
    
    setTimeout(() => {
      performanceMonitor.endMeasure('submit_contact_form');
      setIsSubmitting(false);
      showToast('✓ Message sent successfully! We\'ll get back to you soon.', 'success', 4000);
      analytics.trackEvent('contact', 'submit_success', formData.category);
      logger.info('Contact form submitted', { category: formData.category, name: formData.name });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: 'support',
        message: ''
      });
    }, 2000);
  };
  
  return (
    <div className="main-content fade-in" style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '24px' }}>
        ← Back
      </button>
      
      <div className="contact-header">
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: '16px' }}>Contact Us</h1>
        <p style={{ fontSize: 'var(--font-size-lg)', opacity: 0.9 }}>We're here to help! Reach out to us anytime.</p>
      </div>
      
      <div className="contact-cards-grid">
        <div className="card contact-info-card">
          <div className="contact-info-icon">📞</div>
          <div className="contact-info-title">Phone</div>
          <div className="contact-info-value">+91 98765 43210</div>
        </div>
        
        <div className="card contact-info-card">
          <div className="contact-info-icon">📧</div>
          <div className="contact-info-title">Email</div>
          <div className="contact-info-value">support@rideshare.com</div>
        </div>
        
        <div className="card contact-info-card">
          <div className="contact-info-icon">💬</div>
          <div className="contact-info-title">Live Chat</div>
          <div className="contact-info-value">Available 24/7</div>
        </div>
        
        <div className="card contact-info-card">
          <div className="contact-info-icon">📍</div>
          <div className="contact-info-title">Office</div>
          <div className="contact-info-value">Hytech City, Hyderabad</div>
        </div>
      </div>
      
      <div className="contact-form-section">
        <div className="card" style={{ padding: '32px' }}>
          <h2 style={{ marginBottom: '24px' }}>Send us a Message</h2>
          <form onSubmit={handleSubmit}>
            <div className="contact-form-grid">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input 
                  type="email" 
                  className="form-control"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="contact-form-grid">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input 
                  type="tel" 
                  className="form-control"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                />
              </div>
            </div>
            
            <div className="form-group contact-form-full">
              <label className="form-label">Category</label>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <label className="radio-label">
                  <input type="radio" name="category" value="support" checked={formData.category === 'support'} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  <span>Support Issue</span>
                </label>
                <label className="radio-label">
                  <input type="radio" name="category" value="partnership" checked={formData.category === 'partnership'} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  <span>Partnership</span>
                </label>
                <label className="radio-label">
                  <input type="radio" name="category" value="bug" checked={formData.category === 'bug'} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  <span>Bug Report</span>
                </label>
                <label className="radio-label">
                  <input type="radio" name="category" value="feature" checked={formData.category === 'feature'} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  <span>Feature Request</span>
                </label>
              </div>
            </div>
            
            <div className="form-group contact-form-full">
              <label className="form-label">Message *</label>
              <textarea 
                className="form-control" 
                rows="5"
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                required
              ></textarea>
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={isSubmitting} aria-label="Send message">
              {isSubmitting ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
                  Sending...
                </>
              ) : '📤 Send Message'}
            </button>
          </form>
        </div>
      </div>
      
      <div className="faq-section">
        <h2 style={{ marginBottom: '24px' }}>Frequently Asked Questions</h2>
        {faqItems.map(faq => (
          <div key={faq.id} className="faq-item">
            <button 
              className="faq-question"
              onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
            >
              <span>{faq.question}</span>
              <span>{expandedFaq === faq.id ? '−' : '+'}</span>
            </button>
            <div className={`faq-answer ${expandedFaq === faq.id ? 'open' : ''}`}>
              {faq.answer}
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '48px' }}>
        <h3 style={{ marginBottom: '24px' }}>Follow Us</h3>
        <div className="social-links">
          <a href="https://linkedin.com/company/rideshare" target="_blank" rel="noopener noreferrer" className="social-link" style={{ background: '#0077b5', color: 'white' }}>💼</a>
          <a href="https://twitter.com/rideshare" target="_blank" rel="noopener noreferrer" className="social-link" style={{ background: '#1da1f2', color: 'white' }}>🐦</a>
          <a href="https://facebook.com/rideshare" target="_blank" rel="noopener noreferrer" className="social-link" style={{ background: '#1877f2', color: 'white' }}>📘</a>
          <a href="https://instagram.com/rideshare" target="_blank" rel="noopener noreferrer" className="social-link" style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', color: 'white' }}>📷</a>
        </div>
      </div>
    </div>
  );
}

// Passenger View Component
function PassengerView({ t, user, showToast, onNavigate }) {
  const [activeSection, setActiveSection] = useState('community');

  return (
    <div className="app-container">
      <div className="sidebar">
        <h2 style={{ marginBottom: '24px' }}>RideShare</h2>
        <div className="sidebar-link" onClick={() => setActiveSection('community')}>
          💬 {t.passenger.community}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('drivers')}>
          🚗 {t.passenger.driversNearby}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('ecomiles')}>
          🌿 {t.passenger.ecomiles}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('trips')}>
          📋 {t.passenger.myTrips}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('track')}>
          📍 {t.passenger.trackTrip}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('alert')}>
          🚨 {t.passenger.alert}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('settings')}>
          ⚙️ {t.passenger.settings}
        </div>
        <div className="sidebar-link" onClick={() => setActiveSection('profile')}>
          👤 {t.passenger.profile}
        </div>
        <div className="sidebar-link" onClick={() => onNavigate('contact')}>
          📞 Contact Us
        </div>
      </div>
      
      <div className="main-content">
        <div id="main-content" role="main">
        {activeSection === 'community' && <CommunitySection t={t} showToast={showToast} />}
        {activeSection === 'drivers' && <DriversNearbySection t={t} user={user} showToast={showToast} />}
        {activeSection === 'ecomiles' && <EcoMilesView t={t} user={user} showToast={showToast} />}
        {activeSection === 'trips' && <MyTripsSection t={t} showToast={showToast} />}
        {activeSection === 'track' && <TrackTripSection t={t} showToast={showToast} />}
        {activeSection === 'alert' && <AlertSection t={t} showToast={showToast} />}
        {activeSection === 'settings' && <SettingsSection t={t} showToast={showToast} />}
        {activeSection === 'profile' && <ProfileSection t={t} user={user} showToast={showToast} />}
        </div>
      </div>
    </div>
  );
}

// Community Section with Real-Time Chat
function CommunitySection({ t, showToast }) {
  const [posts, setPosts] = useState(mockCommunityPosts);
  const [newComment, setNewComment] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const chatEndRef = useRef(null);
  
  const potentialMessages = [
    { userName: "Rahul Mehta", message: "Traffic is smooth on ORR today! 🚗", category: "traffic" },
    { userName: "Sneha Kapoor", message: "Just saved ₹150 with EcoMiles! Love this app 💚", category: "ecomiles" },
    { userName: "Amit Verma", message: "Looking for carpool from Kondapur to Gachibowli, 6 PM", category: "ride_request" },
    { userName: "Pooja Sharma", message: "Heavy rain expected. Drive safe everyone! ☔", category: "general" },
    { userName: "Karthik Reddy", message: "Accident near Hitec City signal. Avoid the route.", category: "traffic" },
    { userName: "Divya Nair", message: "My EV ride today earned me 25 EcoMiles! ⚡", category: "ecomiles" },
    { userName: "Suresh Kumar", message: "Anyone going to KPHB right now?", category: "ride_request" },
    { userName: "Priya Lakshmi", message: "Just crossed 500 EcoMiles milestone! 🎉", category: "ecomiles" },
  ];
  
  useEffect(() => {
    // Simulate real-time messages
    const messageInterval = setInterval(() => {
      const randomMessage = potentialMessages[Math.floor(Math.random() * potentialMessages.length)];
      
      // Show typing indicator
      setTypingUser(randomMessage.userName);
      
      setTimeout(() => {
        setTypingUser(null);
        const newPost = {
          id: `C${Date.now()}`,
          userName: randomMessage.userName,
          message: randomMessage.message,
          timestamp: 'Just now',
          likes: Math.floor(Math.random() * 20),
          comments: Math.floor(Math.random() * 5)
        };
        setPosts(prev => [newPost, ...prev]);
        showToast(`New message from ${randomMessage.userName}`, 'info', 2000);
      }, 2000);
    }, Math.random() * 2000 + 3000); // Random interval 3-5 seconds
    
    return () => clearInterval(messageInterval);
  }, []);
  
  useEffect(() => {
    // Auto-scroll to latest message
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [posts]);

  const handlePostComment = () => {
    if (!newComment.trim()) {
      showToast('Please write something', 'error', 2000);
      analytics.trackEvent('community', 'post_failed', 'empty_comment');
      return;
    }
    setIsPosting(true);
    performanceMonitor.startMeasure('post_comment');
    analytics.trackEvent('community', 'post_started');
    
    setTimeout(() => {
      performanceMonitor.endMeasure('post_comment');
      const newPost = {
        id: `C${Date.now()}`,
        userName: 'You',
        message: newComment,
        timestamp: 'Just now',
        likes: 0,
        comments: 0
      };
      setPosts(prev => [newPost, ...prev]);
      setNewComment('');
      setIsPosting(false);
      showToast('✓ Post shared with community!', 'success', 2000);
      analytics.trackEvent('community', 'post_success');
      logger.info('Community post created');
    }, 800);
  };

  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.community}</h2>
      
      <div className="card" style={{ marginBottom: '24px' }}>
        <textarea 
          className="form-control" 
          placeholder={t.passenger.addComment}
          rows="3"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        ></textarea>
        <button 
          className="btn btn-primary" 
          style={{ marginTop: '12px' }}
          onClick={handlePostComment}
          disabled={isPosting}
          aria-label="Post comment to community">
          {isPosting ? (
            <>
              <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '8px' }}></span>
              Posting...
            </>
          ) : t.passenger.postComment}
        </button>
      </div>
      
      {typingUser && (
        <div className="community-post" style={{ background: 'var(--color-bg-2)' }}>
          <div className="post-header">
            <div className="post-avatar">{typingUser[0]}</div>
            <div className="post-author">
              <div className="post-name">{typingUser}</div>
            </div>
          </div>
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <span style={{ marginLeft: '8px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              is typing...
            </span>
          </div>
        </div>
      )}
      
      {posts.map((post, index) => (
        <div key={post.id} className="community-post chat-message" style={{ animationDelay: `${index * 0.05}s` }}>
          <div className="post-header">
            <div className="post-avatar">{post.userName[0]}</div>
            <div className="post-author">
              <div className="post-name">{post.userName}</div>
              <div className="post-time">{post.timestamp}</div>
            </div>
          </div>
          <div className="post-message">{post.message}</div>
          <div className="post-actions">
            <span style={{ cursor: 'pointer' }} onClick={() => {
              setPosts(prev => prev.map(p => 
                p.id === post.id ? { ...p, likes: p.likes + 1 } : p
              ));
            }}>👍 {post.likes} likes</span>
            <span>💬 {post.comments} comments</span>
          </div>
        </div>
      ))}
      <div ref={chatEndRef} />
    </div>
  );
}

// Drivers Nearby Section with Location-Based Discovery
function DriversNearbySection({ t, user, showToast }) {
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(true);
  const mapRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [serviceAreaCircle, setServiceAreaCircle] = useState(null);
  const [passengerLocation, setPassengerLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('loading');
  const [filters, setFilters] = useState({
    vehicleType: 'any',
    isEv: null,
    priceRange: null,
    onlyFemale: false
  });
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  useEffect(() => {
    if (mapRef.current && !mapInstance) {
      // Center on Visakhapatnam
      const map = L.map(mapRef.current).setView([SERVICE_AREA.center.lat, SERVICE_AREA.center.lng], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);
      
      // Draw service area circle
      const circle = L.circle([SERVICE_AREA.center.lat, SERVICE_AREA.center.lng], {
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.1,
        radius: SERVICE_AREA.radiusKm * 1000
      }).addTo(map);
      circle.bindPopup(`Service Area: ${SERVICE_AREA.name}`);
      setServiceAreaCircle(circle);
      
      setMapInstance(map);
      
      // Get passenger location
      getPassengerLocationAndDrivers();
    }
  }, [mapInstance]);
  
  const getPassengerLocationAndDrivers = async () => {
    setIsLoadingDrivers(true);
    try {
      const location = await getCurrentLocation();
      setPassengerLocation(location);
      
      // Check if within service area
      const withinArea = isWithinServiceArea(location.lat, location.lng);
      setLocationStatus(withinArea ? 'inside' : 'outside');
      
      if (withinArea) {
        showToast('✓ You\'re in service area - Finding rides near you', 'success', 3000);
        
        // Add passenger location marker
        if (mapInstance) {
          L.marker([location.lat, location.lng], {
            icon: L.divIcon({
              className: 'custom-marker',
              html: '<div style="background: #8B5CF6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
              iconSize: [24, 24]
            })
          }).addTo(mapInstance).bindPopup('You are here').openPopup();
        }
        
        // Filter drivers within service area and calculate distances
        const driversWithDistance = mockDrivers
          .filter(driver => isWithinServiceArea(driver.location[0], driver.location[1]))
          .map(driver => {
            const distance = calculateDistance(
              location.lat,
              location.lng,
              driver.location[0],
              driver.location[1]
            );
            return { ...driver, distanceFromPassenger: distance };
          })
          .sort((a, b) => a.distanceFromPassenger - b.distanceFromPassenger);
        
        setAvailableDrivers(driversWithDistance);
        setFilteredDrivers(driversWithDistance);
        
        // Add driver markers
        if (mapInstance) {
          driversWithDistance.forEach(driver => {
            const marker = L.marker(driver.location, {
              icon: L.divIcon({
                className: 'custom-marker',
                html: '<div style="background: #10B981; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 12px;">🚗</div>',
                iconSize: [20, 20]
              })
            }).addTo(mapInstance);
            marker.bindPopup(`<strong>${driver.name}</strong><br>${driver.vehicleName}<br>${driver.distanceFromPassenger.toFixed(1)} km away`);
          });
        }
        
        analytics.trackEvent('passenger', 'location_verified', 'inside_area');
      } else {
        const distanceFromCenter = calculateDistance(
          SERVICE_AREA.center.lat,
          SERVICE_AREA.center.lng,
          location.lat,
          location.lng
        );
        setLocationStatus('outside');
        showToast(`📍 Service not available in your area (${distanceFromCenter.toFixed(1)} km from Visakhapatnam)`, 'warning', 5000);
        setAvailableDrivers([]);
        setFilteredDrivers([]);
        analytics.trackEvent('passenger', 'location_verified', 'outside_area');
      }
      
      setIsLoadingDrivers(false);
    } catch (error) {
      setLocationStatus('denied');
      setIsLoadingDrivers(false);
      showToast('📍 Enable location to find rides near you', 'warning', 5000);
      analytics.trackEvent('passenger', 'location_permission_denied');
      logger.warn('Passenger location permission denied', error);
    }
  };

  useEffect(() => {
    let filtered = availableDrivers;
    
    if (filters.vehicleType !== 'any') {
      filtered = filtered.filter(d => d.vehicleType === filters.vehicleType);
    }
    
    if (filters.isEv !== null) {
      filtered = filtered.filter(d => d.isEv === filters.isEv);
    }
    
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(d => {
        if (max) return d.price >= min && d.price <= max;
        return d.price >= min;
      });
    }
    
    setFilteredDrivers(filtered);
  }, [filters]);

  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.driversNearby}</h2>
      
      {locationStatus === 'inside' && passengerLocation && (
        <div className="info-banner" style={{ background: 'var(--color-bg-3)', marginBottom: '20px' }}>
          <div className="info-banner-icon">✓</div>
          <div className="info-banner-content">
            <div className="info-banner-title">Available Rides Near You</div>
            <div className="info-banner-message">
              Found {availableDrivers.length} drivers in Visakhapatnam area
            </div>
          </div>
        </div>
      )}
      
      {locationStatus === 'outside' && (
        <div className="info-banner" style={{ background: 'var(--color-bg-4)', marginBottom: '20px' }}>
          <div className="info-banner-icon">⚠</div>
          <div className="info-banner-content">
            <div className="info-banner-title">Service Not Available</div>
            <div className="info-banner-message">
              RideShare is currently available only in Visakhapatnam &amp; surroundings (25km radius)
            </div>
          </div>
        </div>
      )}
      
      {locationStatus === 'denied' && (
        <div className="info-banner" style={{ background: 'var(--color-bg-2)', marginBottom: '20px' }}>
          <div className="info-banner-icon">📍</div>
          <div className="info-banner-content">
            <div className="info-banner-title">Location Permission Required</div>
            <div className="info-banner-message">
              Enable location to find rides near you
              <button 
                className="btn btn-secondary" 
                style={{ marginTop: '8px', padding: '6px 12px', fontSize: 'var(--font-size-sm)' }}
                onClick={getPassengerLocationAndDrivers}
              >
                Enable Location
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <input 
          type="text" 
          className="form-control" 
          placeholder={t.passenger.myLocation}
        />
        <input 
          type="text" 
          className="form-control" 
          placeholder={t.passenger.destination}
        />
      </div>
      
      <div ref={mapRef} className="map-container"></div>
      
      <div className="filter-panel">
        <h3 style={{ marginBottom: '16px' }}>{t.passenger.filters}</h3>
        
        <div className="filter-group">
          <label className="filter-label">{t.passenger.vehicleType}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input 
                type="radio" 
                name="vehicleType" 
                checked={filters.vehicleType === 'any'}
                onChange={() => setFilters(prev => ({ ...prev, vehicleType: 'any' }))}
              />
              <span>Any Vehicle</span>
            </label>
            <label className="radio-label">
              <input 
                type="radio" 
                name="vehicleType" 
                checked={filters.vehicleType === '2wheeler'}
                onChange={() => setFilters(prev => ({ ...prev, vehicleType: '2wheeler' }))}
              />
              <span>🏍️ 2-Wheeler</span>
            </label>
            <label className="radio-label">
              <input 
                type="radio" 
                name="vehicleType" 
                checked={filters.vehicleType === '3wheeler'}
                onChange={() => setFilters(prev => ({ ...prev, vehicleType: '3wheeler' }))}
              />
              <span>🚕 3-Wheeler</span>
            </label>
            <label className="radio-label">
              <input 
                type="radio" 
                name="vehicleType" 
                checked={filters.vehicleType === '4wheeler'}
                onChange={() => setFilters(prev => ({ ...prev, vehicleType: '4wheeler' }))}
              />
              <span>🚗 4-Wheeler</span>
            </label>
          </div>
        </div>
        
        <div className="filter-group">
          <label className="filter-label">Vehicle Power</label>
          <div className="radio-group">
            <label className="radio-label">
              <input 
                type="radio" 
                name="evType" 
                checked={filters.isEv === null}
                onChange={() => setFilters(prev => ({ ...prev, isEv: null }))}
              />
              <span>Any</span>
            </label>
            <label className="radio-label">
              <input 
                type="radio" 
                name="evType" 
                checked={filters.isEv === true}
                onChange={() => setFilters(prev => ({ ...prev, isEv: true }))}
              />
              <span>⚡ {t.passenger.electric}</span>
            </label>
            <label className="radio-label">
              <input 
                type="radio" 
                name="evType" 
                checked={filters.isEv === false}
                onChange={() => setFilters(prev => ({ ...prev, isEv: false }))}
              />
              <span>⛽ {t.passenger.regular}</span>
            </label>
          </div>
        </div>
        
        <div className="filter-group">
          <label className="filter-label">{t.passenger.priceRange}</label>
          <select 
            className="form-control" 
            value={filters.priceRange || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, priceRange: e.target.value }))}
          >
            <option value="">All Prices</option>
            <option value="0-50">₹0 - ₹50</option>
            <option value="50-100">₹50 - ₹100</option>
            <option value="100-150">₹100 - ₹150</option>
            <option value="150-">₹150+</option>
          </select>
        </div>
      </div>
      
      <h3 style={{ marginTop: '32px', marginBottom: '16px' }}>
        {locationStatus === 'inside' ? 'Available Drivers' : 'Drivers'} ({filteredDrivers.length})
      </h3>
      {isLoadingDrivers ? (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      ) : filteredDrivers.length === 0 && locationStatus === 'inside' ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚗</div>
          <h3 style={{ marginBottom: '12px' }}>No drivers available right now</h3>
          <p style={{ color: 'var(--color-text-secondary)' }}>Try adjusting your filters or check back later</p>
        </div>
      ) : filteredDrivers.length === 0 && locationStatus === 'outside' ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📍</div>
          <h3 style={{ marginBottom: '12px' }}>Service Not Available</h3>
          <p style={{ color: 'var(--color-text-secondary)' }}>Please move to Visakhapatnam area to use RideShare</p>
        </div>
      ) : filteredDrivers.map(driver => (
        <div key={driver.id} className="driver-card card">
          <div className="driver-info">
            <div className="driver-name">{driver.name}</div>
            <div className="driver-rating">⭐ {driver.rating}</div>
            <div className="driver-vehicle">
              {driver.vehicleName} • {driver.vehicleNumber}
              {driver.isEv && ' ⚡'}
            </div>
            <div style={{ marginTop: '8px', color: 'var(--color-text-secondary)' }}>
              {driver.route.from} → {driver.route.to} • {driver.route.distance} km
            </div>
            {driver.distanceFromPassenger !== undefined && (
              <div style={{ marginTop: '8px', color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>
                📍 {driver.distanceFromPassenger.toFixed(1)} km away from you
              </div>
            )}
            <div style={{ marginTop: '8px', fontWeight: 'var(--font-weight-semibold)' }}>
              ₹{driver.price}
            </div>
            {filters.isEv && driver.isEv && (
              <div className="ecomiles-badge" style={{ marginTop: '8px' }}>
                +{driver.route.distance} EcoMiles
              </div>
            )}
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => {
              if (locationStatus === 'inside') {
                showToast(`✓ Request sent to ${driver.name}`, 'success', 3000);
                setTimeout(() => {
                  showToast(`Driver is ${driver.distanceFromPassenger?.toFixed(1)} km away. ETA: ${Math.round(driver.distanceFromPassenger * 2)} mins`, 'info', 4000);
                }, 1000);
                analytics.trackEvent('ride', 'request_sent', driver.id);
                logger.info('Ride request sent', { driverId: driver.id, driverName: driver.name, distance: driver.distanceFromPassenger });
              } else {
                showToast('Service not available in your area', 'error', 3000);
              }
            }}
            disabled={locationStatus !== 'inside'}
            aria-label={`Send ride request to ${driver.name}`}>
            {t.passenger.sendRequest}
          </button>
        </div>
      ))}
    </div>
  );
}

// My Trips Section
function MyTripsSection({ t }) {
  const trips = [
    { 
      id: 1, 
      date: 'Oct 28, 2025', 
      route: 'Hitech City → KPHB', 
      driver: 'Rajesh Kumar',
      distance: 15,
      fare: 180,
      ecomiles: 15
    },
    { 
      id: 2, 
      date: 'Oct 25, 2025', 
      route: 'Secunderabad → Gachibowli', 
      driver: 'Priya Singh',
      distance: 18,
      fare: 220,
      ecomiles: 0
    },
    { 
      id: 3, 
      date: 'Oct 22, 2025', 
      route: 'Banjara Hills → Jubilee Hills', 
      driver: 'Arjun Patel',
      distance: 5,
      fare: 60,
      ecomiles: 5
    },
  ];

  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.myTrips}</h2>
      {trips.map(trip => (
        <div key={trip.id} className="trip-card card">
          <div className="trip-details">
            <div className="trip-route">{trip.route}</div>
            <div className="trip-info">👤 Driver: {trip.driver}</div>
            <div className="trip-info">📅 {trip.date}</div>
            <div className="trip-info">📏 {trip.distance} km • ₹{trip.fare}</div>
            {trip.ecomiles > 0 && (
              <div className="trip-ecomiles">🌿 +{trip.ecomiles} EcoMiles earned</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Track Trip Section
function TrackTripSection({ t }) {
  const mapRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [driverPosition, setDriverPosition] = useState([17.4399, 78.4983]);

  useEffect(() => {
    if (mapRef.current && !mapInstance) {
      const map = L.map(mapRef.current).setView([17.4399, 78.4983], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);
      
      const userMarker = L.marker([17.4399, 78.4983]).addTo(map)
        .bindPopup('Your Location');
      
      const driverMarker = L.marker(driverPosition).addTo(map)
        .bindPopup('Driver Location');
      
      // Simulate driver movement
      const interval = setInterval(() => {
        setDriverPosition(prev => [
          prev[0] + (Math.random() - 0.5) * 0.001,
          prev[1] + (Math.random() - 0.5) * 0.001
        ]);
      }, 2000);
      
      setMapInstance(map);
      
      return () => clearInterval(interval);
    }
  }, [mapInstance]);

  useEffect(() => {
    if (mapInstance && driverPosition) {
      // Update driver marker position
      mapInstance.eachLayer(layer => {
        if (layer instanceof L.Marker && layer.getPopup()?.getContent() === 'Driver Location') {
          layer.setLatLng(driverPosition);
        }
      });
    }
  }, [driverPosition, mapInstance]);

  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.trackTrip}</h2>
      
      <div className="card" style={{ marginBottom: '24px', padding: '20px' }}>
        <h3 style={{ marginBottom: '16px' }}>Current Trip</h3>
        <div style={{ marginBottom: '8px' }}>🚗 Driver: Rajesh Kumar</div>
        <div style={{ marginBottom: '8px' }}>📍 Route: Hitech City → KPHB</div>
        <div style={{ marginBottom: '8px' }}>⏱️ ETA: 15 minutes</div>
        <div style={{ marginBottom: '8px' }}>🏃 Current Speed: 45 km/h</div>
        <div className="ecomiles-badge" style={{ marginTop: '12px' }}>+15 EcoMiles</div>
      </div>
      
      <div ref={mapRef} className="map-container" style={{ height: '500px' }}></div>
    </div>
  );
}

// Alert Section (SOS & Whisper Mode)
function AlertSection({ t }) {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [whisperActive, setWhisperActive] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState([0, 1, 2, 3]);

  const handleSOS = () => {
    setSosTriggered(true);
    analytics.trackEvent('safety', 'sos_triggered', 'emergency');
    logger.error('SOS ALERT TRIGGERED', { timestamp: Date.now() });
    setTimeout(() => setSosTriggered(false), 5000);
  };

  const toggleContact = (index) => {
    setSelectedContacts(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px', color: 'var(--color-error)' }}>
        {t.passenger.alert}
      </h2>
      
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <button 
          className="btn btn-danger sos-button"
          onClick={handleSOS}
        >
          {t.passenger.sos}
        </button>
        {sosTriggered && (
          <div className="card" style={{ marginTop: '24px', padding: '24px', background: 'var(--color-bg-4)' }}>
            <h3 style={{ color: 'var(--color-error)', marginBottom: '16px' }}>🚨 SOS Alert Sent!</h3>
            <p>Emergency alerts have been sent to {selectedContacts.length} contacts.</p>
          </div>
        )}
      </div>
      
      <div className="card" style={{ marginBottom: '32px', padding: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>{t.passenger.whisperMode}</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
          Whisper your emergency phrase to activate silent alert
        </p>
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <div 
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: whisperActive ? 'var(--color-error)' : 'var(--color-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '40px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onClick={() => setWhisperActive(!whisperActive)}
          >
            🎤
          </div>
        </div>
        {whisperActive && (
          <div style={{ textAlign: 'center', color: 'var(--color-error)' }}>
            Listening...
          </div>
        )}
      </div>
      
      <h3 style={{ marginBottom: '16px' }}>{t.passenger.trustedContacts}</h3>
      {trustedContacts.map((contact, index) => (
        <div key={index} className="contact-item">
          <div className="contact-icon">
            {contact.type === 'family' ? '👨' : '🚨'}
          </div>
          <div className="contact-info">
            <div className="contact-name">{contact.name}</div>
            <div className="contact-phone">{contact.phone}</div>
          </div>
          <input 
            type="checkbox"
            checked={selectedContacts.includes(index)}
            onChange={() => toggleContact(index)}
          />
          {sosTriggered && selectedContacts.includes(index) && (
            <div className="contact-check">✓</div>
          )}
        </div>
      ))}
    </div>
  );
}

// Settings Section
function SettingsSection({ t }) {
  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.settings}</h2>
      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>App Settings</h3>
        <div style={{ marginBottom: '16px' }}>
          <label className="checkbox-label">
            <input type="checkbox" defaultChecked />
            <span>Enable notifications</span>
          </label>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="checkbox-label">
            <input type="checkbox" defaultChecked />
            <span>Location tracking</span>
          </label>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="checkbox-label">
            <input type="checkbox" />
            <span>Share trip details with contacts</span>
          </label>
        </div>
      </div>
    </div>
  );
}

// Profile Section
function ProfileSection({ t, user }) {
  return (
    <div className="fade-in">
      <h2 style={{ marginBottom: '24px' }}>{t.passenger.profile}</h2>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '48px',
            color: 'white',
            marginBottom: '16px'
          }}>
            👤
          </div>
          <h3>User Profile</h3>
          {user?.emailVerified && (
            <div className="verification-status verified" style={{ marginTop: '12px' }}>
              ✓ Email Verified
            </div>
          )}
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="form-label">Name</label>
          <input type="text" className="form-control" defaultValue="Shreya Sharma" />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="form-label">Phone</label>
          <input type="tel" className="form-control" defaultValue={user?.phone || '+91 98765 43210'} />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="form-label">Email</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input type="email" className="form-control" defaultValue={user?.email || 'shreya@email.com'} style={{ flex: 1 }} />
            {user?.emailVerified ? (
              <span style={{ color: 'var(--color-success)', fontSize: '20px' }}>✓</span>
            ) : (
              <button className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }}>Verify</button>
            )}
          </div>
        </div>
        <button className="btn btn-primary">Update Profile</button>
      </div>
    </div>
  );
}

// Render the app
ReactDOM.render(<App />, document.getElementById('root'));