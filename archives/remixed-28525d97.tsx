import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Home, Activity, TrendingUp, Settings, MapPin, Phone, Navigation } from 'lucide-react';

const LOGO_URL = '/api/placeholder/160/160';

// PIN Code to State/Region Mapping
const pincodeToLocation = (pincode: string) => {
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

// TRANSLATION SYSTEM
const translations = {
  en: {
    tagline: "Watching farms with you, for you",
    chooseLanguage: "Choose your language",
    continue: "Continue",
    continueWithGoogle: "Continue with Google",
    continueWithPhone: "Continue with Phone",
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
    tapForDetails: "Tap to view detailed insights",
    trends: "Trends",
    hourly: "Hourly",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    overallActivity: "Overall Activity Summary",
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
    critical: "Critical",
    smartRecommendations: "Smart Recommendations",
    possibleCauses: "Possible causes:",
    recommendedActions: "Recommended actions:",
    diseasesNearMe: "Diseases Near Me",
    reportedNearby: "Reported cases within your area",
    symptoms: "Symptoms",
    prevention: "Prevention",
    whatToDo: "What to do",
    marketPrices: "Market Prices",
    yourFishPrices: "Your Fish Species Prices",
    regionalPrices: "Regional Market Prices",
    whereToSell: "Where to Sell",
    perKg: "per kg",
    away: "away",
    navigate: "Navigate",
    call: "Call",
    canSell: "Can Sell",
    farmerProfile: "Farmer Profile",
    editProfile: "Edit Profile",
    appSettings: "App Settings",
    notifications: "Notifications",
    appearance: "Appearance",
    language: "Language",
    changeAppIcon: "Change App Icon",
    addSwitchDevice: "Add / Switch Device",
    helpCenter: "Help Center",
    aboutUs: "About Us",
    logout: "Logout",
    dataPrivacy: "Data & Privacy",
    accountSecurity: "Account Security",
    exportData: "Export Data",
    backupRestore: "Backup & Restore",
    units: "Units & Preferences",
    alertSettings: "Alert Settings",
    soundVibration: "Sound & Vibration",
    autoSync: "Auto Sync",
    offlineMode: "Offline Mode",
    feedbackSupport: "Feedback & Support",
    aboutUsTitle: "About BlueFarm",
    aboutUsText: "BlueFarm is an intelligent aquaculture monitoring platform designed to empower fish farmers with real-time insights into their pond's water quality. We believe that technology should be accessible to everyone, which is why we've built BlueFarm to be simple, reliable, and practical. Our mission is to help farmers reduce losses, improve fish health, and maximize yields through smart monitoring and actionable recommendations. With BlueFarm, you're not just watching numbers—you're gaining a trusted partner that understands the challenges of fish farming and helps you make informed decisions every day.",
    welcomeTitle: "Welcome to BlueFarm",
    welcomeMessage: "Let's quickly show you how to monitor your farm efficiently.",
    tourNext: "Next",
    tourFinish: "Finish",
    tourSkip: "Skip Tour",
    step1Title: "Live Readings",
    step1Message: "These are your live water quality readings. Tap any card to see detailed insights, safe ranges, and recommendations.",
    step2Title: "Track Trends",
    step2Message: "Track trends over time with hourly, daily, weekly and monthly graphs. Sudden changes can indicate early risk.",
    step3Title: "Smart Recommendations",
    step3Message: "When values go out of safe range, BlueFarm gives smart action suggestions instantly.",
    step4Title: "Add Device",
    step4Message: "Add your monitoring device here to start receiving real-time data.",
    step5Title: "Settings & More",
    step5Message: "Manage your profile, language, weekly summaries, and market insights here.",
    tapToReturn: "Tap to return",
    parameterGuide: "Parameter Guide",
    whatIsThis: "What is this?",
    whyItMatters: "Why it matters",
    safeRange: "Safe Range",
    ifTooHigh: "If too high",
    ifTooLow: "If too low",
    commonCauses: "Common causes",
    immediateActions: "What to do now",
    didYouKnow: "Did you know?"
  },
  hi: {
    tagline: "आपके खेतों की देखभाल, आपके साथ",
    chooseLanguage: "अपनी भाषा चुनें",
    continue: "जारी रखें",
    continueWithGoogle: "Google के साथ जारी रखें",
    continueWithPhone: "फ़ोन के साथ जारी रखें",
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
    farmerProfile: "किसान प्रोफ़ाइल",
    appSettings: "ऐप सेटिंग्स",
    aboutUs: "हमारे बारे में",
    tourNext: "अगला",
    tourFinish: "समाप्त",
    tourSkip: "छोड़ें"
  },
  ta: {
    tagline: "உங்கள் பண்ணைகளை உங்களுடன் கண்காணிக்கிறோம்",
    chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    continue: "தொடரவும்",
    continueWithGoogle: "Google உடன் தொடரவும்",
    continueWithPhone: "தொலைபேசி மூலம் தொடரவும்",
    firstTime: "முதல் முறையா?",
    signUpNow: "இப்போது பதிவு செய்யுங்கள்!",
    tellUsAbout: "உங்கள் பண்ணையைப் பற்றி சொல்லுங்கள்",
    helpYouMonitor: "நாங்கள் உங்களுக்கு சிறப்பாக கண்காணிக்க உதவுவோம்",
    farmerName: "விவசாயி பெயர்",
    phoneNumber: "தொலைபேசி எண்",
    pinCode: "பின் குறியீடு",
    state: "மாநிலம்",
    region: "பகுதி",
    address: "முகவரி (கிராமம்/பகுதி)",
    pondType: "குளம் வகை",
    numberOfPonds: "குளங்களின் எண்ணிக்கை",
    primaryFish: "முதன்மை மீன் வகை",
    otherFish: "மற்ற மீன் வகைகள்",
    nextStep: "அடுத்த படி",
    concrete: "கான்கிரீட்",
    earthen: "மண்",
    tank: "தொட்டி",
    detectingLocation: "இடத்தைக் கண்டறிகிறது...",
    locationDetected: "இடம் தானாக கண்டறியப்பட்டது",
    blueFarm: "ப்ளூஃபார்ம்",
    intelligenceBeneath: "மேற்பரப்பிற்கு அடியில் புத்திசாலித்தனம்",
    live: "நேரடி",
    liveParameters: "நேரடி அளவுருக்கள்",
    home: "முகப்பு",
    diseases: "நோய்கள்",
    market: "சந்தை",
    settings: "அமைப்புகள்",
    farmerProfile: "விவசாயி சுயவிவரம்",
    appSettings: "பயன்பாட்டு அமைப்புகள்",
    aboutUs: "எங்களை பற்றி",
    tourNext: "அடுத்தது",
    tourFinish: "முடிவு",
    tourSkip: "தவிர்க்கவும்"
  },
  te: {
    tagline: "మీ పొలాలను మీతో కలిసి చూసుకుంటున్నాం",
    chooseLanguage: "మీ భాషను ఎంచుకోండి",
    continue: "కొనసాగించు",
    continueWithGoogle: "Googleతో కొనసాగించు",
    continueWithPhone: "ఫోన్‌తో కొనసాగించు",
    firstTime: "మొదటిసారా?",
    signUpNow: "ఇప్పుడే సైన్ అప్ చేయండి!",
    tellUsAbout: "మీ పొలం గురించి చెప్పండి",
    helpYouMonitor: "మేము మీకు మెరుగ్గా పర్యవేక్షించడంలో సహాయం చేస్తాము",
    farmerName: "రైతు పేరు",
    phoneNumber: "ఫోన్ నంబర్",
    pinCode: "పిన్ కోడ్",
    state: "రాష్ట్రం",
    region: "ప్రాంతం",
    address: "చిరునామా (గ్రామం/ప్రాంతం)",
    pondType: "చెరువు రకం",
    numberOfPonds: "చెరువుల సంఖ్య",
    primaryFish: "ప్రాథమిక చేప రకం",
    otherFish: "ఇతర చేప జాతులు",
    nextStep: "తదుపరి దశ",
    concrete: "కాంక్రీట్",
    earthen: "మట్టి",
    tank: "ట్యాంక్",
    detectingLocation: "స్థానాన్ని గుర్తిస్తోంది...",
    locationDetected: "స్థానం స్వయంచాలకంగా గుర్తించబడింది",
    blueFarm: "బ్లూఫార్మ్",
    intelligenceBeneath: "ఉపరితలం క్రింద తెలివితేటలు",
    live: "ప్రత్యక్ష",
    liveParameters: "ప్రత్యక్ష పారామితులు",
    home: "హోమ్",
    diseases: "వ్యాధులు",
    market: "మార్కెట్",
    settings: "సెట్టింగ్‌లు",
    farmerProfile: "రైతు ప్రొఫైల్",
    appSettings: "యాప్ సెట్టింగ్‌లు",
    aboutUs: "మా గురించి",
    tourNext: "తదుపరి",
    tourFinish: "ముగింపు",
    tourSkip: "దాటవేయండి"
  },
  bn: {
    tagline: "আপনার খামারের দেখভাল, আপনার সাথে",
    chooseLanguage: "আপনার ভাষা নির্বাচন করুন",
    continue: "চালিয়ে যান",
    continueWithGoogle: "Google দিয়ে চালিয়ে যান",
    continueWithPhone: "ফোন দিয়ে চালিয়ে যান",
    firstTime: "প্রথমবার?",
    signUpNow: "এখনই সাইন আপ করুন!",
    tellUsAbout: "আপনার খামার সম্পর্কে বলুন",
    helpYouMonitor: "আমরা আপনাকে আরও ভালভাবে পর্যবেক্ষণ করতে সাহায্য করব",
    farmerName: "কৃষকের নাম",
    phoneNumber: "ফোন নম্বর",
    pinCode: "পিন কোড",
    state: "রাজ্য",
    region: "অঞ্চল",
    address: "ঠিকানা (গ্রাম/এলাকা)",
    pondType: "পুকুরের ধরন",
    numberOfPonds: "পুকুরের সংখ্যা",
    primaryFish: "প্রধান মাছের ধরন",
    otherFish: "অন্যান্য মাছের প্রজাতি",
    nextStep: "পরবর্তী ধাপ",
    concrete: "কংক্রিট",
    earthen: "মাটি",
    tank: "ট্যাংক",
    detectingLocation: "অবস্থান সনাক্ত করা হচ্ছে...",
    locationDetected: "অবস্থান স্বয়ংক্রিয়ভাবে সনাক্ত করা হয়েছে",
    blueFarm: "ব্লুফার্ম",
    intelligenceBeneath: "পৃষ্ঠতলের নিচে বুদ্ধিমত্তা",
    live: "লাইভ",
    liveParameters: "লাইভ প্যারামিটার",
    home: "হোম",
    diseases: "রোগ",
    market: "বাজার",
    settings: "সেটিংস",
    farmerProfile: "কৃষক প্রোফাইল",
    appSettings: "অ্যাপ সেটিংস",
    aboutUs: "আমাদের সম্পর্কে",
    tourNext: "পরবর্তী",
    tourFinish: "সমাপ্ত",
    tourSkip: "এড়িয়ে যান"
  },
  kn: {
    tagline: "ನಿಮ್ಮ ಫಾರ್ಮ್‌ಗಳನ್ನು ನಿಮ್ಮೊಂದಿಗೆ ಗಮನಿಸುತ್ತಿದ್ದೇವೆ",
    chooseLanguage: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    continue: "ಮುಂದುವರೆಯಿರಿ",
    continueWithGoogle: "Google ನೊಂದಿಗೆ ಮುಂದುವರೆಯಿರಿ",
    continueWithPhone: "ಫೋನ್ ಮೂಲಕ ಮುಂದುವರೆಯಿರಿ",
    firstTime: "ಮೊದಲ ಬಾರಿ?",
    signUpNow: "ಈಗ ಸೈನ್ ಅಪ್ ಮಾಡಿ!",
    blueFarm: "ಬ್ಲೂಫಾರ್ಮ್",
    home: "ಹೋಮ್",
    diseases: "ರೋಗಗಳು",
    market: "ಮಾರುಕಟ್ಟೆ",
    settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು"
  },
  ml: {
    tagline: "നിങ്ങളുടെ ഫാമുകൾ നിങ്ങളോടൊപ്പം നിരീക്ഷിക്കുന്നു",
    chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    continue: "തുടരുക",
    continueWithGoogle: "Google ഉപയോഗിച്ച് തുടരുക",
    continueWithPhone: "ഫോൺ വഴി തുടരുക",
    firstTime: "ആദ്യമായി?",
    signUpNow: "ഇപ്പോൾ സൈൻ അപ്പ് ചെയ്യുക!",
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
    continueWithGoogle: "Google सह सुरू ठेवा",
    continueWithPhone: "फोनद्वारे सुरू ठेवा",
    firstTime: "पहिल्यांदा?",
    signUpNow: "आता साइन अप करा!",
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
    continueWithGoogle: "Google સાથે ચાલુ રાખો",
    continueWithPhone: "ફોન દ્વારા ચાલુ રાખો",
    firstTime: "પ્રથમ વખત?",
    signUpNow: "હવે સાઇન અપ કરો!",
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
    continueWithGoogle: "Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ",
    continueWithPhone: "ਫ਼ੋਨ ਨਾਲ ਜਾਰੀ ਰੱਖੋ",
    firstTime: "ਪਹਿਲੀ ਵਾਰ?",
    signUpNow: "ਹੁਣੇ ਸਾਈਨ ਅੱਪ ਕਰੋ!",
    blueFarm: "ਬਲੂਫਾਰਮ",
    home: "ਹੋਮ",
    diseases: "ਰੋਗ",
    market: "ਮਾਰਕੀਟ",
    settings: "ਸੈਟਿੰਗਜ਼"
  }
};

// Parameter details
const parameterDetails = {
  ph: {
    whatIsThis: "pH measures how acidic or alkaline your pond water is. Fish need water that's neutral—not too sour, not too soapy.",
    whyMatters: "Fish gills are very sensitive. Wrong pH levels make it hard for fish to breathe and digest food.",
    safeRange: "6.5 to 8.5 pH",
    tooHigh: "Water becomes too alkaline. Ammonia turns more toxic, stressing fish.",
    tooLow: "Water becomes acidic. Fish develop acidosis and stop growing.",
    causes: "Heavy rainfall, algae blooms, decomposing organic matter",
    actions: "Do a partial water change (20-30%), improve aeration",
    funFact: "At pH 8.0, ammonia is 10 times more toxic than at pH 7.0!"
  },
  temp: {
    whatIsThis: "Water temperature shows how hot or cold your pond is. Fish body temperature matches the water.",
    whyMatters: "Temperature controls fish metabolism, oxygen levels, and disease resistance.",
    safeRange: "24°C to 30°C for tropical fish",
    tooHigh: "Warm water holds less oxygen. Fish gasp and diseases spread faster.",
    tooLow: "Fish metabolism slows. They eat less and grow slowly.",
    causes: "Seasonal changes, shallow depth, direct sunlight",
    actions: "Add shade nets, run aerators at night, increase water depth",
    funFact: "Warm water at 30°C holds only half the oxygen of cool water at 10°C!"
  },
  do: {
    whatIsThis: "Dissolved Oxygen is the oxygen gas in water that fish breathe through gills.",
    whyMatters: "Without enough DO, fish suffocate even though surrounded by water.",
    safeRange: "5 mg/L and above",
    tooHigh: "Very rare. Can cause gas bubble disease in extreme cases.",
    tooLow: "Fish gasp at surface and can die within hours.",
    causes: "Overstocking, algae decomposing, lack of aeration",
    actions: "Start aerators immediately, reduce feeding, add fresh water",
    funFact: "Fish can 'drown' in water if DO drops below 3 mg/L!"
  },
  turbidity: {
    whatIsThis: "Turbidity measures water clarity. Caused by particles floating in water.",
    whyMatters: "Clear water helps fish see food and allows sunlight for oxygen production.",
    safeRange: "Moderately clear with slight green tint",
    tooHigh: "Cloudy water clogs fish gills and reduces oxygen.",
    tooLow: "Crystal-clear water means low plankton and less natural food.",
    causes: "Soil erosion, overfeeding, heavy rain runoff",
    actions: "Let water settle, reduce feeding by 30%, improve filtration",
    funFact: "A little greenish water is good—it means plankton are growing!"
  },
  ammonia: {
    whatIsThis: "Ammonia is toxic chemical from fish waste and uneaten food.",
    whyMatters: "Ammonia burns fish gills and damages organs even in small amounts.",
    safeRange: "Below 0.25 ppm",
    tooHigh: "Fish gills turn red, fish gasp and can die within 24-48 hours.",
    tooLow: "No negative effects. Zero ammonia is ideal.",
    causes: "Overfeeding, overcrowding, poor filtration",
    actions: "Stop feeding for 24-48 hours, do 30-50% water change",
    funFact: "At pH 9, over 50% of ammonia becomes toxic!"
  },
  level: {
    whatIsThis: "Water level shows how deep or full your pond is.",
    whyMatters: "Right depth keeps temperature stable and prevents overcrowding.",
    safeRange: "80% to 100% capacity",
    tooHigh: "Risk of overflow and fish escape during heavy rain.",
    tooLow: "Water heats faster and fish get crowded.",
    causes: "Evaporation, seepage, not refilling regularly",
    actions: "Refill gradually with clean water",
    funFact: "Shallow ponds heat up 3x faster than deep ponds!"
  }
};

const diseaseData = [
  {
    name: "White Spot Disease",
    distance: "2.3 km",
    image: "https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=400&h=300&fit=crop",
    symptoms: "White dots on body, fish rubbing against walls, fast breathing",
    whatToDo: "Isolate fish, raise temperature slowly, use anti-Ich treatment",
    prevention: "Improve water quality, partial water change, disinfect tools"
  },
  {
    name: "Fin Rot",
    distance: "4.7 km",
    image: "https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=400&h=300&fit=crop",
    symptoms: "Torn frayed fins, black edges, lethargy",
    whatToDo: "Clean water immediately, use antibacterial medication",
    prevention: "Regular water testing, avoid overfeeding"
  }
];

// Market Data by State
const marketsByState: Record<string, any[]> = {
  'Maharashtra': [
    { 
      name: 'Thane Fish Market', 
      distance: '5.2 km', 
      species: [
        { name: 'Rohu', size: 'Small (500g)', price: 160 },
        { name: 'Rohu', size: 'Medium (1kg)', price: 180 },
        { name: 'Rohu', size: 'Large (2kg+)', price: 200 },
        { name: 'Catla', size: 'Small (500g)', price: 200 },
        { name: 'Catla', size: 'Medium (1kg)', price: 220 },
        { name: 'Catla', size: 'Large (2kg+)', price: 250 },
        { name: 'Tilapia', size: 'Small (300g)', price: 130 },
        { name: 'Tilapia', size: 'Medium (500g)', price: 150 }
      ]
    },
    { 
      name: 'Kalyan Market', 
      distance: '8.7 km', 
      species: [
        { name: 'Rohu', size: 'Small (500g)', price: 165 },
        { name: 'Rohu', size: 'Medium (1kg)', price: 185 },
        { name: 'Rohu', size: 'Large (2kg+)', price: 210 },
        { name: 'Catla', size: 'Medium (1kg)', price: 225 },
        { name: 'Catla', size: 'Large (2kg+)', price: 255 },
        { name: 'Mrigal', size: 'Medium (1kg)', price: 170 },
        { name: 'Mrigal', size: 'Large (2kg+)', price: 190 }
      ]
    },
    { 
      name: 'Navi Mumbai Hub', 
      distance: '12.3 km', 
      species: [
        { name: 'Catla', size: 'Medium (1kg)', price: 230 },
        { name: 'Catla', size: 'Large (2kg+)', price: 260 },
        { name: 'Tilapia', size: 'Small (300g)', price: 135 },
        { name: 'Tilapia', size: 'Medium (500g)', price: 155 },
        { name: 'Pomfret', size: 'Medium (400g)', price: 280 },
        { name: 'Pomfret', size: 'Large (800g)', price: 320 }
      ]
    }
  ],
  'Andhra Pradesh': [
    { 
      name: 'Vijayawada Market', 
      distance: '6.1 km', 
      species: [
        { name: 'Rohu', size: 'Small (500g)', price: 155 },
        { name: 'Rohu', size: 'Medium (1kg)', price: 175 },
        { name: 'Rohu', size: 'Large (2kg+)', price: 195 },
        { name: 'Catla', size: 'Medium (1kg)', price: 215 },
        { name: 'Catla', size: 'Large (2kg+)', price: 240 },
        { name: 'Tilapia', size: 'Medium (500g)', price: 145 }
      ]
    },
    { 
      name: 'Guntur Fish Hub', 
      distance: '11.4 km', 
      species: [
        { name: 'Catla', size: 'Medium (1kg)', price: 220 },
        { name: 'Catla', size: 'Large (2kg+)', price: 245 },
        { name: 'Mrigal', size: 'Medium (1kg)', price: 165 },
        { name: 'Mrigal', size: 'Large (2kg+)', price: 185 }
      ]
    }
  ],
  'West Bengal': [
    { 
      name: 'Howrah Market', 
      distance: '4.8 km', 
      species: [
        { name: 'Rohu', size: 'Small (500g)', price: 150 },
        { name: 'Rohu', size: 'Medium (1kg)', price: 170 },
        { name: 'Rohu', size: 'Large (2kg+)', price: 190 },
        { name: 'Catla', size: 'Medium (1kg)', price: 210 },
        { name: 'Katla', size: 'Medium (1kg)', price: 190 }
      ]
    },
    { 
      name: 'Kolkata Fish Center', 
      distance: '9.2 km', 
      species: [
        { name: 'Rohu', size: 'Medium (1kg)', price: 175 },
        { name: 'Rohu', size: 'Large (2kg+)', price: 195 },
        { name: 'Tilapia', size: 'Small (300g)', price: 120 },
        { name: 'Tilapia', size: 'Medium (500g)', price: 140 }
      ]
    }
  ],
  'Chhattisgarh': [
    { 
      name: 'Raipur Market', 
      distance: '7.3 km', 
      species: [
        { name: 'Rohu', size: 'Small (500g)', price: 145 },
        { name: 'Rohu', size: 'Medium (1kg)', price: 165 },
        { name: 'Catla', size: 'Medium (1kg)', price: 205 },
        { name: 'Catla', size: 'Large (2kg+)', price: 230 }
      ]
    },
    { 
      name: 'Bilaspur Hub', 
      distance: '15.6 km', 
      species: [
        { name: 'Catla', size: 'Medium (1kg)', price: 210 },
        { name: 'Catla', size: 'Large (2kg+)', price: 235 },
        { name: 'Tilapia', size: 'Small (300g)', price: 115 },
        { name: 'Tilapia', size: 'Medium (500g)', price: 135 }
      ]
    }
  ]
};

const styles = `
  @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  @keyframes swimFish { 0% { transform: translateX(-50px); opacity: 0.08; } 50% { opacity: 0.15; } 100% { transform: translateX(100vw); opacity: 0.08; } }
  @keyframes floatLogo { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
  @keyframes risingWater { 0% { transform: translateY(100%); opacity: 0.1; } 100% { transform: translateY(0%); opacity: 0.3; } }
  @keyframes tapHint { 0%, 100% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }
  @keyframes arrowBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }

  .animate-slide-up { animation: slideUp 0.6s ease-out; }
  .animate-fade-in { animation: fadeIn 0.5s ease-out; }
  .animate-scale-in { animation: scaleIn 0.4s ease-out; }
  .stagger-1 { animation-delay: 0.1s; opacity: 0; animation-fill-mode: forwards; }
  .stagger-2 { animation-delay: 0.2s; opacity: 0; animation-fill-mode: forwards; }
  .stagger-3 { animation-delay: 0.3s; opacity: 0; animation-fill-mode: forwards; }
  .stagger-4 { animation-delay: 0.4s; opacity: 0; animation-fill-mode: forwards; }
  .stagger-5 { animation-delay: 0.5s; opacity: 0; animation-fill-mode: forwards; }

  .button-press { transition: transform 0.15s ease; }
  .button-press:active { transform: scale(0.97); }
  .live-pulse { animation: pulse 2s ease-in-out infinite; }
  .tap-hint { animation: tapHint 6s ease-in-out infinite; }

  .flip-card { perspective: 1200px; cursor: pointer; }
  .flip-card-inner { position: relative; width: 100%; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; }
  .flip-card.flipped .flip-card-inner { transform: rotateY(180deg); }
  .flip-card-front, .flip-card-back { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; }
  .flip-card-back { transform: rotateY(180deg); }

  .swimming-fish { position: absolute; font-size: 30px; opacity: 0.1; pointer-events: none; animation: swimFish 22s linear infinite; }
  .fish-1 { top: 15%; }
  .fish-2 { top: 45%; animation-delay: 6s; }
  .fish-3 { top: 70%; animation-delay: 12s; }
  
  .logo-float { animation: floatLogo 4s ease-in-out infinite; }
  .rising-water { animation: risingWater 3s ease-out forwards; }
  .blue-glow { box-shadow: 0 4px 20px rgba(59, 130, 246, 0.15); }

  .tour-arrow { position: fixed; z-index: 10001; animation: arrowBounce 1.5s ease-in-out infinite; }
  .tour-tooltip { position: fixed; z-index: 10002; background: white; border-radius: 16px; padding: 16px; max-width: 280px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2); }
`;

if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

const generateMockData = (param: string) => {
  const ranges: Record<string, { min: number; max: number; ideal: number }> = {
    ph: { min: 6.5, max: 8.5, ideal: 7.5 },
    temp: { min: 24, max: 30, ideal: 27 },
    do: { min: 5, max: 8, ideal: 6.5 },
    turbidity: { min: 1, max: 5, ideal: 3 },
    ammonia: { min: 0, max: 0.5, ideal: 0.1 },
    level: { min: 80, max: 100, ideal: 95 }
  };
  const range = ranges[param];
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    value: range.ideal + (Math.random() - 0.5) * (range.max - range.min) * 0.3
  }));
};

