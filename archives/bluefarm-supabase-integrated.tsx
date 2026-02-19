import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Home, Activity, TrendingUp, Settings, MapPin, Phone, Navigation } from 'lucide-react';

// ============================================
// SUPABASE CONFIGURATION
// ============================================
// Replace these with your actual Supabase credentials
const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // e.g., https://xxxxx.supabase.co
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'; // Get from Supabase Dashboard > Settings > API

// ============================================
// SUPABASE API FUNCTIONS (No external library needed!)
// ============================================

class SupabaseClient {
  constructor(url, key) {
    this.url = url;
    this.key = key;
    this.authToken = localStorage.getItem('supabase_auth_token');
  }

  // Helper to make API calls
  async request(endpoint, options = {}) {
    const headers = {
      'apikey': this.key,
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.url}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    
    if (!response.ok) {
      return { data: null, error: data };
    }

    return { data, error: null };
  }

  // Authentication
  async signInWithGoogle() {
    // Redirect to Google OAuth
    window.location.href = `${this.url}/auth/v1/authorize?provider=google&redirect_to=${window.location.origin}`;
  }

  async signInWithPhone(phone) {
    const { data, error } = await this.request('/auth/v1/otp', {
      method: 'POST',
      body: JSON.stringify({ phone })
    });
    return { data, error };
  }

  async verifyOTP(phone, token) {
    const { data, error } = await this.request('/auth/v1/verify', {
      method: 'POST',
      body: JSON.stringify({
        phone,
        token,
        type: 'sms'
      })
    });

    if (data?.access_token) {
      this.authToken = data.access_token;
      localStorage.setItem('supabase_auth_token', data.access_token);
    }

    return { data, error };
  }

  async signOut() {
    localStorage.removeItem('supabase_auth_token');
    this.authToken = null;
  }

  // Database Operations
  async from(table) {
    return new TableQuery(this, table);
  }

  // Get latest sensor data
  async getLatestSensorData(deviceId) {
    const { data, error } = await this.request(
      `/rest/v1/sensor_readings?device_id=eq.${deviceId}&order=timestamp.desc&limit=1`,
      { method: 'GET' }
    );

    if (error) return { data: null, error };
    return { data: data?.[0] || null, error: null };
  }

  // Save farmer profile
  async saveFarmerProfile(userId, profileData) {
    const { data, error } = await this.request('/rest/v1/farmer_profiles', {
      method: 'POST',
      headers: {
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        user_id: userId,
        ...profileData,
        updated_at: new Date().toISOString()
      })
    });

    return { data, error };
  }
}

class TableQuery {
  constructor(client, table) {
    this.client = client;
    this.table = table;
    this.filters = [];
  }

  select(columns = '*') {
    this.columns = columns;
    return this;
  }

  eq(column, value) {
    this.filters.push(`${column}=eq.${value}`);
    return this;
  }

  async execute() {
    const queryParams = this.filters.join('&');
    const endpoint = `/rest/v1/${this.table}?${queryParams}`;
    return await this.client.request(endpoint, { method: 'GET' });
  }
}

// Initialize Supabase client
const supabase = new SupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================
// HELPER FUNCTIONS
// ============================================

const pincodeToLocation = (pincode) => {
  const firstThree = parseInt(pincode.substring(0, 3));
  
  if (firstThree >= 400 && firstThree <= 444) {
    return { state: 'Maharashtra', region: 'Mumbai/Pune/Nagpur' };
  } else if (firstThree >= 500 && firstThree <= 535) {
    return { state: 'Andhra Pradesh', region: 'Hyderabad/Vijayawada' };
  } else if (firstThree >= 700 && firstThree <= 743) {
    return { state: 'West Bengal', region: 'Kolkata/Howrah' };
  } else if (firstThree >= 490 && firstThree <= 497) {
    return { state: 'Chhattisgarh', region: 'Raipur/Bilaspur' };
  }
  
  return null;
};

// ============================================
// TRANSLATIONS
// ============================================

