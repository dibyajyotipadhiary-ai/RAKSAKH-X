import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores";
import "./rakshak-intro-auth.css";

/* =================================================
   22 OFFICIAL SCHEDULED LANGUAGES DICTIONARY
================================================= */
const translations: Record<string, Record<string, any>> = {
  en: {
    p1TopLeft: "SYSTEM READY",
    p1TopRight: "NATIONAL RESPONSE NETWORK",
    p1Welcome: "WELCOME TO",
    p1Boot1: "INITIALIZING SECURE CORE...",
    p1Boot2: "ESTABLISHING NATIONAL LINK...",
    p1Boot3: "RAKSHAK-X READY",
    p1Tagline: "<span>DETECT EARLY</span> <i>•</i> <span>DECIDE SMART</span> <i>•</i> <span>STAY SAFE</span>",
    p1BottomLeft: "SECURE NATIONAL ACCESS",
    p1Skip: "ENTER CONSOLE",
    navSignIn: "SIGN IN",
    navRegister: "REGISTER",
    navGrid: "24x7 ACTIVE",
    systemStatus: "SYSTEM STATUS: OPERATIONAL",
    active: "ACTIVE",
    authHeader: "SECURE ACCESS",
    registerTitle: "CREATE ACCOUNT",
    emailPlaceholder: "Official Defense Email ID",
    phonePlaceholder: "10-Digit Mobile Number",
    emailTab: "EMAIL",
    phoneTab: "MOBILE NUMBER",
    password: "Password",
    confirm: "Confirm Password",
    otp: "Enter 6-Digit OTP",
    forgot: "Forgot Password?",
    signinButton: "SIGN IN",
    registerButton: "REGISTER NODE",
    continueWith: "OR CONTINUE WITH",
    newPrompt: "New to RAKSHAK-X?",
    alreadyPrompt: "Already registered?",
    create: "Create Account",
    signInAction: "Sign In",
    sendOtp: "SEND OTP",
    otpSent: "OTP sent via secure network.",
    otpRequired: "Please enter the OTP.",
    hudLeft: "NATIONAL DEFENSE // ENCRYPTED NODE",
    hudRight: "QUANTUM PROTOCOL // LEVEL-4 ACCESS",
    bottomHud: "NATIONAL DEFENSE GRID ACTIVE",
    footerSecure: "END-TO-END QUANTUM SECURE LINK",
    processing: [
      "CONNECTING TO SECURE GRID...",
      "VERIFYING NATIONAL IDENTITY...",
      "ANALYZING SECURITY CREDENTIALS...",
      "ENCRYPTED CHANNEL ESTABLISHED...",
      "IDENTITY VERIFIED...",
    ],
    success: "Secure Access Granted",
    successLabel: "AUTHENTICATION SUCCESSFUL",
    command: "COMMAND CENTER",
    commandReady: "COMMAND CENTER READY ✓",
  },
  hi: {
    p1TopLeft: "सिस्टम तैयार",
    p1TopRight: "राष्ट्रीय प्रतिक्रिया नेटवर्क",
    p1Welcome: "स्वागत है",
    p1Boot1: "सुरक्षित कोर प्रारंभ हो रहा है...",
    p1Boot2: "राष्ट्रीय संपर्क स्थापित हो रहा है...",
    p1Boot3: "रक्षक-X तैयार है",
    p1Tagline: "<span>जल्दी पहचानें</span> <i>•</i> <span>सटीक निर्णय लें</span> <i>•</i> <span>सुरक्षित रहें</span>",
    p1BottomLeft: "सुरक्षित राष्ट्रीय पहुंच",
    p1Skip: "कंसोल में प्रवेश करें",
    navSignIn: "साइन इन",
    navRegister: "पंजीकरण",
    navGrid: "24x7 सक्रिय",
    systemStatus: "सिस्टम स्थिति: चालू है",
    active: "सक्रिय",
    authHeader: "सुरक्षित पहुंच",
    registerTitle: "खाता बनाएं",
    emailPlaceholder: "आधिकारिक रक्षा ईमेल आईडी",
    phonePlaceholder: "10 अंकों का मोबाइल नंबर",
    emailTab: "ईमेल",
    phoneTab: "मोबाइल नंबर",
    password: "पासवर्ड",
    confirm: "पासवर्ड की पुष्टि करें",
    otp: "6 अंकों का OTP दर्ज करें",
    forgot: "पासवर्ड भूल गए?",
    signinButton: "साइन इन करें",
    registerButton: "पंजीकरण करें",
    continueWith: "या इसके साथ जारी रखें",
    newPrompt: "रक्षक-X पर नए हैं?",
    alreadyPrompt: "पहले से पंजीकृत हैं?",
    create: "खाता बनाएं",
    signInAction: "साइन इन करें",
    sendOtp: "OTP भेजें",
    otpSent: "OTP सफलतापूर्वक भेजा गया।",
    otpRequired: "कृपया OTP दर्ज करें।",
    hudLeft: "राष्ट्रीय सुरक्षा // एन्क्रिप्टेड नोड",
    hudRight: "क्वांटम प्रोटोकॉल // स्तर-4 पहुंच",
    bottomHud: "राष्ट्रीय सुरक्षा ग्रिड सक्रिय",
    footerSecure: "एंड-टू-एंड क्वांटम सुरक्षित लिंक",
    processing: [
      "सुरक्षित ग्रिड से जुड़ रहा है...",
      "राष्ट्रीय पहचान सत्यापित हो रही है...",
      "सुरक्षा प्रमाण जांचे जा रहे हैं...",
      "एन्क्रिप्टेड चैनल स्थापित...",
      "पहचान सत्यापित...",
    ],
    success: "सुरक्षित प्रवेश प्रदान किया गया",
    successLabel: "प्रमाणीकरण सफल रहा",
    command: "कमांड सेंटर",
    commandReady: "कमांड सेंटर तैयार ✓",
  },
  bn: {
    p1TopLeft: "সিস্টেম প্রস্তুত",
    p1TopRight: "জাতীয় প্রতিক্রিয়া নেটওয়ার্ক",
    p1Welcome: "স্বাগতম",
    p1Boot1: "সুরক্ষিত কোর চালু হচ্ছে...",
    p1Boot2: "জাতীয় সংযোগ স্থাপিত হচ্ছে...",
    p1Boot3: "রক্ষক-X প্রস্তুত",
    p1Tagline: "<span>দ্রুত শনাক্ত করুন</span> <i>•</i> <span>সঠিক সিদ্ধান্ত নিন</span> <i>•</i> <span>নিরাপদ থাকুন</span>",
    p1BottomLeft: "সুরক্ষিত জাতীয় প্রবেশাধিকার",
    p1Skip: "কনসোলে প্রবেশ করুন",
    navSignIn: "সাইন ইন",
    navRegister: "নিবন্ধন",
    navGrid: "২৪x৭ সক্রিয়",
    systemStatus: "সিস্টেম স্থিতি: সক্রিয়",
    active: "সক্রিয়",
    authHeader: "নিরাপদ অ্যাক্সেস",
    registerTitle: "অ্যাকাউন্ট তৈরি করুন",
    emailPlaceholder: "অফিসিয়াল প্রতিরক্ষা ইমেল",
    phonePlaceholder: "১০ সংখ্যার মোবাইল নম্বর",
    emailTab: "ইমেল",
    phoneTab: "মোবাইল নম্বর",
    password: "পাসওয়ার্ড",
    confirm: "পাসওয়ার্ড নিশ্চিত করুন",
    otp: "৬ সংখ্যার OTP লিখুন",
    forgot: "পাসওয়ার্ড ভুলে গেছেন?",
    signinButton: "সাইন ইন করুন",
    registerButton: "নিবন্ধন করুন",
    continueWith: "অথবা চালিয়ে যান",
    newPrompt: "রক্ষক-X এ নতুন?",
    alreadyPrompt: "ইতিমধ্যে নিবন্ধিত?",
    create: "অ্যাকাউন্ট তৈরি করুন",
    signInAction: "সাইন ইন",
    sendOtp: "OTP পাঠান",
    otpSent: "OTP সফলভাবে পাঠানো হয়েছে।",
    otpRequired: "অনুগ্রহ করে OTP লিখুন।",
    hudLeft: "জাতীয় প্রতিরক্ষা // এনক্রিপ্ট করা নোড",
    hudRight: "কোয়ান্টাম প্রোটোকল // লেভেল-৪ অ্যাক্সেস",
    bottomHud: "জাতীয় প্রতিরক্ষা গ্রিড সক্রিয়",
    footerSecure: "এন্ড-টু-এন্ড কোয়ান্টাম নিরাপদ লিঙ্ক",
    processing: [
      "নিরাপদ গ্রিডে সংযোগ করা হচ্ছে...",
      "জাতীয় পরিচয় যাচাই করা হচ্ছে...",
      "নিরাপত্তা তথ্য বিশ্লেষণ করা হচ্ছে...",
      "এনক্রিপ্টেড চ্যানেল প্রতিষ্ঠিত...",
      "পরিচয় যাচাই সম্পন্ন...",
    ],
    success: "নিরাপদ প্রবেশ অনুমোদিত",
    successLabel: "প্রমাণীকরণ সফল হয়েছে",
    command: "কমান্ড সেন্টার",
    commandReady: "কমান্ড সেন্টার প্রস্তুত ✓",
  },
  te: {
    p1TopLeft: "సిస్టమ్ సిద్ధంగా ఉంది",
    p1TopRight: "జాతీయ ప్రతిస్పందన నెట్‌వర్క్",
    p1Welcome: "స్వాగతం",
    p1Boot1: "సురక్షిత కోర్ ప్రారంభమవుతోంది...",
    p1Boot2: "జాతీయ లింక్ ఏర్పాటు అవుతోంది...",
    p1Boot3: "రక్షక్-X సిద్ధంగా ఉంది",
    p1Tagline: "<span>ముందుగా గుర్తించండి</span> <i>•</i> <span>తెలివిగా నిర్ణయించండి</span> <i>•</i> <span>సురక్షితంగా ఉండండి</span>",
    p1BottomLeft: "సురక్షిత జాతీయ ప్రవేశం",
    p1Skip: "కన్సోల్‌లోకి ప్రవేశించండి",
    navSignIn: "సైన్ ఇన్",
    navRegister: "నమోదు",
    navGrid: "24x7 యాక్టివ్",
    systemStatus: "సిస్టమ్ స్థితి: పని చేస్తోంది",
    active: "యాక్టివ్",
    authHeader: "సురక్షిత యాక్సెస్",
    registerTitle: "ఖాతా సృష్టించండి",
    emailPlaceholder: "అధికారిక డిఫెన్స్ ఈమెయిల్ ID",
    phonePlaceholder: "10 అంకెల మొబైల్ సంఖ్య",
    emailTab: "ఈమెయిల్",
    phoneTab: "మొబైల్ నంబర్",
    password: "పాస్‌వర్డ్",
    confirm: "పాస్‌వర్డ్ నిర్ధారించండి",
    otp: "6 అంకెల OTP నమోదు చేయండి",
    forgot: "పాస్‌వర్డ్ మర్చిపోయారా?",
    signinButton: "సైన్ ఇన్",
    registerButton: "నమోదు చేయండి",
    continueWith: "లేదా కొనసాగండి",
    newPrompt: "రక్షక్-X కి కొత్తవారా?",
    alreadyPrompt: "ఇప్పటికే నమోదు చేసుకున్నారా?",
    create: "ఖాతా సృష్టించండి",
    signInAction: "సైన్ ఇన్",
    sendOtp: "OTP పంపండి",
    otpSent: "OTP విజయవంతంగా పంపబడింది.",
    otpRequired: "దయచేసి OTP నమోదు చేయండి.",
    hudLeft: "జాతీయ రక్షణ // ఎన్‌క్రిప్టెడ్ నోడ్",
    hudRight: "క్వాంటమ్ ప్రోటోకాల్ // లెవల్-4 యాక్సెస్",
    bottomHud: "జాతీయ రక్షణ గ్రిడ్ యాక్టివ్",
    footerSecure: "ఎండ్-టు-ఎండ్ క్వాంటమ్ సురక్షిత లింక్",
    processing: [
      "సురక్షిత నెట్‌వర్క్‌కు కనెక్ట్ అవుతోంది...",
      "జాతీయ గుర్తింపును ధృవీకరిస్తోంది...",
      "భద్రతా వివరాలను విశ్లేషిస్తోంది...",
      "ఎన్‌క్రిప్టెడ్ ఛానల్ స్థాపించబడింది...",
      "గుర్తింపు ధృవీకరించబడింది...",
    ],
    success: "సురక్షిత ప్రవేశం మంజూరు చేయబడింది",
    successLabel: "ధృవీకరణ విజయవంతమైంది",
    command: "కమాండ్ సెంటర్",
    commandReady: "కమాండ్ సెంటర్ సిద్ధంగా ఉంది ✓",
  },
  mr: {
    p1TopLeft: "प्रणाली सज्ज",
    p1TopRight: "राष्ट्रीय प्रतिसाद नेटवर्क",
    p1Welcome: "स्वागत आहे",
    p1Boot1: "सुरक्षित गाभा सुरू होत आहे...",
    p1Boot2: "राष्ट्रीय दुवा जोडला जात आहे...",
    p1Boot3: "रक्षक-X सज्ज आहे",
    p1Tagline: "<span>लवकर ओळखा</span> <i>•</i> <span>योग्य निर्णय घ्या</span> <i>•</i> <span>सुरक्षित राहा</span>",
    p1BottomLeft: "सुरक्षित राष्ट्रीय प्रवेश",
    p1Skip: "कन्सोलमध्ये प्रवेश करा",
    navSignIn: "साइन इन",
    navRegister: "नोंदणी",
    navGrid: "24x7 सक्रिय",
    systemStatus: "प्रणाली स्थिती: कार्यरत",
    active: "सक्रिय",
    authHeader: "सुरक्षित प्रवेश",
    registerTitle: "खाते तयार करा",
    emailPlaceholder: "अधिकृत संरक्षण ईमेल आयडी",
    phonePlaceholder: "10 अंकी मोबाईल नंबर",
    emailTab: "ईमेल",
    phoneTab: "मोबाईल नंबर",
    password: "पासवर्ड",
    confirm: "पासवर्ड पुष्टी करा",
    otp: "6 अंकी OTP टाका",
    forgot: "पासवर्ड विसरलात?",
    signinButton: "साइन इन",
    registerButton: "नोंदणी करा",
    continueWith: "किंवा यासह पुढे जा",
    newPrompt: "रक्षक-X वर नवीन आहात?",
    alreadyPrompt: "आधीच नोंदणीकृत आहात?",
    create: "खाते तयार करा",
    signInAction: "साइन इन",
    sendOtp: "OTP पाठवा",
    otpSent: "OTP यशस्वीरित्या पाठवला.",
    otpRequired: "कृपया OTP टाका.",
    hudLeft: "राष्ट्रीय संरक्षण // कूटबद्ध नोड",
    hudRight: "क्वांटम प्रोटोकॉल // स्तर-४ प्रवेश",
    bottomHud: "राष्ट्रीय संरक्षण ग्रिड सक्रिय",
    footerSecure: "एंड-टू-एंड क्वांटम सुरक्षित दुवा",
    processing: [
      "सुरक्षित ग्रिडशी जोडत आहे...",
      "राष्ट्रीय ओळख तपासत आहे...",
      "सुरक्षा माहिती तपासत आहे...",
      "एनक्रिप्टेड चॅनेल स्थापित...",
      "ओळख पडताळली...",
    ],
    success: "सुरक्षित प्रवेश मंजूर",
    successLabel: "प्रमाणीकरण यशस्वी",
    command: "कमांड सेंटर",
    commandReady: "कमांड सेंटर तयार ✓",
  },
  ta: {
    p1TopLeft: "அமைப்பு தயார்",
    p1TopRight: "தேசிய பதில் வலையமைப்பு",
    p1Welcome: "நல்வரவு",
    p1Boot1: "பாதுகாப்பான கோர் தொடங்குகிறது...",
    p1Boot2: "தேசிய இணைப்பு நிறுவப்படுகிறது...",
    p1Boot3: "ரக்ஷக்-X தயார்",
    p1Tagline: "<span>முன்கூட்டியே கண்டறி</span> <i>•</i> <span>புத்திசாலித்தனமாக முடிவுசெய்</span> <i>•</i> <span>பாதுகாப்பாக இரு</span>",
    p1BottomLeft: "பாதுகாப்பான தேசிய அணுகல்",
    p1Skip: "கன்சோலில் நுழையவும்",
    navSignIn: "உள்நுழை",
    navRegister: "பதிவு",
    navGrid: "24x7 செயலில்",
    systemStatus: "அமைப்பு நிலை: செயல்பாட்டில்",
    active: "செயலில்",
    authHeader: "பாதுகாப்பான அணுகல்",
    registerTitle: "கணக்கை உருவாக்கவும்",
    emailPlaceholder: "அதிகாரப்பூர்வ மின்னஞ்சல்",
    phonePlaceholder: "10 இலக்க மொபைல் எண்",
    emailTab: "மின்னஞ்சல்",
    phoneTab: "மொபைல் எண்",
    password: "கடவுச்சொல்",
    confirm: "கடவுச்சொல் உறுதிப்படுத்தவும்",
    otp: "6 இலக்க OTP உள்ளிடவும்",
    forgot: "கடவுச்சொல் மறந்துவிட்டதா?",
    signinButton: "உள்நுழை",
    registerButton: "பதிவு செய்",
    continueWith: "அல்லது தொடரவும்",
    newPrompt: "ரக்ஷக்-X க்கு புதியவரா?",
    alreadyPrompt: "ஏற்கனவே பதிவு செய்துள்ளீர்களா?",
    create: "கணக்கை உருவாக்கவும்",
    signInAction: "உள்நுழை",
    sendOtp: "OTP அனுப்பு",
    otpSent: "OTP அனுப்பப்பட்டது.",
    otpRequired: "OTP உள்ளிடவும்.",
    hudLeft: "தேசிய பாதுகாப்பு // என்க்ரிப்ட் செய்யப்பட்ட முனை",
    hudRight: "குவாண்டம் நெறிமுறை // நிலை-4 அணுகல்",
    bottomHud: "தேசிய பாதுகாப்பு கட்டமைப்பு செயலில்",
    footerSecure: "முழுமையான குவாண்டம் பாதுகாப்பான இணைப்பு",
    processing: [
      "பாதுகாப்பான கட்டமைப்புடன் இணைகிறது...",
      "தேசிய அடையாளத்தை சரிபார்க்கிறது...",
      "பாதுகாப்பு தகவல்களை பகுப்பாய்வு செய்கிறது...",
      "மறைகுறியாக்கப்பட்ட சேனல் நிறுவப்பட்டது...",
      "அடையாளம் சரிபார்க்கப்பட்டது...",
    ],
    success: "பாதுகாப்பான அணுகல் வழங்கப்பட்டது",
    successLabel: "அங்கீகாரம் வெற்றிகரமானது",
    command: "கட்டளை மையம்",
    commandReady: "கட்டளை மையம் தயார் ✓",
  },
  gu: {
    p1TopLeft: "સિસ્ટમ તૈયાર",
    p1TopRight: "રાષ્ટ્રીય પ્રતિસાદ નેટવર્ક",
    p1Welcome: "સ્વાગત છે",
    p1Boot1: "સુરક્ષિત કોર શરૂ થઈ રહ્યું છે...",
    p1Boot2: "રાષ્ટ્રીય લિંક જોડાઈ રહી છે...",
    p1Boot3: "રક્ષક-X તૈયાર છે",
    p1Tagline: "<span>વહેલા ઓળખો</span> <i>•</i> <span>સમજદારીથી નિર્ણય લો</span> <i>•</i> <span>સુરક્ષિત રહો</span>",
    p1BottomLeft: "સુરક્ષિત રાષ્ટ્રીય પ્રવેશ",
    p1Skip: "કન્સોલમાં પ્રવેશ કરો",
    navSignIn: "સાઇન ઇન",
    navRegister: "નોંધણી",
    navGrid: "24x7 સક્રિય",
    systemStatus: "સિસ્ટમ સ્થિતિ: કાર્યરત",
    active: "સક્રિય",
    authHeader: "સુરક્ષિત પ્રવેશ",
    registerTitle: "ખાતું બનાવો",
    emailPlaceholder: "સત્તાવાર સંરક્ષણ ઈમેલ ID",
    phonePlaceholder: "10 અંકનો મોબાઇલ નંબર",
    emailTab: "ઇમેઇલ",
    phoneTab: "મોબાઇલ નંબર",
    password: "પાસવર્ડ",
    confirm: "પાસવર્ડ પુષ્ટિ કરો",
    otp: "6 અંકનો OTP દાખલ કરો",
    forgot: "પાસવર્ડ ભૂલી ગયા?",
    signinButton: "સાઇન ઇન",
    registerButton: "નોંધણી કરો",
    continueWith: "અથવા ચાલુ રાખો",
    newPrompt: "રક્ષક-X પર નવા છો?",
    alreadyPrompt: "પહેલેથી નોંધાયેલા છો?",
    create: "ખાતું બનાવો",
    signInAction: "સાઇન ઇન",
    sendOtp: "OTP મોકલો",
    otpSent: "OTP મોકલવામાં આવ્યો છે.",
    otpRequired: "કૃપા કરીને OTP દાખલ કરો.",
    hudLeft: "રાષ્ટ્રીય સુરક્ષા // એન્ક્રિપ્ટેડ નોડ",
    hudRight: "ક્વોન્ટમ પ્રોટોકોલ // સ્તર-4 પ્રવેશ",
    bottomHud: "રાષ્ટ્રીય સુરક્ષા ગ્રીડ સક્રિય",
    footerSecure: "એન્ડ-ટુ-એન્ડ ક્વોન્ટમ સુરક્ષિત લિંક",
    processing: [
      "સુરક્ષિત નેટવર્ક સાથે જોડાઈ રહ્યું છે...",
      "રાષ્ટ્રીય ઓળખ ચકાસી રહ્યું છે...",
      "સુરક્ષા વિગતોનું વિશ્લેષણ થઈ રહ્યું છે...",
      "એન્ક્રિપ્ટેડ ચેનલ સ્થાપિત...",
      "ઓળખ ચકાસાઈ...",
    ],
    success: "સુરક્ષિત પ્રવેશ મંજૂર",
    successLabel: "પ્રમાણીકરણ સફળ રહ્યું",
    command: "કમાન્ડ સેન્ટર",
    commandReady: "કમાન્ડ સેન્ટર તૈયાર ✓",
  },
};