const BlueFarmApp = () => {
  const [screen, setScreen] = useState('splash');
  const [language, setLanguage] = useState('en');
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [timeRange, setTimeRange] = useState('hourly');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [hasSeenTour, setHasSeenTour] = useState(false);
  const [formData, setFormData] = useState({
    farmerName: '', phoneNumber: '', pincode: '', state: '', region: '', 
    address: '', pondType: '', numberOfPonds: '', primaryFish: '', otherFish: ''
  });
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeSuccess, setPincodeSuccess] = useState(false);

  const t = translations[language as keyof typeof translations] || translations.en;

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('language'), 3000);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  const handlePincodeChange = (value: string) => {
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

  const tourSteps = [
    { title: t.welcomeTitle, message: t.welcomeMessage, target: null },
    { title: t.step1Title, message: t.step1Message, target: 'parameters' },
    { title: t.step2Title, message: t.step2Message, target: 'trends' },
    { title: t.step3Title, message: t.step3Message, target: 'recommendations' },
    { title: t.step4Title, message: t.step4Message, target: 'addDevice' },
    { title: t.step5Title, message: t.step5Message, target: 'settings' }
  ];

  const TourOverlay = () => {
    return null; // Tour removed
  };

  const parameters = [
    { id: 'ph', icon: '⚗️', name: t.phLevel, value: 7.2, unit: 'pH', range: [6.5, 8.5] as [number, number], status: 'normal' as const, ...parameterDetails.ph },
    { id: 'temp', icon: '🌡️', name: t.temperature, value: 28.5, unit: '°C', range: [24, 30] as [number, number], status: 'normal' as const, ...parameterDetails.temp },
    { id: 'do', icon: '💨', name: t.dissolvedOxygen, value: 6.8, unit: 'mg/L', range: [5, 8] as [number, number], status: 'normal' as const, ...parameterDetails.do },
    { id: 'turbidity', icon: '💧', name: t.turbidity, value: 2.5, unit: 'NTU', range: [1, 5] as [number, number], status: 'warning' as const, ...parameterDetails.turbidity },
    { id: 'ammonia', icon: '⚠️', name: t.ammonia, value: 0.15, unit: 'mg/L', range: [0, 0.5] as [number, number], status: 'normal' as const, ...parameterDetails.ammonia },
    { id: 'level', icon: '📏', name: t.waterLevel, value: 92, unit: '%', range: [80, 100] as [number, number], status: 'normal' as const, ...parameterDetails.level }
  ];

  const recommendations = [
    { title: "pH Level – Too Alkaline", causes: ['Excess algae', 'Mineral-rich water', 'Concrete pond leaching'], actions: ['Partial water change', 'Add peat moss', 'Increase aeration'] }
  ];

  const farmerFish = formData.primaryFish ? [formData.primaryFish, ...formData.otherFish.split(',').filter(f => f.trim())] : ['Rohu', 'Catla', 'Tilapia'];
  const regionalFish = formData.state === 'Maharashtra' ? ['Rohu', 'Catla', 'Pomfret'] : formData.state === 'Andhra Pradesh' ? ['Rohu', 'Catla', 'Mrigal'] : ['Rohu', 'Catla', 'Tilapia'];
  const markets = marketsByState[formData.state || 'Maharashtra'] || marketsByState['Maharashtra'];

  // SPLASH SCREEN
  if (screen === 'splash') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-cyan-50 to-white flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-blue-300/20 via-cyan-200/10 to-transparent rising-water"></div>
        <div className="swimming-fish fish-1">🐟</div>
        <div className="swimming-fish fish-2">🐠</div>
        <div className="swimming-fish fish-3">🐟</div>
        <div className="relative z-10">
          <div className="w-40 h-40 bg-white rounded-full shadow-2xl p-4 animate-scale-in logo-float overflow-hidden blue-glow">
            <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-5xl font-black">BF</div>
          </div>
        </div>
        <div className="relative z-10 mt-8 text-center">
          <h1 className="text-4xl font-black text-blue-900 tracking-tight mb-2 animate-fade-in stagger-2">BlueFarm</h1>
          <p className="text-cyan-700/80 font-bold text-sm tracking-wide animate-fade-in stagger-3 italic">{t.tagline}</p>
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
              { name: 'हिंदी', code: 'hi' },
              { name: 'தமிழ்', code: 'ta' },
              { name: 'తెలుగు', code: 'te' },
              { name: 'বাংলা', code: 'bn' },
              { name: 'ಕನ್ನಡ', code: 'kn' },
              { name: 'മലയാളം', code: 'ml' },
              { name: 'मराठी', code: 'mr' },
              { name: 'ગુજરાતી', code: 'gu' },
              { name: 'ਪੰਜਾਬੀ', code: 'pa' }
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
          <button onClick={() => setScreen('login')} className="w-full mt-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg transition-all button-press animate-fade-in stagger-5 blue-glow">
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
          <div className="text-center mb-12 animate-scale-in">
            <div className="w-32 h-32 mx-auto bg-white rounded-full shadow-xl p-4 overflow-hidden blue-glow">
              <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-black">BF</div>
            </div>
            <h1 className="text-blue-900 text-3xl font-black mt-6">{t.blueFarm}</h1>
            <p className="text-cyan-700 text-sm mt-2 italic font-medium">{t.intelligenceBeneath}</p>
          </div>
          <div className="space-y-4">
            <button className="w-full py-4 bg-white border-2 border-blue-500 rounded-3xl text-lg font-bold text-blue-600 transition-all button-press flex items-center justify-center gap-3 shadow-sm">
              <span className="text-2xl">🔍</span>
              {t.continueWithGoogle}
            </button>
            <button onClick={() => setScreen('onboarding')} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold transition-all button-press flex items-center justify-center gap-3 shadow-lg blue-glow">
              <span className="text-2xl">📱</span>
              {t.continueWithPhone}
            </button>
          </div>
          <p className="text-gray-700 text-center mt-8 font-medium">
            {t.firstTime} <button onClick={() => setScreen('onboarding')} className="font-bold text-blue-600">{t.signUpNow}</button>
          </p>
        </div>
      </div>
    );
  }

  // ONBOARDING FORM
  if (screen === 'onboarding') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6">
        <div className="max-w-md mx-auto mt-8">
          <h2 className="text-2xl font-black text-blue-900 mb-2 animate-fade-in">{t.tellUsAbout}</h2>
          <p className="text-cyan-700 mb-6 animate-fade-in stagger-1 font-medium">{t.helpYouMonitor}</p>
          
          <div className="bg-white rounded-3xl border-2 border-blue-100 p-6 space-y-4 animate-slide-up stagger-2 shadow-sm blue-glow">
            <input type="text" placeholder={t.farmerName} value={formData.farmerName} onChange={(e) => setFormData({...formData, farmerName: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 outline-none text-lg font-medium transition-all" />
            <input type="tel" placeholder={t.phoneNumber} value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 outline-none text-lg font-medium transition-all" />
            
            <div className="relative">
              <input type="text" placeholder={t.pinCode} value={formData.pincode} onChange={(e) => handlePincodeChange(e.target.value)} maxLength={6} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 outline-none text-lg font-medium transition-all" />
              {pincodeLoading && (
                <div className="absolute right-3 top-3">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              {pincodeLoading && <p className="text-xs text-blue-600 mt-1 font-medium">{t.detectingLocation}</p>}
              {pincodeSuccess && <p className="text-xs text-green-600 mt-1 font-bold flex items-center gap-1">✓ {t.locationDetected}</p>}
            </div>

            {formData.state && (
              <input type="text" placeholder={t.state} value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-green-200 bg-green-50/30 focus:border-cyan-500 outline-none text-lg font-medium transition-all animate-fade-in" />
            )}

            {formData.region && (
              <input type="text" placeholder={t.region} value={formData.region} onChange={(e) => setFormData({...formData, region: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-green-200 bg-green-50/30 focus:border-cyan-500 outline-none text-lg font-medium transition-all animate-fade-in" />
            )}

            <input type="text" placeholder={t.address} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 outline-none text-lg font-medium transition-all" />

            <select value={formData.pondType} onChange={(e) => setFormData({...formData, pondType: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium transition-all">
              <option value="">{t.pondType}</option>
              <option value="concrete">{t.concrete}</option>
              <option value="earthen">{t.earthen}</option>
              <option value="tank">{t.tank}</option>
            </select>

            <input type="number" placeholder={t.numberOfPonds} value={formData.numberOfPonds} onChange={(e) => setFormData({...formData, numberOfPonds: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium transition-all" />
            <input type="text" placeholder={t.primaryFish} value={formData.primaryFish} onChange={(e) => setFormData({...formData, primaryFish: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium transition-all" />
            <input type="text" placeholder={t.otherFish} value={formData.otherFish} onChange={(e) => setFormData({...formData, otherFish: e.target.value})} className="w-full px-4 py-3 rounded-2xl border-2 border-blue-100 focus:border-cyan-500 outline-none text-lg font-medium transition-all" />
          </div>
          
          <button onClick={() => setScreen('device-connect')} className="w-full mt-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg transition-all button-press blue-glow">
            {t.nextStep}
          </button>
        </div>
      </div>
    );
  }

  // DEVICE CONNECTION
  if (screen === 'device-connect') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="mb-8 animate-scale-in">
            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-cyan-100 to-blue-100 rounded-full flex items-center justify-center blue-glow">
              <span className="text-6xl">📡</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-blue-900 mb-4">{t.connectDevice}</h2>
          <p className="text-cyan-700 mb-8 font-medium">{t.trackRealTime}</p>
          <button onClick={() => setScreen('main')} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg transition-all button-press blue-glow">
            {t.scanQR}
          </button>
          <button onClick={() => setScreen('main')} className="w-full mt-4 py-4 bg-white border-2 border-blue-200 text-gray-700 rounded-3xl text-lg font-bold transition-all button-press">
            {t.skipForNow}
          </button>
        </div>
      </div>
    );
  }

  // MAIN APP
  if (screen === 'main') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50/50 to-white">
        <TourOverlay />
        
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-500/90 to-blue-600/90 backdrop-blur-md p-4 flex items-center justify-between sticky top-0 z-20 shadow-lg">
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
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/30">
              <div className="w-2 h-2 bg-green-400 rounded-full live-pulse"></div>
              <span className="text-white text-xs font-black uppercase tracking-wider">{t.live}</span>
            </div>
            <button id="settings" onClick={() => setSelectedTab('settings')} className="text-2xl button-press text-white">
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>

        {selectedTab === 'dashboard' && (
          <div className="pb-24 px-4 pt-6 max-w-6xl mx-auto">
            {/* Smart Recommendations */}
            {recommendations.length > 0 && (
              <div id="recommendations" className="mb-6">
                <h3 className="font-black text-blue-900 text-xl mb-4">{t.smartRecommendations}</h3>
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="bg-white border-l-4 border-blue-500 rounded-3xl p-5 mb-4 shadow-sm blue-glow">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-600 text-xl">💡</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-black text-blue-900 mb-2">{rec.title}</h4>
                        <div className="mb-3">
                          <p className="text-sm font-bold text-cyan-800 mb-1">{t.possibleCauses}</p>
                          <ul className="text-sm text-gray-700 space-y-1 font-medium">
                            {rec.causes.map((cause, i) => <li key={i}>• {cause}</li>)}
                          </ul>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-cyan-800 mb-1">{t.recommendedActions}</p>
                          <ul className="text-sm text-gray-700 space-y-1 font-medium">
                            {rec.actions.map((action, i) => <li key={i}>✓ {action}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Live Parameters */}
            <div id="parameters">
              <h3 className="font-black text-blue-900 text-xl mb-4">{t.liveParameters}</h3>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {parameters.map((param, idx) => {
                  const percentage = ((param.value - param.range[0]) / (param.range[1] - param.range[0])) * 100;
                  const isInRange = param.value >= param.range[0] && param.value <= param.range[1];
                  const isFlipped = flippedCards[param.id];
                  
                  return (
                    <div key={param.id} className={`flip-card ${isFlipped ? 'flipped' : ''}`} onClick={() => setFlippedCards({...flippedCards, [param.id]: !isFlipped})} style={{ minHeight: '280px' }}>
                      <div className="flip-card-inner">
                        <div className="flip-card-front bg-white rounded-3xl p-4 border border-blue-100 shadow-sm blue-glow flex flex-col justify-between">
                          <div>
                            <div className="flex justify-center mb-3">
                              <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                                <span className="text-3xl">{param.icon}</span>
                              </div>
                            </div>
                            <h3 className="text-sm font-black text-blue-900 text-center mb-2">{param.name}</h3>
                            <div className="text-center mb-3">
                              <div className="flex items-baseline justify-center gap-1">
                                <span className="text-3xl font-black text-blue-900">{param.value}</span>
                                <span className="text-xs font-bold text-cyan-600">{param.unit}</span>
                              </div>
                            </div>
                            <div className="flex justify-center mb-3">
                              <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full ${isInRange ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                                {isInRange ? t.normal : t.warning}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="h-2 w-full bg-blue-50 rounded-full overflow-hidden">
                              <div className={`h-full transition-all ${isInRange ? 'bg-gradient-to-r from-cyan-500 to-green-500' : 'bg-gradient-to-r from-amber-500 to-red-500'}`} style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}></div>
                            </div>
                            <div className="flex justify-between mt-2 text-xs font-bold text-cyan-600">
                              <span>{param.range[0]}</span>
                              <span>{param.range[1]}</span>
                            </div>
                            <p className="text-center text-xs text-blue-400 mt-2 tap-hint font-medium">{t.tapForDetails} →</p>
                          </div>
                        </div>
                        <div className="flip-card-back bg-gradient-to-br from-cyan-600 to-blue-700 rounded-3xl p-4 overflow-y-auto shadow-xl text-white">
                          <div className="space-y-2 text-xs">
                            <section>
                              <p className="font-bold text-cyan-100 uppercase text-[9px] mb-1">📖 {t.whatIsThis}</p>
                              <p className="font-medium text-white text-[11px]">{param.whatIsThis}</p>
                            </section>
                            <section>
                              <p className="font-bold text-cyan-100 uppercase text-[9px] mb-1">🐟 {t.whyItMatters}</p>
                              <p className="font-medium text-white text-[11px]">{param.whyMatters}</p>
                            </section>
                            <div className="bg-green-500/20 rounded-xl p-2">
                              <p className="font-bold text-green-100 uppercase text-[9px] mb-1">✓ {t.safeRange}</p>
                              <p className="font-black text-white text-xs">{param.safeRange}</p>
                            </div>
                            <section>
                              <p className="font-bold text-red-200 uppercase text-[9px] mb-1">📈 {t.ifTooHigh}</p>
                              <p className="font-medium text-white text-[11px]">{param.tooHigh}</p>
                            </section>
                            <section>
                              <p className="font-bold text-blue-200 uppercase text-[9px] mb-1">📉 {t.ifTooLow}</p>
                              <p className="font-medium text-white text-[11px]">{param.tooLow}</p>
                            </section>
                            <section>
                              <p className="font-bold text-amber-200 uppercase text-[9px] mb-1">🔍 {t.commonCauses}</p>
                              <p className="font-medium text-white text-[11px]">{param.causes}</p>
                            </section>
                            <div className="bg-blue-500/20 rounded-xl p-2">
                              <p className="font-bold text-blue-100 uppercase text-[9px] mb-1">⚡ {t.immediateActions}</p>
                              <p className="font-medium text-white text-[11px]">{param.actions}</p>
                            </div>
                            <div className="bg-yellow-500/20 rounded-xl p-2">
                              <p className="font-bold text-yellow-100 uppercase text-[9px] mb-1">💡 {t.didYouKnow}</p>
                              <p className="font-medium text-white text-[11px] italic">{param.funFact}</p>
                            </div>
                          </div>
                          <div className="absolute bottom-3 right-4 text-white/40 text-[9px] font-bold">{t.tapToReturn}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trends */}
            <div id="trends" className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-blue-900 text-xl">{t.trends}</h3>
                <div className="flex gap-2">
                  {['hourly', 'daily', 'weekly', 'monthly'].map(range => (
                    <button key={range} onClick={() => setTimeRange(range)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all button-press ${timeRange === range ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm' : 'bg-white text-cyan-700 border border-blue-200'}`}>
                      {t[range as keyof typeof t]}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-4">
                {parameters.map((param) => (
                  <div key={param.id} className="bg-white rounded-3xl p-5 border border-blue-100 shadow-sm blue-glow">
                    <h4 className="font-black text-blue-900 mb-3">{param.name}</h4>
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={generateMockData(param.id)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#0891b2' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#0891b2' }} domain={[param.range[0] - 1, param.range[1] + 1]} />
                        <Tooltip />
                        <ReferenceLine y={param.range[0]} stroke="#06b6d4" strokeDasharray="3 3" />
                        <ReferenceLine y={param.range[1]} stroke="#06b6d4" strokeDasharray="3 3" />
                        <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={3} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ))}
              </div>

              {/* Overall Summary */}
              <div className="mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-3xl p-6 border-2 border-blue-200 shadow-sm blue-glow">
                <h4 className="font-black text-blue-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  {t.overallActivity}
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-3">
                    <p className="text-xs text-cyan-700 font-bold mb-1">Avg pH</p>
                    <p className="text-lg font-black text-blue-900">7.3</p>
                  </div>
                  <div className="bg-white rounded-2xl p-3">
                    <p className="text-xs text-cyan-700 font-bold mb-1">Avg Temp</p>
                    <p className="text-lg font-black text-blue-900">27.8°C</p>
                  </div>
                  <div className="bg-white rounded-2xl p-3">
                    <p className="text-xs text-cyan-700 font-bold mb-1">Avg DO</p>
                    <p className="text-lg font-black text-blue-900">6.5 mg/L</p>
                  </div>
                  <div className="bg-white rounded-2xl p-3">
                    <p className="text-xs text-cyan-700 font-bold mb-1">Status</p>
                    <p className="text-lg font-black text-green-600">Healthy</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Add Device */}
            <div id="addDevice" className="mb-8">
              <button className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-3xl text-lg font-bold shadow-lg transition-all button-press blue-glow">
                + {t.addSwitchDevice}
              </button>
            </div>
          </div>
        )}

        {selectedTab === 'diseases' && (
          <div className="px-4 py-6 pb-24 max-w-6xl mx-auto">
            <h2 className="text-2xl font-black text-blue-900 mb-4">{t.diseasesNearMe}</h2>
            <div className="bg-blue-50 border-l-4 border-blue-500 rounded-3xl p-4 mb-6">
              <p className="text-blue-900 text-sm font-bold flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {t.reportedNearby}
              </p>
            </div>
            <div className="space-y-4">
              {diseaseData.map((disease, idx) => (
                <div key={idx} className="bg-white rounded-3xl overflow-hidden border border-blue-100 shadow-sm blue-glow">
                  <img src={disease.image} alt={disease.name} className="w-full h-48 object-cover" />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-black text-blue-900 text-lg">{disease.name}</h3>
                      <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-black">{disease.distance}</span>
                    </div>
                    <div className="mb-3">
                      <p className="text-sm font-bold text-cyan-800 mb-1">{t.symptoms}</p>
                      <p className="text-gray-700 text-sm font-medium">{disease.symptoms}</p>
                    </div>
                    <div className="mb-3">
                      <p className="text-sm font-bold text-cyan-800 mb-1">{t.whatToDo}</p>
                      <p className="text-gray-700 text-sm font-medium">{disease.whatToDo}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-cyan-800 mb-1">{t.prevention}</p>
                      <p className="text-gray-700 text-sm font-medium">{disease.prevention}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'market' && (
          <div className="px-4 py-6 pb-24 max-w-6xl mx-auto">
            <h2 className="text-2xl font-black text-blue-900 mb-6">{t.marketPrices}</h2>
            
            {/* Your Fish Prices */}
            <div className="mb-6">
              <h3 className="font-black text-blue-900 text-lg mb-3">{t.yourFishPrices}</h3>
              <div className="bg-white rounded-3xl border-2 border-blue-100 overflow-hidden shadow-sm blue-glow">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-cyan-50 to-blue-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-black text-blue-900">Species</th>
                      <th className="px-4 py-3 text-left text-sm font-black text-blue-900">Size</th>
                      <th className="px-4 py-3 text-right text-sm font-black text-blue-900">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-100">
                    {[
                      { species: 'Rohu', size: 'Small (500g)', price: 160 },
                      { species: 'Rohu', size: 'Medium (1kg)', price: 180 },
                      { species: 'Rohu', size: 'Large (2kg+)', price: 200 },
                      { species: 'Catla', size: 'Medium (1kg)', price: 220 },
                      { species: 'Catla', size: 'Large (2kg+)', price: 250 },
                      { species: 'Tilapia', size: 'Medium (500g)', price: 150 }
                    ].map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm font-bold text-gray-700">{item.species}</td>
                        <td className="px-4 py-3 text-xs font-medium text-gray-600">{item.size}</td>
                        <td className="px-4 py-3 text-right text-base font-black text-green-600">₹{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Regional Prices */}
            <div className="mb-6">
              <h3 className="font-black text-blue-900 text-lg mb-3">{t.regionalPrices}</h3>
              <div className="bg-white rounded-3xl border-2 border-blue-100 overflow-hidden shadow-sm blue-glow">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-cyan-50 to-blue-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-black text-blue-900">Species</th>
                      <th className="px-4 py-3 text-left text-sm font-black text-blue-900">Size</th>
                      <th className="px-4 py-3 text-right text-sm font-black text-blue-900">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-100">
                    {[
                      { species: 'Rohu', size: 'Medium (1kg)', price: 175 },
                      { species: 'Rohu', size: 'Large (2kg+)', price: 195 },
                      { species: 'Catla', size: 'Medium (1kg)', price: 215 },
                      { species: 'Catla', size: 'Large (2kg+)', price: 245 },
                      { species: 'Pomfret', size: 'Medium (400g)', price: 280 }
                    ].map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm font-bold text-gray-700">{item.species}</td>
                        <td className="px-4 py-3 text-xs font-medium text-gray-600">{item.size}</td>
                        <td className="px-4 py-3 text-right text-base font-black text-green-600">₹{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Where to Sell */}
            <div>
              <h3 className="font-black text-blue-900 text-lg mb-3">{t.whereToSell}</h3>
              <div className="space-y-4">
                {markets.map((market, idx) => (
                  <div key={idx} className="bg-white rounded-3xl p-5 border border-blue-100 shadow-sm blue-glow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-black text-blue-900 text-lg">{market.name}</h4>
                        <p className="text-cyan-700 text-sm font-medium flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {market.distance} {t.away}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-xs font-bold text-cyan-800 mb-2">{t.canSell}</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {market.species.map((item: any, i: number) => (
                          <div key={i} className="bg-blue-50 rounded-xl p-2 flex justify-between items-center">
                            <div>
                              <span className="text-sm font-bold text-gray-700 block">{item.name}</span>
                              <span className="text-xs text-gray-600 font-medium">{item.size}</span>
                            </div>
                            <span className="text-sm font-black text-green-600">₹{item.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <a 
                        href={`https://www.google.com/maps/search/${encodeURIComponent(market.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 button-press shadow-sm"
                      >
                        <Navigation className="w-4 h-4" />
                        {t.navigate}
                      </a>
                      <a 
                        href="tel:+911234567890"
                        className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 button-press shadow-sm"
                      >
                        <Phone className="w-4 h-4" />
                        {t.call}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'settings' && (
          <div className="px-4 py-6 pb-24 max-w-2xl mx-auto">
            {/* Farmer Profile */}
            <div className="bg-white rounded-3xl border-2 border-blue-100 p-6 mb-6 shadow-sm blue-glow">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-lg">
                  {formData.farmerName.charAt(0).toUpperCase() || 'F'}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-black text-blue-900">{formData.farmerName || 'Farmer Name'}</h3>
                  <p className="text-cyan-700 text-sm font-medium">{formData.phoneNumber || '+91 XXXXX XXXXX'}</p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between py-2 border-b border-blue-100">
                  <span className="text-sm font-bold text-cyan-800">PIN:</span>
                  <span className="text-sm font-medium text-gray-700">{formData.pincode || 'XXXXXX'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-blue-100">
                  <span className="text-sm font-bold text-cyan-800">State:</span>
                  <span className="text-sm font-medium text-gray-700">{formData.state || 'State'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-blue-100">
                  <span className="text-sm font-bold text-cyan-800">Region:</span>
                  <span className="text-sm font-medium text-gray-700">{formData.region || 'Region'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-blue-100">
                  <span className="text-sm font-bold text-cyan-800">Address:</span>
                  <span className="text-sm font-medium text-gray-700">{formData.address || 'Village'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-blue-100">
                  <span className="text-sm font-bold text-cyan-800">Primary Fish:</span>
                  <span className="text-sm font-medium text-gray-700">{formData.primaryFish || 'N/A'}</span>
                </div>
              </div>

              <button className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-bold button-press shadow-sm">
                ✏️ {t.editProfile}
              </button>
            </div>

            {/* App Settings */}
            <h3 className="font-black text-blue-900 text-lg mb-3">{t.appSettings}</h3>
            <div className="bg-white rounded-3xl border border-blue-100 divide-y shadow-sm mb-6 blue-glow">
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🔔</span>
                  <span className="font-bold text-blue-900">{t.notifications}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🎨</span>
                  <span className="font-bold text-blue-900">{t.appearance}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button onClick={() => setScreen('language')} className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🌐</span>
                  <span className="font-bold text-blue-900">{t.language}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📱</span>
                  <span className="font-bold text-blue-900">{t.changeAppIcon}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">⚡</span>
                  <span className="font-bold text-blue-900">{t.alertSettings}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🔊</span>
                  <span className="font-bold text-blue-900">{t.soundVibration}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📊</span>
                  <span className="font-bold text-blue-900">{t.units}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
            </div>

            {/* Data & Privacy */}
            <h3 className="font-black text-blue-900 text-lg mb-3">{t.dataPrivacy}</h3>
            <div className="bg-white rounded-3xl border border-blue-100 divide-y shadow-sm mb-6 blue-glow">
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🔒</span>
                  <span className="font-bold text-blue-900">{t.accountSecurity}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📥</span>
                  <span className="font-bold text-blue-900">{t.exportData}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">💾</span>
                  <span className="font-bold text-blue-900">{t.backupRestore}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🔄</span>
                  <span className="font-bold text-blue-900">{t.autoSync}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📴</span>
                  <span className="font-bold text-blue-900">{t.offlineMode}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
            </div>

            {/* Other */}
            <h3 className="font-black text-blue-900 text-lg mb-3">Device & Support</h3>
            <div className="bg-white rounded-3xl border border-blue-100 divide-y shadow-sm mb-6 blue-glow">
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📡</span>
                  <span className="font-bold text-blue-900">{t.addSwitchDevice}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">❓</span>
                  <span className="font-bold text-blue-900">{t.helpCenter}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
              <button className="w-full p-4 text-left flex items-center justify-between button-press hover:bg-blue-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">💬</span>
                  <span className="font-bold text-blue-900">{t.feedbackSupport}</span>
                </div>
                <span className="text-cyan-600">→</span>
              </button>
            </div>

            {/* About */}
            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-3xl border-2 border-blue-200 p-6 mb-6 shadow-sm blue-glow">
              <h3 className="font-black text-blue-900 text-xl mb-4 flex items-center gap-2">
                <span className="text-2xl">ℹ️</span>
                {t.aboutUs}
              </h3>
              <div className="text-gray-700 text-sm leading-relaxed font-medium space-y-3">
                {t.aboutUsText.split('\n\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <button onClick={() => setScreen('login')} className="w-full py-4 bg-white border-2 border-red-200 text-red-600 rounded-3xl text-lg font-bold transition-all button-press hover:bg-red-50 shadow-sm">
              {t.logout}
            </button>
          </div>
        )}

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-blue-100 px-6 py-3 z-40 shadow-lg">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <NavItem icon={<Home className="w-5 h-5" />} label={t.home} active={selectedTab === 'dashboard'} onClick={() => setSelectedTab('dashboard')} />
            <NavItem icon={<Activity className="w-5 h-5" />} label={t.diseases} active={selectedTab === 'diseases'} onClick={() => setSelectedTab('diseases')} />
            <NavItem icon={<TrendingUp className="w-5 h-5" />} label={t.market} active={selectedTab === 'market'} onClick={() => setSelectedTab('market')} />
            <NavItem icon={<Settings className="w-5 h-5" />} label={t.settings} active={selectedTab === 'settings'} onClick={() => setSelectedTab('settings')} />
          </div>
        </nav>
      </div>
    );
  }

  return null;
};

const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all rounded-2xl p-2 button-press ${active ? 'text-cyan-600' : 'text-gray-400'}`}>
    <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-cyan-50 border border-cyan-200' : ''}`}>{icon}</div>
    <span className={`text-[10px] font-bold ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
  </button>
);

export default BlueFarmApp;