const translations = {
  en: {
    tagline: "Watching farms with you, for you",
    chooseLanguage: "Choose your language",
    continue: "Continue",
    continueWithGoogle: "Continue with Google",
    continueWithPhone: "Continue with Phone",
    enterPhone: "Enter Phone Number (+91XXXXXXXXXX)",
    enterOTP: "Enter 6-digit OTP",
    sendOTP: "Send OTP",
    verify: "Verify OTP",
    firstTime: "First time?",
    signUpNow: "Sign up now!",
    tellUsAbout: "Tell us about your farm",
    helpYouMonitor: "We'll help you monitor it better",
    farmerName: "Farmer Name",
    phoneNumber: "Phone Number",
    pinCode: "PIN Code",
    state: "State",
    region: "Region",
    address: "Address (Village/Area)",
    pondType: "Pond Type",
    numberOfPonds: "Number of Ponds",
    primaryFish: "Primary Fish Type",
    otherFish: "Other Fish Species (comma separated)",
    nextStep: "Next Step",
    saveProfile: "Save Profile",
    concrete: "Concrete",
    earthen: "Earthen",
    tank: "Tank",
    detectingLocation: "Detecting location...",
    locationDetected: "Location detected automatically",
    invalidPinCode: "Please enter a valid 6-digit PIN code",
    connectDevice: "Connect your monitoring device",
    trackRealTime: "This helps us track water quality in real-time",
    scanQR: "Scan QR Code",
    skipForNow: "Skip for now",
    blueFarm: "BlueFarm",
    intelligenceBeneath: "Intelligence beneath the surface",
    live: "Live",
    liveParameters: "Live Parameters",
    trends: "Trends",
    home: "Home",
    diseases: "Diseases",
    market: "Market",
    settings: "Settings",
    phLevel: "pH Level",
    temperature: "Temperature",
    dissolvedOxygen: "Dissolved Oxygen",
    turbidity: "Turbidity",
    ammonia: "Ammonia",
    waterLevel: "Water Level",
    normal: "Normal",
    warning: "Warning",
    logout: "Logout",
    configureSupabase: "⚠️ Configure Supabase URL and Key above",
    testMode: "Currently in TEST MODE - Configure Supabase for real data"
  },
  hi: {
    tagline: "आपके खेतों की देखभाल, आपके साथ",
    chooseLanguage: "अपनी भाषा चुनें",
    continue: "जारी रखें",
    continueWithGoogle: "Google के साथ जारी रखें",
    continueWithPhone: "फ़ोन के साथ जारी रखें",
    enterPhone: "फ़ोन नंबर दर्ज करें (+91XXXXXXXXXX)",
    enterOTP: "6-अंकीय OTP दर्ज करें",
    sendOTP: "OTP भेजें",
    verify: "OTP सत्यापित करें",
    firstTime: "पहली बार?",
    signUpNow: "अभी साइन अप करें!",
    tellUsAbout: "अपने फार्म के बारे में बताएं",
    helpYouMonitor: "हम आपकी बेहतर निगरानी में मदद करेंगे",
    farmerName: "किसान का नाम",
    phoneNumber: "फ़ोन नंबर",
    pinCode: "पिन कोड",
    state: "राज्य",
    region: "क्षेत्र",
    address: "पता (गाँव/क्षेत्र)",
    pondType: "तालाब का प्रकार",
    numberOfPonds: "तालाबों की संख्या",
    primaryFish: "प्राथमिक मछली प्रकार",
    otherFish: "अन्य मछली प्रजातियाँ",
    nextStep: "अगला कदम",
    concrete: "कंक्रीट",
    earthen: "मिट्टी",
    tank: "टैंक",
    detectingLocation: "स्थान का पता लगाया जा रहा है...",
    locationDetected: "स्थान स्वचालित रूप से पहचाना गया",
    blueFarm: "ब्लूफार्म",
    intelligenceBeneath: "सतह के नीचे बुद्धिमत्ता",
    live: "लाइव",
    liveParameters: "लाइव पैरामीटर",
    home: "होम",
    diseases: "बीमारियाँ",
    market: "बाजार",
    settings: "सेटिंग्स",
    phLevel: "pH स्तर",
    temperature: "तापमान",
    dissolvedOxygen: "घुलित ऑक्सीजन",
    turbidity: "टर्बिडिटी",
    ammonia: "अमोनिया",
    waterLevel: "जल स्तर",
    normal: "सामान्य",
    warning: "चेतावनी",
    logout: "लॉग आउट",
    testMode: "वर्तमान में टेस्ट मोड में - वास्तविक डेटा के लिए Supabase कॉन्फ़िगर करें"
  },
  ta: {
    tagline: "உங்கள் பண்ணைகளை உங்களுடன் கண்காணிக்கிறோம்",
    chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    continue: "தொடரவும்",
    continueWithGoogle: "Google உடன் தொடரவும்",
    continueWithPhone: "தொலைபேசி மூலம் தொடரவும்",
    enterPhone: "தொலைபேசி எண்ணை உள்ளிடவும் (+91XXXXXXXXXX)",
    enterOTP: "6-இலக்க OTP உள்ளிடவும்",
    sendOTP: "OTP அனுப்பவும்",
    verify: "OTP சரிபார்க்கவும்",
    firstTime: "முதல் முறையா?",
    signUpNow: "இப்போது பதிவு செய்யுங்கள்!",
    tellUsAbout: "உங்கள் பண்ணையைப் பற்றி சொல்லுங்கள்",
    helpYouMonitor: "நாங்கள் உங்களுக்கு சிறப்பாக கண்காணிக்க உதவுவோம்",
    farmerName: "விவசாயி பெயர்",
    pinCode: "பின் குறியீடு",
    state: "மாநிலம்",
    region: "பகுதி",
    address: "முகவரி (கிராமம்/பகுதி)",
    pondType: "குளம் வகை",
    primaryFish: "முதன்மை மீன் வகை",
    nextStep: "அடுத்த படி",
    blueFarm: "ப்ளூஃபார்ம்",
    live: "நேரடி",
    home: "முகப்பு",
    diseases: "நோய்கள்",
    market: "சந்தை",
    settings: "அமைப்புகள்",
    logout: "வெளியேறு"
  },
  te: {
    tagline: "మీ పొలాలను మీతో కలిసి చూసుకుంటున్నాం",
    chooseLanguage: "మీ భాషను ఎంచుకోండి",
    continue: "కొనసాగించు",
    continueWithGoogle: "Googleతో కొనసాగించు",
    continueWithPhone: "ఫోన్‌తో కొనసాగించు",
    enterPhone: "ఫోన్ నంబర్ నమోదు చేయండి (+91XXXXXXXXXX)",
    enterOTP: "6-అంకెల OTP నమోదు చేయండి",
    sendOTP: "OTP పంపండి",
    verify: "OTP ధృవీకరించండి",
    firstTime: "మొదటిసారా?",
    signUpNow: "ఇప్పుడే సైన్ అప్ చేయండి!",
    tellUsAbout: "మీ పొలం గురించి చెప్పండి",
    farmerName: "రైతు పేరు",
    pinCode: "పిన్ కోడ్",
    state: "రాష్ట్రం",
    region: "ప్రాంతం",
    nextStep: "తదుపరి దశ",
    blueFarm: "బ్లూఫార్మ్",
    live: "ప్రత్యక్ష",
    home: "హోమ్",
    diseases: "వ్యాధులు",
    market: "మార్కెట్",
    settings: "సెట్టింగ్‌లు",
    logout: "లాగ్అవుట్"
  },
  bn: {
    tagline: "আপনার খামারের দেখভাল, আপনার সাথে",
    chooseLanguage: "আপনার ভাষা নির্বাচন করুন",
    continue: "চালিয়ে যান",
    continueWithGoogle: "Google দিয়ে চালিয়ে যান",
    continueWithPhone: "ফোন দিয়ে চালিয়ে যান",
    enterPhone: "ফোন নম্বর লিখুন (+91XXXXXXXXXX)",
    sendOTP: "OTP পাঠান",
    verify: "OTP যাচাই করুন",
    firstTime: "প্রথমবার?",
    signUpNow: "এখনই সাইন আপ করুন!",
    farmerName: "কৃষকের নাম",
    blueFarm: "ব্লুফার্ম",
    home: "হোম",
    diseases: "রোগ",
    market: "বাজার",
    settings: "সেটিংস",
    logout: "লগআউট"
  },
  kn: {
    tagline: "ನಿಮ್ಮ ಫಾರ್ಮ್‌ಗಳನ್ನು ನಿಮ್ಮೊಂದಿಗೆ ಗಮನಿಸುತ್ತಿದ್ದೇವೆ",
    chooseLanguage: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    continue: "ಮುಂದುವರೆಯಿರಿ",
    blueFarm: "ಬ್ಲೂಫಾರ್ಮ್",
    home: "ಹೋಮ್",
    diseases: "ರೋಗಗಳು",
    market: "ಮಾರುಕಟ್ಟೆ",
    settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು"
  },
  ml: {
    tagline: "നിങ്ങളുടെ ഫാമുകൾ നിങ്ങളോടൊപ്പം",
    chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    continue: "തുടരുക",
    blueFarm: "ബ്ലൂഫാം",
    home: "ഹോം",
    diseases: "രോഗങ്ങൾ",
    market: "മാർക്കറ്റ്",
    settings: "ക്രമീകരണങ്ങൾ"
  },
  mr: {
    tagline: "तुमच्या शेतांची देखभाल, तुमच्यासोबत",
    chooseLanguage: "तुमची भाषा निवडा",
    continue: "सुरू ठेवा",
    blueFarm: "ब्लूफार्म",
    home: "होम",
    diseases: "रोग",
    market: "बाजार",
    settings: "सेटिंग्ज"
  },
  gu: {
    tagline: "તમારા ખેતરોની સંભાળ, તમારી સાથે",
    chooseLanguage: "તમારી ભાષા પસંદ કરો",
    continue: "ચાલુ રાખો",
    blueFarm: "બ્લૂફાર્મ",
    home: "હોમ",
    diseases: "રોગો",
    market: "બજાર",
    settings: "સેટિંગ્સ"
  },
  pa: {
    tagline: "ਤੁਹਾਡੇ ਖੇਤਾਂ ਦੀ ਦੇਖਭਾਲ, ਤੁਹਾਡੇ ਨਾਲ",
    chooseLanguage: "ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ",
    continue: "ਜਾਰੀ ਰੱਖੋ",
    blueFarm: "ਬਲੂਫਾਰਮ",
    home: "ਹੋਮ",
    diseases: "ਰੋਗ",
    market: "ਮਾਰਕੀਟ",
    settings: "ਸੈਟਿੰਗਜ਼"
  },
  or: {
    tagline: "ଆପଣଙ୍କ ଚାଷ ସହ ଆମେ",
    chooseLanguage: "ଆପଣଙ୍କର ଭାଷା ବାଛନ୍ତୁ",
    continue: "ଜାରି ରଖନ୍ତୁ",
    blueFarm: "ବ୍ଲୁଫାର୍ମ",
    home: "ହୋମ୍",
    diseases: "ରୋଗ",
    market: "ବଜାର",
    settings: "ସେଟିଂସ୍"
  }
};