// Regional fallback for other scheduled languages
const scheduledLanguages = [
  "ur", "kn", "ml", "or", "pa", "as", "mai", "sat", "ks", "ne", "kok", "doi", "sd", "brx", "sa"
];
scheduledLanguages.forEach((code) => {
  if (!translations[code]) {
    translations[code] = { ...translations.hi };
  }
});

interface RakshakIntroAuthProps {
  onComplete?: () => void;
}

export function RakshakIntroAuth({ onComplete }: RakshakIntroAuthProps) {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  // Flow State
  const [currentPage, setCurrentPage] = useState<1 | 2>(1);
  const [page1Fade, setPage1Fade] = useState(false);
  const [page2Active, setPage2Active] = useState(false);
  const [page2Leaving, setPage2Leaving] = useState(false);
  const [isFlippedToRegister, setIsFlippedToRegister] = useState(false);

  // Modals & Overlays
  const [showAbout, setShowAbout] = useState(false);
  const [showProcessing, setShowProcessing] = useState(false);
  const [processingIndex, setProcessingIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successIdentifier, setSuccessIdentifier] = useState("");

  // Form Fields
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [signInType, setSignInType] = useState<"email" | "phone">("email");
  const [regType, setRegType] = useState<"email" | "phone">("email");

  // Sign In inputs
  const [signInIdentifier, setSignInIdentifier] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInShowPassword, setSignInShowPassword] = useState(false);
  const [signInMessage, setSignInMessage] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const [isSignInLoading, setIsSignInLoading] = useState(false);

  // Register inputs
  const [regIdentifier, setRegIdentifier] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regShowConfirmPassword, setRegShowConfirmPassword] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpStatusText, setOtpStatusText] = useState("");
  const [regMessage, setRegMessage] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const [isRegLoading, setIsRegLoading] = useState(false);

  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTransitioningRef = useRef(false);

  const t = translations[currentLanguage] || translations.en;

  /* =================================================
     PAGE 1 AUTO-ADVANCE & TRANSITION LOGIC
  ================================================= */
  const transitionToPage2 = () => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);

    // 1. Smooth fade out of Page 1
    setPage1Fade(true);

    // 2. Seamless handoff to Page 2
    setTimeout(() => {
      setCurrentPage(2);
      setPage1Fade(false);
      setPage2Active(true);
      isTransitioningRef.current = false;
    }, 260);
  };

  useEffect(() => {
    // 6 second auto advance
    autoAdvanceTimerRef.current = setTimeout(() => {
      transitionToPage2();
    }, 6000);

    return () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  const returnHome = () => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);

    setPage2Leaving(true);

    setTimeout(() => {
      setPage2Active(false);
      setPage2Leaving(false);
      setShowSuccess(false);
      setShowProcessing(false);
      setShowAbout(false);
      setIsSignInLoading(false);
      setIsRegLoading(false);
      setIsFlippedToRegister(false);

      setCurrentPage(1);

      setTimeout(() => {
        isTransitioningRef.current = false;
        autoAdvanceTimerRef.current = setTimeout(() => {
          transitionToPage2();
        }, 6000);
      }, 200);
    }, 300);
  };

  /* =================================================
     KEYBOARD ESCAPE HANDLER
  ================================================= */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showAbout) {
          setShowAbout(false);
        } else if (page2Active) {
          returnHome();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showAbout, page2Active]);

  /* =================================================
     AUTHENTICATION EXECUTION
  ================================================= */
  const startAuthentication = (identifier: string, isRegister = false) => {
    if (isRegister) {
      setIsRegLoading(true);
    } else {
      setIsSignInLoading(true);
    }

    setTimeout(() => {
      setShowProcessing(true);
      setProcessingIndex(0);

      const messageTimer = setInterval(() => {
        setProcessingIndex((prev) => {
          if (prev < (t.processing?.length || 5) - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 400);

      setTimeout(() => {
        clearInterval(messageTimer);
        setShowProcessing(false);
        if (isRegister) {
          setIsRegLoading(false);
        } else {
          setIsSignInLoading(false);
        }

        // Direct Dashboard Transition — Bypass Secure Access page
        localStorage.setItem("rakshak_demo_access", "true");
        localStorage.setItem("rakshak_intro_completed", "true");

        setUser({
          id: "demo-officer",
          name: "Commander",
          email: identifier || "officer@rakshak.gov.in",
          role: "admin",
          joinedAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
        });

        if (onComplete) {
          onComplete();
        } else {
          navigate("/dashboard");
        }
      }, 2100);
    }, 300);
  };

  // Sign In submit
  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idVal = signInIdentifier.trim();
    const passVal = signInPassword.trim();

    if (!idVal || !passVal) {
      setSignInMessage({ text: "Please complete all required fields.", type: "error" });
      return;
    }

    if (signInType === "phone" && !/^\d{10}$/.test(idVal.replace(/\s+/g, ""))) {
      setSignInMessage({ text: "Please enter a valid 10-digit mobile number.", type: "error" });
      return;
    }

    if (passVal.length < 4) {
      setSignInMessage({ text: "Password must contain at least 4 characters.", type: "error" });
      return;
    }

    setSignInMessage(null);
    startAuthentication(idVal, false);
  };

  // Register submit
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idVal = regIdentifier.trim();
    const passVal = regPassword.trim();
    const confirmVal = regConfirmPassword.trim();
    const otp = otpValue.trim();

    if (!idVal || !passVal) {
      setRegMessage({ text: "Please complete all required fields.", type: "error" });
      return;
    }

    if (regType === "phone" && !/^\d{10}$/.test(idVal.replace(/\s+/g, ""))) {
      setRegMessage({ text: "Please enter a valid 10-digit mobile number.", type: "error" });
      return;
    }

    if (passVal.length < 4) {
      setRegMessage({ text: "Password must contain at least 4 characters.", type: "error" });
      return;
    }

    if (!confirmVal) {
      setRegMessage({ text: "Please confirm your password.", type: "error" });
      return;
    }

    if (passVal !== confirmVal) {
      setRegMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }

    if (!otpSent) {
      setRegMessage({ text: "Please request the OTP first.", type: "error" });
      return;
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      setRegMessage({ text: otp ? "OTP must contain 6 digits." : t.otpRequired, type: "error" });
      return;
    }

    setRegMessage(null);
    startAuthentication(idVal, true);
  };

  const handleSendOtp = () => {
    const val = regIdentifier.trim();
    if (!val) {
      const msg = regType === "email" ? "Enter your email first." : "Enter your mobile number first.";
      setRegMessage({ text: msg, type: "error" });
      return;
    }

    setOtpSent(true);
    setOtpStatusText(t.otpSent);
    setRegMessage({ text: t.otpSent, type: "success" });
  };

  const handleForgotPassword = () => {
    const val = signInIdentifier.trim();
    if (!val) {
      setSignInMessage({
        text: signInType === "email" ? "Enter your email first." : "Enter your number first.",
        type: "error",
      });
      return;
    }
    setSignInMessage({ text: "Password recovery instructions dispatched.", type: "success" });
  };

  const handleEnterDashboard = () => {
    localStorage.setItem("rakshak_demo_access", "true");
    localStorage.setItem("rakshak_intro_completed", "true");

    setUser({
      id: "demo-officer",
      name: "Commander",
      email: successIdentifier || "officer@rakshak.gov.in",
      role: "admin",
      joinedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    });

    if (onComplete) {
      onComplete();
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="rakshak-auth-container">
      {/* =====================================================
           PAGE 1: HERO INTRO (AUTO-ADVANCING TO PAGE 2)
      ===================================================== */}
      {currentPage === 1 && (
        <section
          id="introPage"
          className={`intro-page ${page1Fade ? "fade-to-black" : ""}`}
          onClick={() => {
            if (!isTransitioningRef.current) {
              transitionToPage2();
            }
          }}
          title="Click anywhere to fast-forward into console"
        >
          {/* Dashboard-identical Ambient Moving Light Blobs (Whiskey Sour & Champagne Highlights) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
            <div className="page3-blob-1 absolute -top-24 left-[10%] h-[550px] w-[550px] rounded-full bg-[#FFE2BE] opacity-35 blur-[140px]" />
            <div className="page3-blob-2 absolute top-[35%] right-[8%] h-[500px] w-[500px] rounded-full bg-[#85431E] opacity-25 blur-[160px]" />
            <div className="page3-blob-3 absolute -bottom-24 left-[30%] h-[650px] w-[650px] rounded-full bg-[#F3BA7A] opacity-30 blur-[180px]" />
          </div>

          <div className="background-glow"></div>
          <div className="grid" id="heroGrid"></div>
          <div className="vignette"></div>

          <div className="top-left" id="p1TopLeft">
            <span className="status-dot"></span>
            {t.p1TopLeft}
          </div>

          <div className="top-right" id="p1TopRight">
            {t.p1TopRight}
          </div>

          <main className="hero" id="heroContainer">
            {/* NAMASTE: EXACT SAME FINISH AS RAKSHAK- (NO GLOW, MATTE PLATINUM) */}
            <div className="namaste-section">
              <div className="namaste eras-font" aria-label="Namaste">
                <span>N</span>
                <span>A</span>
                <span>M</span>
                <span>A</span>
                <span>S</span>
                <span>T</span>
                <span>E</span>
              </div>
            </div>

            <div className="welcome-section" id="p1Welcome">
              {t.p1Welcome}
            </div>

            <div className="signal">
              <div className="signal-line"></div>
              <div className="signal-dot"></div>
            </div>

            <div className="boot">
              <span id="p1Boot1">{t.p1Boot1}</span>
              <span id="p1Boot2">{t.p1Boot2}</span>
              <span id="p1Boot3">{t.p1Boot3}</span>
            </div>

            <div className="brand-section">
              <div className="brand-ring"></div>
              <div className="tricolour-sweep"></div>
              <div className="brand eras-font">
                <span className="brand-rakshak">RAKSHAK-</span>
                <b className="brand-x">X</b>
              </div>
            </div>

            <div className="brand-line"></div>

            <div
              className="tagline"
              id="p1Tagline"
              dangerouslySetInnerHTML={{ __html: t.p1Tagline }}
            />
          </main>

          <div className="bottom-left" id="p1BottomLeft">
            {t.p1BottomLeft}
          </div>

          <div className="bottom-right">RAKSHAK-X // 2026</div>
        </section>
      )}

      {/* =====================================================
           PAGE 2: DARK OBSIDIAN AUTH CONSOLE
      ===================================================== */}
      {currentPage === 2 && (
        <section
          id="loginPage"
          className={`login-page ${page2Active ? "active" : ""} ${page2Leaving ? "leaving" : ""}`}
          aria-hidden={!page2Active}
        >
          <div className="dark-background"></div>
          <div className="cyber-grid"></div>
          <div className="ambient-glow glow-one"></div>
          <div className="ambient-glow glow-two"></div>
          <div className="ambient-glow glow-three"></div>
          <div className="ai-scan-beam"></div>

          {/* FROSTED OBSIDIAN NAVBAR HEADER CONTAINER */}
          <div className="nav-outer-container">
            <header className="obsidian-navbar">
              <div className="nav-liquid-shine"></div>

              {/* BRAND LEFT */}
              <button className="nav-brand eras-font" type="button" id="navHome" onClick={returnHome}>
                <span className="nav-rakshak">RAKSHAK-</span>
                <b className="nav-x">X</b>
              </button>

              {/* STRICT CENTER NAVIGATION PILL */}
              <nav className="nav-center">
                <div className="nav-pill" id="navPillContainer">
                  <div className="pill-scan-laser"></div>
                  <button
                    id="navSignIn"
                    className={`nav-tab ${!isFlippedToRegister ? "active" : ""}`}
                    type="button"
                    onClick={() => {
                      setIsFlippedToRegister(false);
                      setSignInMessage(null);
                      setRegMessage(null);
                    }}
                  >
                    <span className="tab-glow"></span>
                    <span className="tab-label">{t.navSignIn}</span>
                  </button>
                  <button
                    id="navRegister"
                    className={`nav-tab ${isFlippedToRegister ? "active" : ""}`}
                    type="button"
                    onClick={() => {
                      setIsFlippedToRegister(true);
                      setSignInMessage(null);
                      setRegMessage(null);
                    }}
                  >
                    <span className="tab-glow"></span>
                    <span className="tab-label">{t.navRegister}</span>
                  </button>
                </div>
              </nav>

              {/* RIGHT INNER ACTIONS */}
              <div className="nav-actions">
                <div className="nav-system-status">
                  <span className="pulse-dot"></span>
                  <span id="navGridStatus">{t.navGrid}</span>
                </div>

                {/* 22 OFFICIAL SCHEDULED LANGUAGES */}
                <select
                  id="languageSelect"
                  className="language-select"
                  aria-label="Select language"
                  value={currentLanguage}
                  onChange={(e) => setCurrentLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                  <option value="ur">اردو (Urdu)</option>
                  <option value="kn">ಕನ್ನಡ (Kannada)</option>
                  <option value="ml">മലയാളം (Malayalam)</option>
                  <option value="or">ଓଡ଼ିଆ (Odia)</option>
                  <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                  <option value="as">অসমীয়া (Assamese)</option>
                  <option value="mai">मैथिली (Maithili)</option>
                  <option value="sat">ᱥᱟᱱᱛᱟᱲᱤ (Santali)</option>
                  <option value="ks">کٲشُر (Kashmiri)</option>
                  <option value="ne">नेपाली (Nepali)</option>
                  <option value="kok">कोंकणी (Konkani)</option>
                  <option value="doi">डोगरी (Dogri)</option>
                  <option value="sd">سنڌي (Sindhi)</option>
                  <option value="brx">बर’ (Bodo)</option>
                  <option value="sa">संस्कृतम् (Sanskrit)</option>
                </select>

                <button
                  id="backHome"
                  className="nav-close"
                  type="button"
                  aria-label="Close authentication panel"
                  onClick={returnHome}
                >
                  ×
                </button>
              </div>
            </header>

            {/* OUTSIDE-NAVBAR ABOUT BUTTON */}
            <button
              id="navAboutBtn"
              className="nav-about-btn-outside"
              type="button"
              onClick={() => setShowAbout(true)}
            >
              <span className="about-icon">ℹ</span>
              <span>ABOUT</span>
            </button>
          </div>

          {/* SIDE HUD LABELS */}
          <div className="hud-label hud-left" id="hudLeft">
            {t.hudLeft}
          </div>
          <div className="hud-label hud-right" id="hudRight">
            {t.hudRight}
          </div>

          {/* MAIN AUTHENTICATION 3D SCENE */}
          <main className="login-stage">
            <div className="auth-wrapper">
              <div className="auth-3d-scene">
                <div id="auth3DCard" className={`auth-3d-card ${isFlippedToRegister ? "flipped" : ""}`}>
                  {/* =============================================
                       FRONT FACE: SIGN IN PANEL
                  ============================================= */}
                  <div id="authPanelSignIn" className="auth-card-face card-face-front">
                    <div className="panel-corner corner-top-left"></div>
                    <div className="panel-corner corner-top-right"></div>
                    <div className="panel-corner corner-bottom-left"></div>
                    <div className="panel-corner corner-bottom-right"></div>
                    <div className="panel-top-line"></div>
                    <div className="panel-scanline"></div>
                    <div className="hologram-grid-overlay"></div>

                    {/* CARD HEADER: "FEEL SAFE WITH US" IN TRICOLOUR */}
                    <div className="form-brand eras-font">
                      <span className="tricolour-feel-safe">FEEL SAFE WITH US</span>
                    </div>

                    {/* COMPACT CENTERED SYSTEM STATUS */}
                    <div className="system-status-capsule">
                      <span className="status-pulse-dot"></span>
                      <span id="systemStatusLabel" className="status-title">
                        {t.systemStatus}
                      </span>
                      <span className="status-active-badge" id="activeBadge">
                        {t.active}
                      </span>
                    </div>

                    {/* HEADER */}
                    <h2 id="formTitle">{t.authHeader}</h2>

                    {/* AUTH TYPE TOGGLE (EMAIL VS MOBILE NUMBER) */}
                    <div className="credential-type-pill" role="tablist" aria-label="Credential Type Selector">
                      <button
                        id="authTypeEmail"
                        type="button"
                        className={`type-pill-btn ${signInType === "email" ? "active" : ""}`}
                        role="tab"
                        aria-selected={signInType === "email"}
                        onClick={() => {
                          setSignInType("email");
                          setSignInIdentifier("");
                          setSignInMessage(null);
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        <span>{t.emailTab}</span>
                      </button>
                      <button
                        id="authTypePhone"
                        type="button"
                        className={`type-pill-btn ${signInType === "phone" ? "active" : ""}`}
                        role="tab"
                        aria-selected={signInType === "phone"}
                        onClick={() => {
                          setSignInType("phone");
                          setSignInIdentifier("");
                          setSignInMessage(null);
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                          <line x1="12" y1="18" x2="12.01" y2="18"></line>
                        </svg>
                        <span>{t.phoneTab}</span>
                      </button>
                    </div>

                    {/* SIGN IN FORM */}
                    <form id="signInForm" onSubmit={handleSignInSubmit} noValidate>
                      {/* EMAIL OR PHONE INPUT */}
                      <div className="input-box anim-box-1" id="credentialInputBox">
                        <span className="field-icon" id="credentialFieldIcon">
                          {signInType === "email" ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                              <polyline points="22,6 12,13 2,6" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                              <line x1="12" y1="18" x2="12.01" y2="18" />
                            </svg>
                          )}
                        </span>
                        <input
                          id="emailInput"
                          type={signInType === "email" ? "email" : "tel"}
                          autoComplete={signInType === "email" ? "username" : "tel"}
                          placeholder={signInType === "email" ? t.emailPlaceholder : t.phonePlaceholder}
                          value={signInIdentifier}
                          onChange={(e) => setSignInIdentifier(e.target.value)}
                        />
                        <div className="input-focus-line"></div>
                      </div>

                      {/* PASSWORD */}
                      <div className="input-box anim-box-2">
                        <span className="field-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          id="passwordInput"
                          type={signInShowPassword ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder={t.password}
                          value={signInPassword}
                          onChange={(e) => setSignInPassword(e.target.value)}
                        />
                        <button
                          id="passwordToggle"
                          className="password-toggle"
                          type="button"
                          aria-label="Toggle password visibility"
                          onClick={() => setSignInShowPassword(!signInShowPassword)}
                        >
                          {signInShowPassword ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg className="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                        <div className="input-focus-line"></div>
                      </div>

                      {/* FORGOT PASSWORD LINK */}
                      <button
                        id="forgotPassword"
                        className="forgot-btn"
                        type="button"
                        onClick={handleForgotPassword}
                      >
                        {t.forgot}
                      </button>

                      {/* PRIMARY SUBMIT BUTTON */}
                      <button
                        id="submitBtn"
                        className={`signin-btn ${isSignInLoading ? "loading" : ""}`}
                        type="submit"
                        disabled={isSignInLoading}
                      >
                        <div className="btn-energy-glow"></div>
                        <span className="btn-text">{t.signinButton}</span>
                        <span className="btn-arrow">→</span>
                        <span className="button-loader"></span>
                      </button>

                      {/* MESSAGE CONTAINER */}
                      <div id="formMessage" className={`form-message ${signInMessage?.type || ""}`}>
                        {signInMessage?.text || ""}
                      </div>

                      {/* CLEAN DIVIDER */}
                      <div className="clean-divider">
                        <span className="divider-line"></span>
                        <span id="continueText" className="divider-text">
                          {t.continueWith}
                        </span>
                        <span className="divider-line"></span>
                      </div>

                      {/* SOCIAL BUTTONS */}
                      <div className="social-buttons">
                        <button
                          className="social-btn"
                          data-social="Google"
                          type="button"
                          aria-label="Sign in with Google"
                          onClick={() => setSignInMessage({ text: "Google verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="#EA4335"
                              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z"
                            />
                            <path
                              fill="#4285F4"
                              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z"
                            />
                          </svg>
                          <span>Google</span>
                        </button>

                        <button
                          className="social-btn"
                          data-social="Apple"
                          type="button"
                          aria-label="Sign in with Apple"
                          onClick={() => setSignInMessage({ text: "Apple verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.66-.8 1.11-1.92.99-3.04-1 .04-2.15.66-2.81 1.45-.59.68-1.1 1.77-.97 2.85 1.11.08 2.19-.57 2.79-1.26z" />
                          </svg>
                          <span>Apple</span>
                        </button>

                        <button
                          className="social-btn"
                          data-social="Facebook"
                          type="button"
                          aria-label="Sign in with Facebook"
                          onClick={() => setSignInMessage({ text: "Facebook verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                            <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11 10.13 11.92v-8.43H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.32l-.53 3.49h-2.79v8.43C19.61 23.07 24 18.09 24 12.07z" />
                          </svg>
                          <span>Facebook</span>
                        </button>
                      </div>

                      {/* CREATE ACCOUNT / SIGN IN TOGGLE */}
                      <div className="register-text">
                        <span id="registerPromptText">{t.newPrompt}</span>
                        <button
                          id="createAccount"
                          type="button"
                          onClick={() => {
                            setIsFlippedToRegister(true);
                            setSignInMessage(null);
                            setRegMessage(null);
                          }}
                        >
                          {t.create}
                        </button>
                      </div>
                    </form>

                    {/* FOOTER SECURE NOTICE */}
                    <div className="panel-footer">
                      <span className="footer-dot"></span>
                      <span id="footerSecureNotice">{t.footerSecure}</span>
                      <span className="footer-dot"></span>
                    </div>

                    <div className="tricolour-border"></div>
                  </div>

                  {/* =============================================
                       BACK FACE: REGISTER PANEL (180deg IN 3D)
                  ============================================= */}
                  <div id="authPanelRegister" className="auth-card-face card-face-back">
                    <div className="panel-corner corner-top-left"></div>
                    <div className="panel-corner corner-top-right"></div>
                    <div className="panel-corner corner-bottom-left"></div>
                    <div className="panel-corner corner-bottom-right"></div>
                    <div className="panel-top-line"></div>
                    <div className="panel-scanline"></div>
                    <div className="hologram-grid-overlay"></div>

                    {/* CARD HEADER: "FEEL SAFE WITH US" IN TRICOLOUR */}
                    <div className="form-brand eras-font">
                      <span className="tricolour-feel-safe">FEEL SAFE WITH US</span>
                    </div>

                    {/* COMPACT CENTERED SYSTEM STATUS */}
                    <div className="system-status-capsule">
                      <span className="status-pulse-dot"></span>
                      <span id="systemStatusLabelReg" className="status-title">
                        {t.systemStatus}
                      </span>
                      <span className="status-active-badge">{t.active}</span>
                    </div>

                    {/* HEADER */}
                    <h2 id="formTitleReg">{t.registerTitle}</h2>

                    {/* AUTH TYPE TOGGLE (EMAIL VS MOBILE NUMBER) */}
                    <div className="credential-type-pill" role="tablist" aria-label="Credential Type Selector">
                      <button
                        id="authTypeEmailReg"
                        type="button"
                        className={`type-pill-btn ${regType === "email" ? "active" : ""}`}
                        role="tab"
                        aria-selected={regType === "email"}
                        onClick={() => {
                          setRegType("email");
                          setRegIdentifier("");
                          setRegMessage(null);
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        <span>{t.emailTab}</span>
                      </button>
                      <button
                        id="authTypePhoneReg"
                        type="button"
                        className={`type-pill-btn ${regType === "phone" ? "active" : ""}`}
                        role="tab"
                        aria-selected={regType === "phone"}
                        onClick={() => {
                          setRegType("phone");
                          setRegIdentifier("");
                          setRegMessage(null);
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                          <line x1="12" y1="18" x2="12.01" y2="18"></line>
                        </svg>
                        <span>{t.phoneTab}</span>
                      </button>
                    </div>

                    {/* REGISTER FORM */}
                    <form id="registerForm" onSubmit={handleRegisterSubmit} noValidate>
                      {/* EMAIL OR PHONE INPUT */}
                      <div className="input-box anim-box-1" id="regCredentialInputBox">
                        <span className="field-icon" id="regCredentialFieldIcon">
                          {regType === "email" ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                              <polyline points="22,6 12,13 2,6" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                              <line x1="12" y1="18" x2="12.01" y2="18" />
                            </svg>
                          )}
                        </span>
                        <input
                          id="regEmailInput"
                          type={regType === "email" ? "email" : "tel"}
                          autoComplete={regType === "email" ? "username" : "tel"}
                          placeholder={regType === "email" ? t.emailPlaceholder : t.phonePlaceholder}
                          value={regIdentifier}
                          onChange={(e) => setRegIdentifier(e.target.value)}
                        />
                        <div className="input-focus-line"></div>
                      </div>

                      {/* PASSWORD */}
                      <div className="input-box anim-box-2">
                        <span className="field-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          id="regPasswordInput"
                          type={regShowPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder={t.password}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                        />
                        <button
                          id="regPasswordToggle"
                          className="password-toggle"
                          type="button"
                          aria-label="Toggle password visibility"
                          onClick={() => setRegShowPassword(!regShowPassword)}
                        >
                          {regShowPassword ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg className="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                        <div className="input-focus-line"></div>
                      </div>

                      {/* CONFIRM PASSWORD */}
                      <div className="input-box anim-box-3">
                        <span className="field-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          </svg>
                        </span>
                        <input
                          id="confirmPasswordInput"
                          type={regShowConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder={t.confirm}
                          value={regConfirmPassword}
                          onChange={(e) => setRegConfirmPassword(e.target.value)}
                        />
                        <button
                          id="confirmPasswordToggle"
                          className="password-toggle"
                          type="button"
                          aria-label="Toggle password visibility"
                          onClick={() => setRegShowConfirmPassword(!regShowConfirmPassword)}
                        >
                          {regShowConfirmPassword ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg className="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                        <div className="input-focus-line"></div>
                      </div>

                      {/* OTP ROW */}
                      <div className="otp-wrapper anim-box-4">
                        <div className="otp-input-row">
                          <div className="otp-field-wrap">
                            <span className="field-icon">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                                <line x1="12" y1="18" x2="12.01" y2="18" />
                              </svg>
                            </span>
                            <input
                              id="otpInput"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              placeholder={t.otp}
                              value={otpValue}
                              onChange={(e) => setOtpValue(e.target.value)}
                            />
                          </div>
                          <button
                            id="sendOtp"
                            type="button"
                            className={`send-otp-btn ${otpSent ? "sent" : ""}`}
                            onClick={handleSendOtp}
                          >
                            {otpSent ? "OTP SENT ✓" : t.sendOtp}
                          </button>
                        </div>
                        <div id="otpStatus" className="otp-status">
                          {otpStatusText}
                        </div>
                      </div>

                      {/* PRIMARY SUBMIT BUTTON (REGISTER) */}
                      <button
                        id="regSubmitBtn"
                        className={`signin-btn ${isRegLoading ? "loading" : ""}`}
                        type="submit"
                        disabled={isRegLoading}
                      >
                        <div className="btn-energy-glow"></div>
                        <span className="btn-text">{t.registerButton}</span>
                        <span className="btn-arrow">→</span>
                        <span className="button-loader"></span>
                      </button>

                      {/* MESSAGE CONTAINER */}
                      <div id="regFormMessage" className={`form-message ${regMessage?.type || ""}`}>
                        {regMessage?.text || ""}
                      </div>

                      {/* CLEAN DIVIDER */}
                      <div className="clean-divider">
                        <span className="divider-line"></span>
                        <span id="continueTextReg" className="divider-text">
                          {t.continueWith}
                        </span>
                        <span className="divider-line"></span>
                      </div>

                      {/* SOCIAL BUTTONS */}
                      <div className="social-buttons">
                        <button
                          className="social-btn"
                          data-social="Google"
                          type="button"
                          aria-label="Sign up with Google"
                          onClick={() => setRegMessage({ text: "Google verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="#EA4335"
                              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z"
                            />
                            <path
                              fill="#4285F4"
                              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z"
                            />
                          </svg>
                          <span>Google</span>
                        </button>

                        <button
                          className="social-btn"
                          data-social="Apple"
                          type="button"
                          aria-label="Sign up with Apple"
                          onClick={() => setRegMessage({ text: "Apple verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.66-.8 1.11-1.92.99-3.04-1 .04-2.15.66-2.81 1.45-.59.68-1.1 1.77-.97 2.85 1.11.08 2.19-.57 2.79-1.26z" />
                          </svg>
                          <span>Apple</span>
                        </button>

                        <button
                          className="social-btn"
                          data-social="Facebook"
                          type="button"
                          aria-label="Sign up with Facebook"
                          onClick={() => setRegMessage({ text: "Facebook verification initiated.", type: "success" })}
                        >
                          <svg viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                            <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11 10.13 11.92v-8.43H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.32l-.53 3.49h-2.79v8.43C19.61 23.07 24 18.09 24 12.07z" />
                          </svg>
                          <span>Facebook</span>
                        </button>
                      </div>

                      {/* SWITCH BACK TO SIGN IN */}
                      <div className="register-text">
                        <span id="signInPromptText">{t.alreadyPrompt}</span>
                        <button
                          id="switchToSignIn"
                          type="button"
                          onClick={() => {
                            setIsFlippedToRegister(false);
                            setSignInMessage(null);
                            setRegMessage(null);
                          }}
                        >
                          {t.signInAction}
                        </button>
                      </div>
                    </form>

                    {/* FOOTER SECURE NOTICE */}
                    <div className="panel-footer">
                      <span className="footer-dot"></span>
                      <span id="footerSecureNoticeReg">{t.footerSecure}</span>
                      <span className="footer-dot"></span>
                    </div>

                    <div className="tricolour-border"></div>
                  </div>
                </div>
              </div>

              {/* NATIONAL MOTTO */}
              <div className="national-motto">
                <div className="motto-line"></div>
                <div className="motto-text">
                  <span className="motto-jay-hind">JAY HIND</span>
                  <b>•</b>
                  <span className="motto-jay-bharat">JAY BHARAT</span>
                </div>
                <div className="motto-line"></div>
              </div>
            </div>
          </main>

          {/* BOTTOM HUD */}
          <div className="bottom-hud">
            <div className="live-indicator">
              <i></i> <span id="bottomHudLeft">{t.bottomHud}</span>
            </div>
            <div>RAKSHAK-X // ENCRYPTED NODE 2026</div>
          </div>

          {/* ABOUT MODAL POPUP */}
          <div
            id="aboutModal"
            className={`about-modal-overlay ${showAbout ? "show" : ""}`}
            aria-hidden={!showAbout}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAbout(false);
              }
            }}
          >
            <div className="about-modal-card">
              <button
                id="closeAboutModal"
                className="about-close-btn"
                type="button"
                aria-label="Close About Modal"
                onClick={() => setShowAbout(false)}
              >
                ×
              </button>
              <div className="about-panel-corner corner-top-left"></div>
              <div className="about-panel-corner corner-top-right"></div>
              <div className="about-panel-corner corner-bottom-left"></div>
              <div className="about-panel-corner corner-bottom-right"></div>

              <div className="about-header eras-font">
                <span className="about-title-rakshak">ABOUT RAKSHAK-</span>
                <b className="about-title-x">X</b>
              </div>

              <div className="about-body">
                <p className="about-lead">
                  <strong>RAKSHAK-X</strong> is an advanced national security and threat intelligence platform designed to
                  detect potential threats early, analyze critical information intelligently, and support instantaneous
                  decision-making.
                </p>

                <p className="about-desc">
                  The platform combines Artificial Intelligence, real-time intelligence, risk assessment, and
                  centralized monitoring to transform complex information into actionable insights.
                </p>

                <div className="about-vision-box">
                  <span className="vision-label">OUR VISION</span>
                  <div className="vision-tagline">
                    <span>DETECT EARLY</span> <i>•</i> <span>DECIDE SMART</span> <i>•</i> <span>STAY SAFE</span>
                  </div>
                </div>

                <div className="team-credit-section">
                  <div className="credit-glow"></div>
                  <div className="credit-made-by">MADE BY</div>
                  <div className="credit-team eras-font">
                    <span className="team-saffron">TEAM</span> <span className="team-white">CRISIS CREW</span>
                  </div>
                  <div className="credit-subline">
                    INNOVATION <i>•</i> INTELLIGENCE <i>•</i> IMPACT
                  </div>
                  <div className="credit-quote">
                    Built with innovation, teamwork, and a vision for a safer tomorrow.
                  </div>
                </div>
              </div>

              <div className="about-tricolour-border"></div>
            </div>
          </div>

          {/* AUTHENTICATION OVERLAY */}
          <div
            id="authenticationOverlay"
            className={`authentication-overlay ${showProcessing ? "show" : ""}`}
          >
            <div className="auth-processing">
              <div className="processing-ring">
                <div className="processing-core"></div>
              </div>
              <div className="processing-title">RAKSHAK-X SECURITY HANDSHAKE</div>
              <div id="processingStatus" className="processing-status">
                {t.processing?.[processingIndex] || "CONNECTING TO SECURE GRID..."}
              </div>
              <div className="processing-progress">
                <span></span>
              </div>
              <div className="processing-code">AES-512 // QUANTUM ENCRYPTED // VERIFIED</div>
            </div>
          </div>

          {/* SUCCESS SCREEN */}
          <div id="successScreen" className={`success-screen ${showSuccess ? "show" : ""}`}>
            <div className="success-orbit">
              <div className="success-circle">✓</div>
            </div>
            <div className="success-label" id="successLabel">
              {t.successLabel}
            </div>
            <h2 id="successTitle">{t.success}</h2>
            <p id="successMessage">Secure access granted for {successIdentifier}.</p>
            <button
              id="continueDashboard"
              className="dashboard-btn"
              type="button"
              onClick={handleEnterDashboard}
            >
              {t.command} <span>→</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
