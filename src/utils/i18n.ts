import type { LanguageCode } from '../types/index.ts';

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; native: string; speechLocale: string }> = [
  { code: 'en', label: 'English', native: 'EN', speechLocale: 'en-IN' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
];

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    appName: string;
    tagline: string;
    nav: {
      dashboard: string;
      crops: string;
      disease: string;
      weather: string;
      recommendations: string;
      market: string;
      profile: string;
      login: string;
      moreTools: string;
    };
    dashboard: {
      welcomeGuest: string;
      welcomeFarmer: string;
      subtitle: string;
      quickActionsTitle: string;
      detectDisease: string;
      detectDiseaseDesc: string;
      cropAdvisor: string;
      cropAdvisorDesc: string;
      weatherForecast: string;
      weatherForecastDesc: string;
      marketPrices: string;
      marketPricesDesc: string;
      askAssistant: string;
      askAssistantDesc: string;
      recentScans: string;
      noScansYet: string;
      scanFirstLeaf: string;
      seasonalTips: string;
      alertsTitle: string;
      weatherSnapshot: string;
      humidity: string;
      rainChance: string;
      wind: string;
    };
    disease: {
      title: string;
      subtitle: string;
      selectCrop: string;
      takePhoto: string;
      uploadImage: string;
      trySample: string;
      analyzeBtn: string;
      analyzing: string;
      guestHint: string;
      clearPhoto: string;
    };
    bot: {
      name: string;
      subtitle: string;
      placeholder: string;
      send: string;
      micStart: string;
      micStop: string;
      clear: string;
      greeting: string;
      starter1: string;
      starter2: string;
      starter3: string;
    };
    common: {
      retry: string;
      loading: string;
      save: string;
      cancel: string;
      signIn: string;
      logout: string;
      guestMode: string;
    };
  }