// ============================================
// PARAMETER DETAILS
// ============================================

const parameterDetails = {
  ph: {
    whatIsThis: "pH measures how acidic or alkaline your pond water is.",
    safeRange: "6.5 to 8.5 pH"
  },
  temp: {
    whatIsThis: "Water temperature shows how hot or cold your pond is.",
    safeRange: "24°C to 30°C for tropical fish"
  },
  do: {
    whatIsThis: "Dissolved Oxygen is the oxygen gas in water that fish breathe.",
    safeRange: "5 mg/L and above"
  },
  turbidity: {
    whatIsThis: "Turbidity measures water clarity.",
    safeRange: "Moderately clear with slight green tint"
  },
  ammonia: {
    whatIsThis: "Ammonia is toxic chemical from fish waste.",
    safeRange: "Below 0.25 ppm"
  },
  level: {
    whatIsThis: "Water level shows how deep or full your pond is.",
    safeRange: "80% to 100% capacity"
  }
};

// ============================================
// STYLES
// ============================================

const styles = `
  @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  @keyframes swimFish { 0% { transform: translateX(-50px); } 100% { transform: translateX(100vw); } }
  @keyframes floatLogo { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
  @keyframes risingWater { 0% { transform: translateY(100%); } 100% { transform: translateY(0%); } }

  .animate-slide-up { animation: slideUp 0.6s ease-out; }
  .animate-fade-in { animation: fadeIn 0.5s ease-out; }
  .animate-scale-in { animation: scaleIn 0.4s ease-out; }
  .stagger-1 { animation-delay: 0.1s; opacity: 0; animation-fill-mode: forwards; }
  .stagger-2 { animation-delay: 0.2s; opacity: 0; animation-fill-mode: forwards; }

  .button-press { transition: transform 0.15s ease; }
  .button-press:active { transform: scale(0.97); }
  .live-pulse { animation: pulse 2s ease-in-out infinite; }

  .swimming-fish { position: absolute; font-size: 30px; opacity: 0.1; pointer-events: none; animation: swimFish 22s linear infinite; }
  .fish-1 { top: 15%; }
  .fish-2 { top: 45%; animation-delay: 6s; }
  
  .logo-float { animation: floatLogo 4s ease-in-out infinite; }
  .rising-water { animation: risingWater 3s ease-out forwards; }
  .blue-glow { box-shadow: 0 4px 20px rgba(59, 130, 246, 0.15); }
`;