> = {
  en: {
    appName: 'KrishiMitra AI',
    tagline: 'Smart Farming, Better Harvests.',
    nav: {
      dashboard: 'Home',
      crops: 'Crops',
      disease: 'Disease Scan',
      weather: 'Weather',
      recommendations: 'Crop Advisor',
      market: 'Market Prices',
      profile: 'Profile',
      login: 'Sign In',
      moreTools: 'Farming Tools',
    },
    dashboard: {
      welcomeGuest: 'Namaste, Farmer Friend',
      welcomeFarmer: 'Namaste',
      subtitle: 'Your daily field intelligence for crop health, local weather, and mandi prices.',
      quickActionsTitle: 'Quick Actions',
      detectDisease: 'Detect Plant Disease',
      detectDiseaseDesc: 'Take or upload a leaf photo for screening',
      cropAdvisor: 'Crop Recommendations',
      cropAdvisorDesc: 'Match crops to soil NPK, pH, and season',
      weatherForecast: 'Weather Forecast',
      weatherForecastDesc: '7-day forecast & irrigation advisories',
      marketPrices: 'Market Prices',
      marketPricesDesc: 'Compare mandi min, max & modal rates',
      askAssistant: 'Ask AI Agriculture Assistant',
      askAssistantDesc: 'Chat or speak with KrishiBot in 4 languages',
      recentScans: 'Recent Disease Scans',
      noScansYet: 'No saved plant scans yet. Sign in and scan a leaf to track field health over time.',
      scanFirstLeaf: 'Scan a Leaf Now',
      seasonalTips: 'Seasonal Farming Tips',
      alertsTitle: 'Field & Weather Alerts',
      weatherSnapshot: 'Local Weather',
      humidity: 'Humidity',
      rainChance: 'Rain Prob.',
      wind: 'Wind',
    },
    disease: {
      title: 'AI Plant Disease Screening',
      subtitle: 'Capture or upload a clear close-up photo of an affected leaf in natural daylight.',
      selectCrop: 'Select Crop',
      takePhoto: 'Open Camera',
      uploadImage: 'Upload from Gallery',
      trySample: 'Load Sample Tomato Leaf',
      analyzeBtn: 'Analyze Leaf Image',
      analyzing: 'Screening leaf image...',
      guestHint: 'You are in guest mode. Screening works right away — sign in to save reports to your farm history.',
      clearPhoto: 'Remove Photo',
    },
    bot: {
      name: 'KrishiBot',
      subtitle: 'Multilingual AI Farming Assistant',
      placeholder: 'Ask about crop care, soil health, pests, or irrigation...',
      send: 'Send',
      micStart: 'Speak question',
      micStop: 'Stop listening',
      clear: 'Clear chat',
      greeting: 'Namaste! I am KrishiBot. Ask me any farming, soil, irrigation, or plant health question in English, Hindi, Telugu, or Kannada.',
      starter1: 'How do I prevent early blight in tomatoes?',
      starter2: 'When is the best time to irrigate wheat?',
      starter3: 'How can I improve soil organic carbon naturally?',
    },
    common: {
      retry: 'Retry',
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      signIn: 'Sign In',
      logout: 'Logout',
      guestMode: 'Guest Mode',
    },
  },
  hi: {
    appName: 'कृषिमित्र AI',
    tagline: 'स्मार्ट खेती, बेहतर उपज।',
    nav: {
      dashboard: 'होम',
      crops: 'फसलें',
      disease: 'रोग जांच',
      weather: 'मौसम',
      recommendations: 'फसल सलाह',
      market: 'मंडी भाव',
      profile: 'प्रोफ़ाइल',
      login: 'लॉगिन',
      moreTools: 'कृषि उपकरण',
    },
    dashboard: {
      welcomeGuest: 'नमस्ते, किसान मित्र',
      welcomeFarmer: 'नमस्ते',
      subtitle: 'फसल स्वास्थ्य, स्थानीय मौसम और मंडी भाव की दैनिक जानकारी।',
      quickActionsTitle: 'त्वरित सेवाएं',
      detectDisease: 'पौधे के रोग की जांच',
      detectDiseaseDesc: 'पत्ती की फोटो लेकर प्रारंभिक जांच करें',
      cropAdvisor: 'फसल सुझाव',
      cropAdvisorDesc: 'मिट्टी, pH और मौसम के अनुसार फसल चुनें',
      weatherForecast: 'मौसम पूर्वानुमान',
      weatherForecastDesc: '7-दिन का मौसम और सिंचाई सलाह',
      marketPrices: 'मंडी बाजार भाव',
      marketPricesDesc: 'न्यूनतम, अधिकतम और मॉडल भाव देखें',
      askAssistant: 'AI कृषि सहायक से पूछें',
      askAssistantDesc: 'कृषिबॉट से अपनी भाषा में बात करें',
      recentScans: 'हाल की रोग जांच',
      noScansYet: 'अभी कोई सहेजी गई जांच नहीं है। इतिहास सहेजने के लिए लॉगिन करें।',
      scanFirstLeaf: 'अभी जांच करें',
      seasonalTips: 'मौसमी खेती सुझाव',
      alertsTitle: 'खेत और मौसम चेतावनी',
      weatherSnapshot: 'स्थानीय मौसम',
      humidity: 'नमी',
      rainChance: 'बारिश संभावना',
      wind: 'हवा',
    },
    disease: {
      title: 'AI पौधा रोग जांच',
      subtitle: 'साफ रोशनी में प्रभावित पत्ती की नजदीकी फोटो लें या अपलोड करें।',
      selectCrop: 'फसल चुनें',
      takePhoto: 'कैमरा खोलें',
      uploadImage: 'गैलरी से चुनें',
      trySample: 'उदाहरण टमाटर पत्ती देखें',
      analyzeBtn: 'फोटो की जांच करें',
      analyzing: 'पत्ती की जांच हो रही है...',
      guestHint: 'आप अतिथि मोड में हैं। जांच तुरंत काम करती है — रिपोर्ट सहेजने के लिए लॉगिन करें।',
      clearPhoto: 'फोटो हटाएं',
    },
    bot: {
      name: 'कृषिबॉट',
      subtitle: 'बहुभाषी AI कृषि सहायक',
      placeholder: 'फसल देखभाल, मिट्टी या सिंचाई के बारे में पूछें...',
      send: 'भेजें',
      micStart: 'बोलकर पूछें',
      micStop: 'सुनना बंद करें',
      clear: 'चैट साफ करें',
      greeting: 'नमस्ते! मैं कृषिबॉट हूँ। आप हिन्दी, अंग्रेजी, तेलुगु या कन्नड़ में खेती से जुड़ा कोई भी प्रश्न पूछ सकते हैं।',
      starter1: 'टमाटर में अगेती झुलसा रोग से कैसे बचें?',
      starter2: 'गेहूं में पहली सिंचाई कब करनी चाहिए?',
      starter3: 'मिट्टी की उर्वरता प्राकृतिक रूप से कैसे बढ़ाएं?',
    },
    common: {
      retry: 'पुनः प्रयास करें',
      loading: 'लोड हो रहा है...',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      signIn: 'लॉगिन करें',
      logout: 'लॉगआउट',
      guestMode: 'अतिथि मोड',
    },
  },
  te: {
    appName: 'కృషిమిత్ర AI',
    tagline: 'స్మార్ట్ వ్యవసాయం, మెరుగైన దిగుబడి.',
    nav: {
      dashboard: 'హోమ్',
      crops: 'పంటలు',
      disease: 'తెగులు పరీక్ష',
      weather: 'వాతావరణం',
      recommendations: 'పంట సలహా',
      market: 'మార్కెట్ ధరలు',
      profile: 'ప్రొఫైల్',
      login: 'లాగిన్',
      moreTools: 'వ్యవసాయ సేవలు',
    },
    dashboard: {
      welcomeGuest: 'నమస్కారం, రైతు మిత్రమా',
      welcomeFarmer: 'నమస్కారం',
      subtitle: 'పంట ఆరోగ్యం, స్థానిక వాతావరణం మరియు మార్కెట్ ధరల రోజువారీ సమాచారం.',
      quickActionsTitle: 'ప్రధాన సేవలు',
      detectDisease: 'పంట తెగులు గుర్తింపు',
      detectDiseaseDesc: 'ఆకు ఫోటో తీసి ప్రాథమిక పరీక్ష చేయండి',
      cropAdvisor: 'పంట సిఫార్సులు',
      cropAdvisorDesc: 'నేల NPK, pH మరియు సీజన్ ఆధారంగా పంటలు',
      weatherForecast: 'వాతావరణ సమాచారం',
      weatherForecastDesc: '7 రోజుల సూచన మరియు నీటిపారుదల సలహా',
      marketPrices: 'మండీ మార్కెట్ ధరలు',
      marketPricesDesc: 'కనిష్ట, గరిష్ట మరియు మోడల్ ధరలు చూడండి',
      askAssistant: 'AI వ్యవసాయ సహాయకుడిని అడగండి',
      askAssistantDesc: 'తెలుగులో కృషిబాట్‌తో మాట్లాడండి',
      recentScans: 'ఇటీవలి తెగులు పరీక్షలు',
      noScansYet: 'ఇంకా సేవ్ చేసిన పరీక్షలు లేవు. చరిత్రను భద్రపరచడానికి లాగిన్ చేయండి.',
      scanFirstLeaf: 'ఇప్పుడే పరీక్షించండి',
      seasonalTips: 'సీజనల్ వ్యవసాయ సూచనలు',
      alertsTitle: 'వాతావరణ మరియు పంట హెచ్చరికలు',
      weatherSnapshot: 'స్థానిక వాతావరణం',
      humidity: 'తేమ',
      rainChance: 'వర్షం అవకాశం',
      wind: 'గాలి వేగం',
    },
    disease: {
      title: 'AI పంట తెగులు పరీక్ష',
      subtitle: 'పగటి వెలుతురులో ఆకు యొక్క స్పష్టమైన ఫోటోను తీయండి లేదా అప్‌లోడ్ చేయండి.',
      selectCrop: 'పంటను ఎంచుకోండి',
      takePhoto: 'కెమెరా తెరవండి',
      uploadImage: 'గ్యాలరీ నుండి ఎంచుకోండి',
      trySample: 'నమూనా టమోటా ఆకు చూడండి',
      analyzeBtn: 'ఆకు ఫోటోను పరీక్షించండి',
      analyzing: 'ఆకును పరిశీలిస్తున్నాము...',
      guestHint: 'మీరు గెస్ట్ మోడ్‌లో ఉన్నారు. పరీక్ష వెంటనే పనిచేస్తుంది — రిపోర్టులు సేవ్ చేయడానికి లాగిన్ చేయండి.',
      clearPhoto: 'ఫోటో తీసివేయండి',
    },
    bot: {
      name: 'కృషిబాట్',
      subtitle: 'బహుభాషా AI వ్యవసాయ సహాయకుడు',
      placeholder: 'పంట సంరక్షణ, నేల ఆరోగ్యం లేదా నీటిపారుదల గురించి అడగండి...',
      send: 'పంపండి',
      micStart: 'మాట్లాడి అడగండి',
      micStop: 'ఆపండి',
      clear: 'చాట్ క్లియర్ చేయండి',
      greeting: 'నమస్కారం! నేను కృషిబాట్. తెలుగు, ఇంగ్లీష్, హిందీ లేదా కన్నడలో మీ వ్యవసాయ ప్రశ్నలను అడగవచ్చు.',
      starter1: 'టమోటాలో ఎర్లీ బ్లైట్ తెగులును ఎలా నివారించాలి?',
      starter2: 'వరికి నీరు ఎప్పుడు పెట్టడం మంచిది?',
      starter3: 'నేల సారాన్ని సహజంగా ఎలా పెంచాలి?',
    },
    common: {
      retry: 'మళ్ళీ ప్రయత్నించండి',
      loading: 'లోడ్ అవుతోంది...',
      save: 'సేవ్ చేయండి',
      cancel: 'రద్దు చేయండి',
      signIn: 'లాగిన్',
      logout: 'లాగౌట్',
      guestMode: 'గెస్ట్ మోడ్',
    },
  },
  kn: {
    appName: 'ಕೃಷಿಮಿತ್ರ AI',
    tagline: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ, ಉತ್ತಮ ಬೆಳೆ.',
    nav: {
      dashboard: 'ಮುಖಪುಟ',
      crops: 'ಬೆಳೆಗಳು',
      disease: 'ರೋಗ ಪರೀಕ್ಷೆ',
      weather: 'ಹವಾಮಾನ',
      recommendations: 'ಬೆಳೆ ಸಲಹೆ',
      market: 'ಮಾರುಕಟ್ಟೆ ದರ',
      profile: 'ಪ್ರೊಫೈಲ್',
      login: 'ಲಾಗಿನ್',
      moreTools: 'ಕೃಷಿ ಸೇವೆಗಳು',
    },
    dashboard: {
      welcomeGuest: 'ನಮಸ್ಕಾರ, ರೈತ ಮಿತ್ರ',
      welcomeFarmer: 'ನಮಸ್ಕಾರ',
      subtitle: 'ಬೆಳೆ ಆರೋಗ್ಯ, ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ದರಗಳ ದೈನಂದಿನ ಮಾಹಿತಿ.',
      quickActionsTitle: 'ತ್ವರಿತ ಸೇವೆಗಳು',
      detectDisease: 'ಸಸ್ಯ ರೋಗ ಪತ್ತೆ',
      detectDiseaseDesc: 'ಎಲೆಯ ಫೋಟೋ ತೆಗೆದು ಪ್ರಾಥಮಿಕ ತಪಾಸಣೆ ಮಾಡಿ',
      cropAdvisor: 'ಬೆಳೆ ಶಿಫಾರಸುಗಳು',
      cropAdvisorDesc: 'ಮಣ್ಣಿನ NPK, pH ಮತ್ತು ಋತುವಿಗೆ ತಕ್ಕ ಬೆಳೆಗಳು',
      weatherForecast: 'ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
      weatherForecastDesc: '7 ದಿನಗಳ ಹವಾಮಾನ ಮತ್ತು ನೀರಾವರಿ ಸಲಹೆ',
      marketPrices: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
      marketPricesDesc: 'ಕನಿಷ್ಠ, ಗರಿಷ್ಠ ಮತ್ತು ಮಾದರಿ ದರಗಳನ್ನು ಹೋಲಿಸಿ',
      askAssistant: 'AI ಕೃಷಿ ಸಹಾಯಕರನ್ನು ಕೇಳಿ',
      askAssistantDesc: 'ಕನ್ನಡದಲ್ಲಿ ಕೃಷಿಬಾಟ್ ಜೊತೆ ಮಾತನಾಡಿ',
      recentScans: 'ಇತ್ತೀಚಿನ ರೋಗ ತಪಾಸಣೆಗಳು',
      noScansYet: 'ಇನ್ನೂ ಉಳಿಸಿದ ತಪಾಸಣೆಗಳಿಲ್ಲ. ವರದಿಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.',
      scanFirstLeaf: 'ಈಗಲೇ ಪರೀಕ್ಷಿಸಿ',
      seasonalTips: 'ಋತುಮಾನದ ಕೃಷಿ ಸಲಹೆಗಳು',
      alertsTitle: 'ಕ್ಷೇತ್ರ ಮತ್ತು ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು',
      weatherSnapshot: 'ಸ್ಥಳೀಯ ಹವಾಮಾನ',
      humidity: 'ತೇವಾಂಶ',
      rainChance: 'ಮಳೆ ಸಾಧ್ಯತೆ',
      wind: 'ಗಾಳಿ ವೇಗ',
    },
    disease: {
      title: 'AI ಸಸ್ಯ ರೋಗ ತಪಾಸಣೆ',
      subtitle: 'ಬೆಳಕಿನಲ್ಲಿ ಬಾಧಿತ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      selectCrop: 'ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ',
      takePhoto: 'ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ',
      uploadImage: 'ಗ್ಯಾಲರಿಯಿಂದ ಆರಿಸಿ',
      trySample: 'ಮಾದರಿ ಟೊಮ್ಯಾಟೊ ಎಲೆ ಪರೀಕ್ಷಿಸಿ',
      analyzeBtn: 'ಎಲೆ ಫೋಟೋ ವಿಶ್ಲೇಷಿಸಿ',
      analyzing: 'ಎಲೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      guestHint: 'ನೀವು ಅತಿಥಿ ಮೋಡ್‌ನಲ್ಲಿದ್ದೀರಿ. ತಪಾಸಣೆ ತಕ್ಷಣ ಕೆಲಸ ಮಾಡುತ್ತದೆ — ವರದಿಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.',
      clearPhoto: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
    },
    bot: {
      name: 'ಕೃಷಿಬಾಟ್',
      subtitle: 'ಬಹುಭಾಷಾ AI ಕೃಷಿ ಸಹಾಯಕ',
      placeholder: 'ಬೆಳೆ ಆರೈಕೆ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಅಥವಾ ನೀರಾವರಿ ಬಗ್ಗೆ ಕೇಳಿ...',
      send: 'ಕಳುಹಿಸಿ',
      micStart: 'ಮಾತನಾಡಿ ಕೇಳಿ',
      micStop: 'ನಿಲ್ಲಿಸಿ',
      clear: 'ಚಾಟ್ ಅಳಿಸಿ',
      greeting: 'ನಮಸ್ಕಾರ! ನಾನು ಕೃಷಿಬಾಟ್. ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ತೆಲುಗಿನಲ್ಲಿ ಕೃಷಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು.',
      starter1: 'ಟೊಮ್ಯಾಟೊ ಎಲೆ ಚುಕ್ಕೆ ರೋಗವನ್ನು ತಡೆಯುವುದು ಹೇಗೆ?',
      starter2: 'ಭತ್ತಕ್ಕೆ ನೀರು ಹಾಯಿಸಲು ಉತ್ತಮ ಸಮಯ ಯಾವುದು?',
      starter3: 'ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ನೈಸರ್ಗಿಕವಾಗಿ ಹೆಚ್ಚಿಸುವುದು ಹೇಗೆ?',
    },
    common: {
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      save: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      signIn: 'ಲಾಗಿನ್',
      logout: 'ಲಾಗೌಟ್',
      guestMode: 'ಅತಿಥಿ ಮೋಡ್',
    },
  },
};