if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

// ============================================
// MAIN COMPONENT
// ============================================

const BlueFarmApp = () => {
  const [screen, setScreen] = useState('splash');
  const [language, setLanguage] = useState('en');
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [showOTPInput, setShowOTPInput] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    farmerName: '', phoneNumber: '', pincode: '', state: '', region: '', 
    address: '', pondType: '', numberOfPonds: '', primaryFish: '', otherFish: ''
  });
  const [sensorData, setSensorData] = useState({
    ph_level: 7.2,
    temperature: 28.5,
    dissolved_oxygen: 6.8,
    turbidity: 2.5,
    ammonia: 0.15,
    water_level: 92
  });
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeSuccess, setPincodeSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const t = translations[language] || translations.en;

  const isSupabaseConfigured = SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('language'), 3000);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // Load sensor data when on dashboard
  useEffect(() => {
    if (screen === 'main' && selectedTab === 'dashboard' && isSupabaseConfigured) {
      loadSensorData();
      // Poll for updates every 10 seconds
      const interval = setInterval(loadSensorData, 10000);
      return () => clearInterval(interval);
    }
  }, [screen, selectedTab, isSupabaseConfigured]);

  const loadSensorData = async () => {
    try {
      const { data, error } = await supabase.getLatestSensorData('DEVICE_001');
      if (data && !error) {
        setSensorData(data);
      }
    } catch (error) {
      console.error('Error loading sensor data:', error);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured) {
      alert('Please configure Supabase URL and API Key first!');
      return;
    }
    await supabase.signInWithGoogle();
  };

  const handlePhoneSignIn = async () => {
    if (!isSupabaseConfigured) {
      alert('Please configure Supabase URL and API Key first!');
      return;
    }

    if (!phoneNumber || phoneNumber.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }
    
    setLoading(true);
    try {
      const { data, error } = await supabase.signInWithPhone(phoneNumber);
      if (error) {
        alert('Failed to send OTP. Make sure Twilio is configured in Supabase.');
      } else {
        setShowOTPInput(true);
        alert('OTP sent to your phone!');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerify = async () => {
    if (!otp || otp.length !== 6) {
      alert('Please enter a valid 6-digit OTP');
      return;
    }
    
    setLoading(true);
    try {
      const { data, error } = await supabase.verifyOTP(phoneNumber, otp);
      if (error) {
        alert('Invalid OTP');
      } else {
        setUser(data.user);
        setScreen('onboarding');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!formData.farmerName || !formData.pincode) {
      alert('Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured && user) {
        await supabase.saveFarmerProfile(user.id, formData);
      }
      setScreen('device-connect');
    } catch (error) {
      alert('Error saving profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePincodeChange = (value) => {
    setFormData({...formData, pincode: value, state: '', region: ''});
    setPincodeSuccess(false);

    if (value.length === 6 && /^\d{6}$/.test(value)) {
      setPincodeLoading(true);
      setTimeout(() => {
        const location = pincodeToLocation(value);
        setPincodeLoading(false);
        if (location) {
          setFormData(prev => ({
            ...prev,
            state: location.state,
            region: location.region
          }));
          setPincodeSuccess(true);
        }
      }, 800);
    }
  };

  const handleLogout = async () => {
    await supabase.signOut();
    setUser(null);
    setScreen('login');
  };

  const parameters = [
    { id: 'ph', icon: '⚗️', name: t.phLevel, value: sensorData.ph_level, unit: 'pH', range: [6.5, 8.5], ...parameterDetails.ph },
    { id: 'temp', icon: '🌡️', name: t.temperature, value: sensorData.temperature, unit: '°C', range: [24, 30], ...parameterDetails.temp },
    { id: 'do', icon: '💨', name: t.dissolvedOxygen, value: sensorData.dissolved_oxygen, unit: 'mg/L', range: [5, 8], ...parameterDetails.do },
    { id: 'turbidity', icon: '💧', name: t.turbidity, value: sensorData.turbidity, unit: 'NTU', range: [1, 5], ...parameterDetails.turbidity },
    { id: 'ammonia', icon: '⚠️', name: t.ammonia, value: sensorData.ammonia, unit: 'mg/L', range: [0, 0.5], ...parameterDetails.ammonia },
    { id: 'level', icon: '📏', name: t.waterLevel, value: sensorData.water_level, unit: '%', range: [80, 100], ...parameterDetails.level }
  ];

  // SPLASH SCREEN
  if (screen === 'splash') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-cyan-50 to-white flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-blue-300/20 via-cyan-200/10 to-transparent rising-water"></div>
        <div className="swimming-fish fish-1">🐟</div>
        <div className="swimming-fish fish-2">🐠</div>
        <div className="relative z-10">
          <div className="w-40 h-40 bg-white rounded-full shadow-2xl p-4 animate-scale-in logo-float overflow-hidden blue-glow">
            <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-5xl font-black">BF</div>
          </div>
        </div>
        <div className="relative z-10 mt-8 text-center">
          <h1 className="text-4xl font-black text-blue-900 tracking-tight mb-2 animate-fade-in stagger-2">BlueFarm</h1>
          <p className="text-cyan-700/80 font-bold text-sm tracking-wide animate-fade-in italic">{t.tagline}</p>
        </div>
      </div>
    );
  }

  // LANGUAGE SELECTION
  if (screen === 'language') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6">
        <div className="max-w-md mx-auto mt-20">
          <h2 className="text-blue-900 text-3xl font-black text-center mb-8 animate-fade-in">{t.chooseLanguage}</h2>
          <div className="space-y-4">
            {[
              { name: 'English', code: 'en' },
              { name: 'हिंदी', code: 'hi' }
            ].map((lang, idx) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`w-full py-4 rounded-3xl text-xl font-bold transition-all button-press animate-slide-up stagger-${idx + 1} ${
                  language === lang.code ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg blue-glow' : 'bg-white text-gray-700 border-2 border-blue-100'
                }`}
              >
                {lang.name}
              </button>
            ))}
          </div>
          <button onClick={() => setScreen('login')} className="w-full mt-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg transition-all button-press animate-fade-in blue-glow">
            {t.continue}
          </button>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN
  if (screen === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-cyan-50 to-white p-6 flex items-center">
        <div className="max-w-md mx-auto w-full">
          {!isSupabaseConfigured && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-4 mb-6 animate-scale-in">
              <p className="text-amber-900 text-sm font-bold text-center">
                {t.configureSupabase}
              </p>
            </div>
          )}

          <div className="text-center mb-12 animate-scale-in">
            <div className="w-32 h-32 mx-auto bg-white rounded-full shadow-xl p-4 overflow-hidden blue-glow">
              <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-black">BF</div>
            </div>
            <h1 className="text-blue-900 text-3xl font-black mt-6">{t.blueFarm}</h1>
            <p className="text-cyan-700 text-sm mt-2 italic font-medium">{t.intelligenceBeneath}</p>
          </div>

          {!showOTPInput ? (
            <div className="space-y-4">
              <button onClick={handleGoogleSignIn} className="w-full py-4 bg-white border-2 border-blue-500 rounded-3xl text-lg font-bold text-blue-600 transition-all button-press flex items-center justify-center gap-3 shadow-sm">
                <span className="text-2xl">🔍</span>
                {t.continueWithGoogle}
              </button>
              
              <div className="space-y-3">
                <input
                  type="tel"
                  placeholder={t.enterPhone}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium"
                />
                <button 
                  onClick={handlePhoneSignIn} 
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold transition-all button-press shadow-lg blue-glow disabled:opacity-50"
                >
                  {loading ? 'Sending...' : t.sendOTP}
                </button>
              </div>
              
              <button onClick={() => setScreen('main')} className="w-full py-3 text-cyan-700 font-bold text-sm">
                Skip to Demo →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <input
                type="text"
                placeholder={t.enterOTP}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium text-center"
                maxLength={6}
              />
              <button 
                onClick={handleOTPVerify} 
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold transition-all button-press shadow-lg blue-glow disabled:opacity-50"
              >
                {loading ? 'Verifying...' : t.verify}
              </button>
              <button onClick={() => setShowOTPInput(false)} className="w-full py-3 text-cyan-700 font-bold">
                ← Back
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ONBOARDING
  if (screen === 'onboarding') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6">
        <div className="max-w-md mx-auto mt-8">
          <h2 className="text-2xl font-black text-blue-900 mb-2">{t.tellUsAbout}</h2>
          <p className="text-cyan-700 mb-6 font-medium">{t.helpYouMonitor}</p>
          
          <div className="bg-white rounded-3xl border-2 border-blue-100 p-6 space-y-4 shadow-sm blue-glow">
            <input type="text" placeholder={t.farmerName} value={formData.farmerName} onChange={(e) => setFormData({...formData, farmerName: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium" />
            
            <div className="relative">
              <input type="text" placeholder={t.pinCode} value={formData.pincode} onChange={(e) => handlePincodeChange(e.target.value)} maxLength={6} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium" />
              {pincodeLoading && <p className="text-xs text-blue-600 mt-1 font-medium">{t.detectingLocation}</p>}
              {pincodeSuccess && <p className="text-xs text-green-600 mt-1 font-bold">✓ {t.locationDetected}</p>}
            </div>

            {formData.state && (
              <input type="text" placeholder={t.state} value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-green-200 bg-green-50/30 outline-none text-lg font-medium" />
            )}

            {formData.region && (
              <input type="text" placeholder={t.region} value={formData.region} onChange={(e) => setFormData({...formData, region: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-green-200 bg-green-50/30 outline-none text-lg font-medium" />
            )}

            <input type="text" placeholder={t.address} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium" />

            <select value={formData.pondType} onChange={(e) => setFormData({...formData, pondType: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 outline-none text-lg font-medium">
              <option value="">{t.pondType}</option>
              <option value="concrete">{t.concrete}</option>
              <option value="earthen">{t.earthen}</option>
              <option value="tank">{t.tank}</option>
            </select>

            <input type="number" placeholder={t.numberOfPonds} value={formData.numberOfPonds} onChange={(e) => setFormData({...formData, numberOfPonds: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 outline-none text-lg font-medium" />
            <input type="text" placeholder={t.primaryFish} value={formData.primaryFish} onChange={(e) => setFormData({...formData, primaryFish: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 outline-none text-lg font-medium" />
          </div>
          
          <button onClick={handleSaveProfile} disabled={loading} className="w-full mt-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg button-press blue-glow disabled:opacity-50">
            {loading ? 'Saving...' : t.nextStep}
          </button>
        </div>
      </div>
    );
  }

  // DEVICE CONNECT
  if (screen === 'device-connect') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-cyan-100 to-blue-100 rounded-full flex items-center justify-center blue-glow">
              <span className="text-6xl">📡</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-blue-900 mb-4">{t.connectDevice}</h2>
          <p className="text-cyan-700 mb-8 font-medium">{t.trackRealTime}</p>
          <button onClick={() => setScreen('main')} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg button-press blue-glow">
            {t.scanQR}
          </button>
          <button onClick={() => setScreen('main')} className="w-full mt-4 py-4 bg-white border-2 border-blue-200 text-gray-700 rounded-3xl text-lg font-bold button-press">
            {t.skipForNow}
          </button>
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD
  if (screen === 'main') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50/50 to-white">
        {!isSupabaseConfigured && (
          <div className="bg-amber-100 border-b-2 border-amber-300 p-3 text-center">
            <p className="text-amber-900 text-sm font-bold">{t.testMode}</p>
          </div>
        )}

        <div className="bg-gradient-to-r from-cyan-500/90 to-blue-600/90 p-4 flex items-center justify-between sticky top-0 z-20 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full shadow-sm p-1">
              <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-black">BF</div>
            </div>
            <div>
              <div className="font-black text-white text-lg">{t.blueFarm}</div>
              <div className="text-xs text-cyan-100 font-medium">{t.intelligenceBeneath}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-400 rounded-full live-pulse"></div>
              <span className="text-white text-xs font-black uppercase">{t.live}</span>
            </div>
            <button onClick={() => setSelectedTab('settings')} className="text-white button-press">
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="pb-24 px-4 pt-6 max-w-6xl mx-auto">
          <h3 className="font-black text-blue-900 text-xl mb-4">{t.liveParameters}</h3>
          
          <div className="grid grid-cols-2 gap-4">
            {parameters.map((param) => {
              const percentage = ((param.value - param.range[0]) / (param.range[1] - param.range[0])) * 100;
              const isInRange = param.value >= param.range[0] && param.value <= param.range[1];
              
              return (
                <div key={param.id} className="bg-white rounded-3xl p-4 border border-blue-100 shadow-sm blue-glow">
                  <div className="flex justify-center mb-3">
                    <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                      <span className="text-3xl">{param.icon}</span>
                    </div>
                  </div>
                  <h3 className="text-sm font-black text-blue-900 text-center mb-2">{param.name}</h3>
                  <div className="text-center mb-3">
                    <span className="text-3xl font-black text-blue-900">{param.value}</span>
                    <span className="text-xs font-bold text-cyan-600 ml-1">{param.unit}</span>
                  </div>
                  <div className="flex justify-center mb-3">
                    <span className={`text-xs font-black uppercase px-3 py-1 rounded-full ${isInRange ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                      {isInRange ? t.normal : t.warning}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-blue-50 rounded-full overflow-hidden">
                    <div className={`h-full ${isInRange ? 'bg-gradient-to-r from-cyan-500 to-green-500' : 'bg-gradient-to-r from-amber-500 to-red-500'}`} style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {selectedTab === 'settings' && (
          <div className="px-4 py-6 pb-24 max-w-2xl mx-auto">
            <button onClick={handleLogout} className="w-full py-4 bg-white border-2 border-red-200 text-red-600 rounded-3xl text-lg font-bold button-press">
              {t.logout}
            </button>
          </div>
        )}

        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 border-t border-blue-100 px-6 py-3 z-40">
          <div className="max-w-md mx-auto flex justify-between">
            <button onClick={() => setSelectedTab('dashboard')} className={`flex flex-col items-center gap-1 p-2 ${selectedTab === 'dashboard' ? 'text-cyan-600' : 'text-gray-400'}`}>
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-bold">{t.home}</span>
            </button>
            <button onClick={() => setSelectedTab('diseases')} className={`flex flex-col items-center gap-1 p-2 ${selectedTab === 'diseases' ? 'text-cyan-600' : 'text-gray-400'}`}>
              <Activity className="w-5 h-5" />
              <span className="text-[10px] font-bold">{t.diseases}</span>
            </button>
            <button onClick={() => setSelectedTab('market')} className={`flex flex-col items-center gap-1 p-2 ${selectedTab === 'market' ? 'text-cyan-600' : 'text-gray-400'}`}>
              <TrendingUp className="w-5 h-5" />
              <span className="text-[10px] font-bold">{t.market}</span>
            </button>
            <button onClick={() => setSelectedTab('settings')} className={`flex flex-col items-center gap-1 p-2 ${selectedTab === 'settings' ? 'text-cyan-600' : 'text-gray-400'}`}>
              <Settings className="w-5 h-5" />
              <span className="text-[10px] font-bold">{t.settings}</span>
            </button>
          </div>
        </nav>
      </div>
    );
  }

  return null;
};

export default BlueFarmApp;