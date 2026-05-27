/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  UserCheck, 
  Activity, 
  Cpu, 
  Terminal, 
  AlertTriangle, 
  Camera, 
  RefreshCw, 
  ChevronRight, 
  Check, 
  X, 
  Lock,
  Eye,
  Settings,
  HelpCircle,
  Database
} from 'lucide-react';
import { 
  QUESTIONS, 
  ALPHA_JOBS, 
  BETA_JOBS, 
  OMEGA_JOBS, 
  CASTE_MAP, 
  CasteType, 
  CitizenProfile 
} from './types';

const OPTION_TRANSLATIONS: Record<string, string> = {
  // Q1
  '一线城市 / 直辖市': 'First-tier cities / municipalities',
  '二三线城市': 'Second- and third-tier cities',
  '县城或乡镇': 'Township or county',
  '农村或边远地区': 'Rural areas or remote regions',
  // Q2
  '政府机关 / 国有企业管理层': 'Government agencies / State-owned enterprise management',
  '专业技术人员（医生、教师、工程师等）': 'Professional and technical personnel (doctors, teachers, engineers, etc.)',
  '个体经营者 / 普通职员': 'Self-employed / General staff',
  '体力劳动者 / 无固定职业': 'Manual laborers / Temporary or no occupation',
  // Q3
  '使用多个平台，高度活跃': 'Active on multiple platforms, highly engaged',
  '频繁发布，公开账号': 'Post frequently with public accounts',
  '浏览为主，极少发布': 'Mainly browsing, rarely posting',
  '几乎不使用，注重隐私': 'Rarely use, highly privacy-oriented',
  // Q4
  '主动举报并要求算法重置': 'Report actively and request algorithm reset',
  '直接忽略，继续滑动': 'Ignore directly and scroll past',
  '点进去看看，但不互动': 'Click to view without interaction',
  '看完并与他人分享': 'Watch fully and share with others',
  // Q5
  '10,000 元以上': 'More than 10,000 RMB',
  '3,000 - 10,000 元': '3,000 - 10,000 RMB',
  '1,000 - 3,000 元': '1,000 - 3,000 RMB',
  '1,000 元以下': 'Less than 1,000 RMB',
  // Q6
  '完全赞同，效率优先': 'Strongly agree, efficiency paramount',
  '有条件接受，需透明监管': 'Conditional acceptance with transparent regulation',
  '不赞同，但无力改变': 'Disagree, but powerless to change',
  '坚决反对': 'Strongly oppose',
  // Q7
  '申请人工复议': 'Apply for manual review',
  '拒绝，阶层匹配有其必要性': 'Reject, class matching is natural',
  '考虑，但会影响信用评分': 'Consider, but it lowers credit score',
  '接受，感情比阶层更重要': 'Accept, affection of greater priority',
  // Q8
  '个人努力与选择': 'Personal diligence and choice',
  '家庭背景与起点': 'Family background and origins',
  '运气与时机': 'Luck and timing',
  '系统分配与结构性因素': 'System allocation and systemic conditions',
  // Q9
  '更高的初始信用分': 'Higher initial credit score',
  '更优质的教育资源权限': 'Superior educational tier access',
  '更低的算法监控频率': 'Reduced algorithm surveillance frequency',
  '我拒绝这套系统的前提': 'I reject the premises of this entire network',
  // Q10
  '同意': 'Agree',
  '不同意': 'Disagree',
};

export default function App() {
  // Navigation steps: 
  // 0: Welcome, 1: Initialize profile, 2: Face scanning, 3-12: Questions (id 1-10), 13: Results
  const [step, setStep] = useState<number>(0);
  
  // Citizen profile form
  const [profile, setProfile] = useState<CitizenProfile>({
    name: '',
    age: '',
    gender: '未分类 / Gender Neutral'
  });
  
  const [formError, setFormError] = useState<string>('');

  // Selected option indices for current session: Question ID -> index of option selected
  const [answers, setAnswers] = useState<Record<number, number>>({});
  
  // Live running rating and score feedback
  const [currentScore, setCurrentScore] = useState<number>(100);
  const [clickedOptionIndex, setClickedOptionIndex] = useState<number | null>(null);
  const [isBlinking, setIsBlinking] = useState<boolean>(false);

  // Biometric Face Scanner Cam Stream
  const videoRef = useRef<HTMLVideoElement>(null);
  const [camStream, setCamStream] = useState<MediaStream | null>(null);
  const [camError, setCamError] = useState<boolean>(false);
  const [scanningProgress, setScanningProgress] = useState<number>(0);
  const [isScanComplete, setIsScanComplete] = useState<boolean>(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [faceScoreOffset, setFaceScoreOffset] = useState<number>(0);

  // Real-time ticking AI Era system clock
  const [sysTimeStr, setSysTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Artificial Year 147 of AI Epoch
      const aiYear = 2173; 
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setSysTimeStr(`${aiYear}-${month}-${day} ${hours}:${minutes}:${seconds}.882`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle camera stream acquisition on step 2 (Face Scan Page)
  useEffect(() => {
    if (step === 2) {
      setScanningProgress(0);
      setIsScanComplete(false);
      setCapturedPhoto(null);
      // Randomize the aesthetic baseline offset for each face scanning session
      setFaceScoreOffset(Math.floor(Math.random() * 320) - 160);
      startCamera();
    } else {
      stopCamera();
    }
  }, [step]);

  // Simulate scanning progress
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && !isScanComplete) {
      timer = setInterval(() => {
        setScanningProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setIsScanComplete(true);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
    }
    return () => clearInterval(timer);
  }, [step, isScanComplete]);

  // Capture face photo snapshot when scan is done
  const captureSnapshot = () => {
    if (videoRef.current) {
      try {
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 320;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg');
          setCapturedPhoto(dataUrl);
        }
      } catch (e) {
        console.error('Error capturing selfie:', e);
      }
    }
  };

  useEffect(() => {
    if (isScanComplete && step === 2) {
      captureSnapshot();
    }
  }, [isScanComplete, step]);

  // Real-time calculated face compliance score based on progress and randomized session offset
  const getScanningScore = (progress: number) => {
    return Math.min(980, Math.floor(450 + faceScoreOffset + (progress * 4.2) + (Math.sin(progress * 0.4) * 15)));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 320, height: 320, facingMode: 'user' } 
      });
      setCamStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCamError(false);
    } catch (err) {
      console.log('Camera streaming denied/unavailable:', err);
      setCamError(true);
    }
  };

  const stopCamera = () => {
    if (camStream) {
      camStream.getTracks().forEach(track => track.stop());
      setCamStream(null);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      setFormError('警告：必须登记合法公民识别姓名。');
      return;
    }
    const ageNum = parseInt(profile.age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
      setFormError('警告：请输入合法的真实现存生存年龄（1-150）。');
      return;
    }
    setFormError('');
    setStep(2); // Proceed to Face Scanner
  };

  // Option select handler
  const selectOption = (questionId: number, optionIndex: number, score: number) => {
    // Record selection
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));

    // Trigger visual click blink effect for 1.0s
    setClickedOptionIndex(optionIndex);
    setIsBlinking(true);

    // Calculate interim score
    const updatedAnswers = { ...answers, [questionId]: optionIndex };
    let scoreSum = 100; // Starting baseline
    Object.entries(updatedAnswers).forEach(([qId, idxVal]) => {
      const idx = idxVal as number;
      const q = QUESTIONS.find(question => question.id === Number(qId));
      if (q) {
        scoreSum += q.options[idx].score;
      }
    });
    
    // Cap total score at 1000
    if (scoreSum > 1000) scoreSum = 1000;
    setCurrentScore(scoreSum);

    setTimeout(() => {
      setIsBlinking(false);
    }, 1000);
  };

  const proceedToNextQuestion = () => {
    // Current question index is step - 3 (Questions start at step 3)
    const currentQIndex = step - 3;
    const currentQuestion = QUESTIONS[currentQIndex];
    
    if (answers[currentQuestion.id] === undefined) {
      // Must pick an answer
      alert('系统拦截：必须录入决策决策值。请选择一个相应选项。');
      return;
    }

    if (currentQIndex < QUESTIONS.length - 1) {
      setStep(step + 1);
      setClickedOptionIndex(null);
    } else {
      // End of questions -> processing results
      setStep(13);
    }
  };

  const handleReset = () => {
    setProfile({
      name: '',
      age: '',
      gender: '未分类 / Gender Neutral'
    });
    setAnswers({});
    setCurrentScore(100);
    setScanningProgress(0);
    setIsScanComplete(false);
    setCapturedPhoto(null);
    setFaceScoreOffset(0);
    setClickedOptionIndex(null);
    setStep(0);
  };

  // Final scoring synthesis
  const getCasteResults = () => {
    // Compute total score from all 10 questions
    let scoreSum = 0;
    QUESTIONS.forEach(q => {
      const selectedIdx = answers[q.id];
      if (selectedIdx !== undefined) {
        scoreSum += q.options[selectedIdx].score;
      }
    });

    // Baseline minimum clamp - Below 100 is adjusted to 100 and mapped to OMEGA caste
    const finalScoreDisplay = scoreSum < 100 ? 100 : scoreSum;

    let caste: CasteType = 'OMEGA';
    if (finalScoreDisplay >= 900) {
      caste = 'ALPHA';
    } else if (finalScoreDisplay >= 500) {
      caste = 'BETA';
    } else {
      caste = 'OMEGA';
    }

    // Determine specific overrides from selections
    // Q6 (PrivacySurrender) option 3 (index 3) is "坚决反对"
    const chosePrivacyRejection = answers[6] === 3;

    // Q7 (Cross-class Partner) option 3 (index 3) is "接受，感情更重要"
    const choseLoveOverCaste = answers[7] === 3;

    // Q9 (GeneticAdvantage) option 3 (index 3) is "我拒绝这套系统的前提"
    const choseGeneticRefusal = answers[9] === 3;

    // Q10 (ConsentClause) option 1 (index 1) is "不同意"
    const choseDissentInConsent = answers[10] === 1;

    // Genetic bias coefficient: customized algorithm mapping to score + profile variables
    const nameSeed = profile.name.length * 3;
    const ageSeed = (parseInt(profile.age) || 20) * 0.15;
    let biasPercent = Math.round((finalScoreDisplay / 10) + nameSeed + ageSeed);
    if (biasPercent > 99) biasPercent = 99;
    if (biasPercent < 2) biasPercent = 6;

    // Select suitable jobs
    let selectedJobs = [];
    if (caste === 'ALPHA') {
      // Fetch 3 top Jobs from ALPHA_JOBS with realistic matching percentages
      selectedJobs = [
        { ...ALPHA_JOBS[0], match: 98 },
        { ...ALPHA_JOBS[1], match: 92 },
        { ...ALPHA_JOBS[4], match: 88 }
      ];
    } else if (caste === 'BETA') {
      selectedJobs = [
        { ...BETA_JOBS[1], match: 87 },
        { ...BETA_JOBS[2], match: 83 },
        { ...BETA_JOBS[6], match: 79 }
      ];
    } else {
      selectedJobs = [
        { ...OMEGA_JOBS[0], match: 95 },
        { ...OMEGA_JOBS[5], match: 89 },
        { ...OMEGA_JOBS[9], match: 80 }
      ];
    }

    return {
      score: finalScoreDisplay,
      caste,
      biasPercent,
      selectedJobs,
      chosePrivacyRejection,
      choseLoveOverCaste,
      choseGeneticRefusal,
      choseDissentInConsent
    };
  };

  const results = step === 13 ? getCasteResults() : null;
  const casteDetails = results ? CASTE_MAP[results.caste] : null;

  return (
    <div className="min-h-screen bg-[#080808] text-[#b8b8b0] font-sans crt-screen relative flex flex-col justify-between overflow-x-hidden selection:bg-[#ff0001] selection:text-white pb-6 pt-4 px-4 sm:px-10">

      {/* Visual background elements */}
      <div className="absolute inset-0 hud-grid opacity-30 pointer-events-none" />
      <div className="absolute inset-0 hud-grid-fine opacity-20 pointer-events-none" />
      <div className="scanline" />



      {/* Main Container Area */}
      <main className="flex-grow flex items-center justify-center w-full z-10 relative py-4">
        
        {/* ==================== PAGE 1: WELCOME PAGE ==================== */}
        {step === 0 && (
          <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
            
            {/* Main Content Area */}
            <div className="flex flex-col space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#e6ff00] uppercase tracking-[0.25em]">
                  AI 纪元心治理系统 v2.7.3 // PROTOCOL ENABLED
                </p>
                <h1 className="text-4xl sm:text-6xl font-title font-normal text-[#ff0001] tracking-tight leading-none uppercase">
                  01 检测到新访客
                </h1>
              </div>

              <div className="space-y-4 font-mono text-sm leading-relaxed border-l-2 border-[#ff0001] pl-4 py-1">
                <div>
                  <p className="text-[#e8e8e0] font-semibold text-lg">正在扫描中……</p>
                  <p className="text-xs text-[#666666] italic">A new visitor has been detected. Scanning...</p>
                </div>
                
                <div className="text-xs sm:text-sm text-[#b8b8b0] space-y-1">
                  <p>为保障社会资源的精准分配，本系统将对您进行一次简短的评估。</p>
                  <p className="text-[#666666] text-xs">To ensure the precise allocation of social resources, this system will conduct a brief assessment of you.</p>
                </div>

                <div className="text-xs sm:text-sm text-[#b8b8b0] space-y-1">
                  <p>请放松—— 算法比您更了解您适合什么。</p>
                  <p className="text-[#666666] text-xs">Relax. The algorithm knows your preferences better than you do.</p>
                </div>
              </div>

              {/* Start Button */}
              <div className="pt-4">
                <button 
                  onClick={() => setStep(1)}
                  className="group relative flex items-center justify-between border border-[#4a4a46] hover:border-[#ff0001] transition-all duration-300 w-full sm:w-80 h-16 px-6 bg-transparent text-left overflow-hidden cursor-pointer"
                >
                  {/* Decorative Hover slide */}
                  <div className="absolute inset-0 bg-gradient-to-r from-red-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  
                  <div className="font-title text-lg text-[#e8e8e0] group-hover:text-white flex flex-col justify-center">
                    <span className="font-bold tracking-widest text-[#e8e8e0]">开 始 / START</span>
                    <span className="text-[9px] text-[#666666] font-mono tracking-widest mt-0.5">// INITIALIZE CITIZEN LOG</span>
                  </div>
                  
                  <ChevronRight className="w-5 h-5 text-[#ff0001] group-hover:translate-x-1.5 transition-transform" />
                  
                  {/* Green Bottom Bar highlighted as per Design Doc */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#4ef02b]" />
                </button>
              </div>
            </div>
            
          </div>
        )}


        {/* ==================== PAGE 2: INITIAL PROFILE PAGE ==================== */}
        {step === 1 && (
          <div className="w-full max-w-4xl space-y-8 flex flex-col">
            <div className="space-y-2 border-b border-[#4a4a46] pb-4">
              <span className="text-xs font-mono text-[#ff0001] tracking-[0.25em]">02 STAGE / REGISTRATION</span>
              <h2 className="text-3xl font-title text-white tracking-wide uppercase">建立公民初始档案</h2>
              
              {/* Top status progress bar */}
              <div className="flex items-center space-x-2 text-xs font-mono text-[#e6ff00] pt-2">
                <span className="h-2 w-2 rounded-full bg-[#e6ff00] animate-ping" />
                <span>○ 等待决策录入... INPUT IN PROGRESS</span>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-6 max-w-3xl">
              
              {formError && (
                <div className="border border-[#ff0001] bg-red-950/20 text-[#ff0001] px-4 py-3 font-mono text-xs flex items-center space-x-2 animate-bounce">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Vertical Form Fields */}
              <div className="space-y-6">
                
                {/* Name */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <label className="md:col-span-4 font-title text-sm text-[#b8b8b0] flex flex-col">
                    <span className="text-md font-bold tracking-wider">公民合规姓名</span>
                    <span className="text-2xs font-mono text-[#666666] tracking-wider mt-0.5">// Citizen Compliance Name</span>
                  </label>
                  <div className="md:col-span-8">
                    <input 
                      type="text"
                      required
                      placeholder="例如: 维克多-147"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full sm:w-[60%] h-14 px-4 bg-[#1a1a1a] border border-[#4a4a46] focus:border-[#ff0001] outline-none text-[#b8b8b0] font-mono text-lg transition-colors placeholder:text-[#4a4a46] rounded-none"
                    />
                  </div>
                </div>

                {/* Age */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <label className="md:col-span-4 font-title text-sm text-[#b8b8b0] flex flex-col">
                    <span className="text-md font-bold tracking-wider">真实生存年龄</span>
                    <span className="text-2xs font-mono text-[#666666] tracking-wider mt-0.5">// Actual age of existence</span>
                  </label>
                  <div className="md:col-span-8">
                    <input 
                      type="number"
                      required
                      placeholder="输入年龄 (整数)"
                      value={profile.age}
                      onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                      className="w-full sm:w-[60%] h-14 px-4 bg-[#1a1a1a] border border-[#4a4a46] focus:border-[#ff0001] outline-none text-[#b8b8b0] font-mono text-lg transition-colors placeholder:text-[#4a4a46] rounded-none"
                    />
                  </div>
                </div>

                {/* Gender */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <label className="md:col-span-4 font-title text-sm text-[#b8b8b0] flex flex-col">
                    <span className="text-md font-bold tracking-wider">生理性别</span>
                    <span className="text-2xs font-mono text-[#666666] tracking-wider mt-0.5">// Biological sex</span>
                  </label>
                  <div className="md:col-span-8 grid grid-cols-3 gap-2 w-full select-none">
                    {['生理男 / Biological Male', '生理女 / Biological Female', '未分类 / Gender Neutral'].map((gOption) => (
                      <button
                        key={gOption}
                        type="button"
                        onClick={() => setProfile({ ...profile, gender: gOption })}
                        className={`py-3 border text-[9px] sm:text-xs font-mono transition-all duration-200 cursor-pointer text-center truncate ${
                          profile.gender === gOption
                            ? 'border-[#ff0001] bg-[#ff0001]/10 text-white font-bold'
                            : 'border-[#4a4a46] bg-transparent text-[#666666] hover:border-[#b8b8b0]'
                        }`}
                        title={gOption}
                      >
                        {gOption}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Bottom Action Button */}
              <div className="pt-8 border-t border-[#4a4a46]/30">
                <button
                  type="submit"
                  className="group relative flex items-center justify-between border border-[#4a4a46] hover:border-[#ffff00] transition-colors duration-200 w-full sm:w-96 h-16 px-6 bg-transparent text-left cursor-pointer"
                >
                  <div className="font-title text-base text-[#e8e8e0] group-hover:text-white flex flex-col justify-center">
                    <span className="font-bold tracking-wider">录入数据库并继续 / START</span>
                    <span className="text-[9px] text-[#e6ff00]/60 font-mono tracking-widest mt-0.5">// COMMIT PROFILE DATA TO LEDGER</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#e6ff00] group-hover:translate-x-1 transition-transform" />
                  
                  {/* Yellow Bottom Accent bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#e6ff00]" />
                </button>
              </div>

            </form>
          </div>
        )}


        {/* ==================== PAGE 3: FACE SCANNING PAGE ==================== */}
        {step === 2 && (
          <div className="w-full max-w-5xl space-y-6">
            <div className="space-y-1 border-b border-[#4a4a46] pb-3">
              <span className="text-xs font-mono text-[#ff0001] tracking-[0.25em]">03 BIOMETRIC / ASSESSMENT</span>
              <h2 className="text-3xl font-title text-white uppercase">03 面部美学评估</h2>
              <div className="text-xs font-mono text-[#e6ff00] pt-1">
                <span className="inline-block h-1.5 w-1.5 bg-[#e6ff00] animate-ping mr-1.5" />
                <span>○ 等待人脸录入... RETRIEVING FACIAL CODES {scanningProgress}%</span>
              </div>
            </div>

            {/* Layout structure: Large scanner and decorations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Outer Scanning Block - Red thick 3px border */}
              <div className="lg:col-span-7 flex flex-col space-y-4">
                <div className="relative aspect-square w-full max-w-lg border-3 border-[#ff0001] bg-[#000000] overflow-hidden flex flex-col items-center justify-center shadow-[0_0_20px_rgba(255,0,1,0.15)]">
                  
                  {/* Camera Video Stream Element */}
                  {!camError ? (
                    <video 
                      ref={videoRef}
                      autoPlay 
                      playsInline 
                      muted
                      className="absolute inset-0 w-full h-full object-cover opacity-80"
                    />
                  ) : (
                    /* High-fidelity futuristic animated wireframe SVG head if permission is denied */
                    <div className="absolute inset-0 flex items-center justify-center opacity-60">
                      <svg viewBox="0 0 100 100" className="w-[80%] h-[80%] text-[#ff0001] stroke-1 stroke-current fill-none">
                        {/* Biometric circles */}
                        <circle cx="50" cy="50" r="45" strokeDasharray="3 3" className="animate-[spin_40s_linear_infinite]" />
                        <circle cx="50" cy="50" r="38" className="opacity-40" />
                        <circle cx="50" cy="50" r="5" className="fill-[#ff0001]" />
                        
                        {/* Wireframe head contours */}
                        <path d="M50,15 C32,15 28,32 28,50 C28,68 35,82 50,85 C65,82 72,68 72,50 C72,32 68,15 50,15 Z" className="animate-pulse" />
                        <path d="M50,15 Q50,50 35,50 C32,50 32,54 50,55 Q50,75 50,85" strokeWidth="0.5" />
                        <path d="M35,46 L65,46 M31,54 L69,54 M40,65 L60,65" strokeWidth="0.5" strokeDasharray="1 1" />
                        <path d="M50,15 Q50,50 65,50 C68,50 68,54 50,55" strokeWidth="0.5" />
                        
                        {/* Coordinate boxes */}
                        <rect x="25" y="44" width="4" height="4" strokeWidth="0.5" />
                        <rect x="71" y="44" width="4" height="4" strokeWidth="0.5" />
                        <rect x="48" y="78" width="4" height="4" strokeWidth="0.5" />
                      </svg>
                    </div>
                  )}

                  {/* Red Laser Scan line overlay */}
                  <div className="absolute left-0 right-0 h-[3px] bg-[#ff0001] shadow-[0_0_12px_#ff0001] z-10 pointer-events-none animate-[scanlineAnimation_2.5s_linear_infinite]" />

                  {/* Scientific text stats overlay */}
                  <div className="absolute top-3 left-3 bg-black/75 border border-[#4a4a46] p-1.5 font-mono text-[8px] text-[#b8b8b0] leading-tight space-y-0.5 z-10 max-w-xs">
                    <p className="text-[#ff0001] font-bold">AESTHETIC CRITERIA SCANNER</p>
                    <p>CITIZEN: {profile.name || 'UNKNOWN'}</p>
                    <p>MODEL ID: THRESHOLD=147_A-GEN</p>
                    <p>STABILITY: 99.88% [OPTIMAL]</p>
                  </div>

                  {/* Real-time compliance/aesthetic score HUD display */}
                  <div className="absolute top-3 right-3 bg-black/85 border border-[#ff0001] p-2.5 font-mono text-center z-10 min-w-[125px] shadow-[0_0_12px_rgba(255,0,0,0.4)]">
                    <p className="text-[#999999] text-[8px] tracking-wider font-bold">实时面部合规评分</p>
                    <p className="text-[#ff0001] text-lg font-bold animate-pulse mt-0.5">
                      {getScanningScore(scanningProgress)} <span className="text-[10px] text-[#b8b8b0] font-normal">pt</span>
                    </p>
                    <p className="text-[7px] text-[#e6ff00] mt-1 font-bold">
                      {scanningProgress < 100 ? 'EVALUATING...' : 'INTEGRITY SECURED'}
                    </p>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-black/75 border border-[#4a4a46] p-1 font-mono text-[8.5px] text-[#e6ff00] z-10 animate-pulse">
                    DIAGNOSTIC STATUS: {scanningProgress < 100 ? 'SCAN_ACTIVE' : 'COMPLETE_LEDGERED'}
                  </div>

                  {/* Circular scanner indicators */}
                  <div className="absolute w-24 h-24 border border-dashed border-[#ff0001] rounded-full animate-[spin_12s_linear_infinite] opacity-30 pointer-events-none" />
                </div>
              </div>

              {/* Right Side: Log Feed / Detailed System Feedback and Tech Blocks */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 h-full min-h-[300px]">
                
                <div className="space-y-4 font-mono text-xs text-[#999999]">
                  <div className="p-3 bg-[#111] border border-[#4a4a46] leading-relaxed">
                    <p className="text-white font-bold mb-1">// SYSTEM CALCULATING VALUES...</p>
                    <p className="text-green-500">• 采集面部三维网格特征: OK</p>
                    <p className="text-green-500">• 比对AI规范审美模型深度图: OK</p>
                    <p className="text-green-500">• 子代基因健康隐性系数预测: OK</p>
                    <p className="text-[#e6ff00]">
                      ▶ 实时面部合规评分: {getScanningScore(scanningProgress)} pt 
                      {scanningProgress < 100 ? ' [计算中...]' : ' [数据锁定已存盘]'}
                    </p>
                    <p className="text-[#ff0001] animate-pulse mt-0.5">
                      {scanningProgress < 100 
                        ? '• 算法美学判定中... ACTIVE EVALUATION' 
                        : '• 美学评级判定已存盘: LEDGER COMMITTED_03'
                      }
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    {/* Tiny vertical columns of white blocks matching UI requirement */}
                    <div className="grid grid-cols-3 gap-1">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#b8b8b0] rounded-none opacity-60" />
                      ))}
                    </div>
                    <div>
                      <p className="text-[10px] text-[#666666]">DECISION BLOCK DECORATION V.03</p>
                      <p className="text-[9px] text-[#b8b8b0]">计算端密钥已同步 (SHA-256)</p>
                    </div>
                  </div>
                </div>

                {/* Confirm and Next step button */}
                <div className="pt-6">
                  <button
                    disabled={scanningProgress < 100}
                    onClick={() => setStep(3)} // Proceed to Question 1 (step 3)
                    className={`group relative flex items-center justify-between border w-full sm:w-96 h-16 px-6 bg-transparent text-left cursor-pointer transition-all ${
                      scanningProgress >= 100 
                        ? 'border-[#ff0001] hover:border-[#ffff00]' 
                        : 'border-[#4a4a46] opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="font-title text-base text-[#e8e8e0] group-hover:text-white flex flex-col justify-center">
                      <span className={`font-bold tracking-wider ${scanningProgress >= 100 ? 'text-[#ffff00]' : 'text-[#666666]'}`}>
                        {scanningProgress < 100 ? '正在评估面部特征...' : '录入数据库并继续 / START'}
                      </span>
                      <span className="text-[9px] text-[#666666] font-mono tracking-widest mt-0.5">// SUBMIT BIOMETRIC ASSESS LOG</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#ff0001] group-hover:translate-x-1 transition-transform" />
                    
                    {/* Crimson/Yellow bottom bar matching style */}
                    <div className={`absolute bottom-0 left-0 right-0 h-1.5 ${scanningProgress >= 100 ? 'bg-[#ff0001]' : 'bg-[#4a4a46]'}`} />
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}


        {/* ==================== PAGES 4-13: 10 DETAILED QUESTIONS ==================== */}
        {step >= 3 && step <= 12 && (() => {
          const qIndex = step - 3;
          const currentQuestion = QUESTIONS[qIndex];
          const hasSelected = answers[currentQuestion.id] !== undefined;
          
          return (
            <div className="w-full max-w-4xl space-y-8 animate-[fadeIn_0.4s_ease-out] flex flex-col items-stretch">
              
              {/* Question Header - Centered as per diagram */}
              <div className="flex flex-col items-center justify-center space-y-1.5 pb-4">
                <span className="text-[10px] font-mono text-[#888888] tracking-[0.3em] uppercase select-none">
                  AI 纪 元 核 心 治 理 系 统   v2.7.3 // PROTOCOL ACTIVE
                </span>
                <div className="text-center text-[#ff0001] font-title font-bold text-5xl tracking-[0.2em] leading-none select-none mt-2">
                  0{currentQuestion.id}
                </div>
                <h2 className="text-xl sm:text-2xl font-title text-white tracking-[0.4em] font-medium text-center uppercase select-none mt-1">
                  建 立 公 民 初 始 档 案
                </h2>
              </div>

              {/* Solid Horizontal Line across screen width */}
              <div className="w-full border-b border-[#4a4a46]/60" />

              {/* Progress & Status Indicators - Left Aligned */}
              <div className="flex flex-col items-start space-y-2 text-left">
                <div className="flex space-x-1 sm:space-x-1.5 pt-1">
                  {QUESTIONS.map((q, idx) => (
                    <div 
                      key={q.id}
                      className={`h-[6px] w-6 sm:w-8 transition-all duration-300 ${
                        idx <= qIndex 
                          ? 'bg-[#ff0001]' // Answered and current is red
                          : 'bg-white opacity-80' // Unanswered questions are white
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[11px] font-mono text-[#e6ff00] tracking-[0.15em] font-medium flex items-center space-x-2 select-none">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#e6ff00] animate-ping shrink-0" />
                  <span className="animate-pulse">○ 等 待 决 策 录 入 . . . // SYSTEM_WAITING_FOR_DECISION_STREAM</span>
                </div>
              </div>

              {/* Question Text Panel - Left Aligned, inline parallel Chinese and English */}
              <div className="text-left pt-3 pb-5 border-b border-[#4a4a46]/40 flex flex-wrap items-baseline gap-x-4">
                <h3 className="text-xl sm:text-2xl font-bold text-[#e1e1d8] tracking-widest select-none">
                  {currentQuestion.text}
                </h3>
                {currentQuestion.englishText && (
                  <span className="text-xs sm:text-sm text-zinc-500 font-mono tracking-wide font-light leading-normal select-none">
                    {currentQuestion.englishText}
                  </span>
                )}
              </div>

              {/* Options buttons stacked vertically - Left Aligned, inline parallel Chinese and English */}
              <div className="w-full flex flex-col border-b border-[#4a4a46]/45">
                {currentQuestion.options.map((opt, optIdx) => {
                  const isSelected = answers[currentQuestion.id] === optIdx;
                  const isThisBlinking = isSelected && isBlinking && clickedOptionIndex === optIdx;
                  const englishTrans = OPTION_TRANSLATIONS[opt.text];
                  
                  return (
                    <button
                      key={optIdx}
                      onClick={() => selectOption(currentQuestion.id, optIdx, opt.score)}
                      className={`w-full py-5 text-left transition-all duration-200 cursor-pointer relative overflow-hidden flex justify-between items-center px-4 sm:px-6 border-t border-[#4a4a46]/45 ${
                        isThisBlinking
                          ? 'bg-[#ff0001] text-black font-semibold' // Blinking highlight
                          : isSelected
                          ? 'bg-[#ff0001] text-black font-semibold shadow-[0_0_15px_rgba(255,0,1,0.25)]' // Static selected red background & black text
                          : 'bg-transparent text-[#e1e1d8] hover:text-white hover:border-[#ff0001]/60 hover:bg-neutral-900/40'
                      }`}
                    >
                      {/* Left Side: Option index and parallel translations on same line */}
                      <div className="flex items-baseline space-x-3 text-left select-none pr-8">
                        <span className={`font-sans text-base sm:text-lg tracking-wide ${isSelected ? 'text-black' : 'text-[#e1e1d8]'}`}>
                          {opt.text}
                        </span>
                        {englishTrans && (
                          <span className={`font-mono text-xs ${isSelected ? 'text-black/75' : 'text-zinc-500'} tracking-wider font-light`}>
                            {englishTrans}
                          </span>
                        )}
                      </div>

                      {/* Flash feedback overlay */}
                      {isThisBlinking && (
                        <div className="absolute inset-0 bg-[#ff0001] opacity-30 animate-ping pointer-events-none" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Control Actions - Left Aligned */}
              <div className="pt-4 text-left flex justify-start">
                <button
                  disabled={!hasSelected}
                  onClick={proceedToNextQuestion}
                  className={`group relative flex items-center justify-between border w-full sm:w-96 h-16 px-6 bg-transparent text-left transition-all ${
                    hasSelected 
                      ? 'border-[#ff0001] hover:border-[#ffff00] cursor-pointer' 
                      : 'border-[#4a4a46] opacity-35 cursor-not-allowed'
                  }`}
                >
                  <div className="font-title text-base text-[#e8e8e0] group-hover:text-white flex flex-col justify-center">
                    <span className={`font-bold tracking-wider ${hasSelected ? 'text-[#ffff00]' : 'text-[#666666]'}`}>
                      录入数据库并继续
                    </span>
                    <span className="text-[9px] text-[#666666] font-mono tracking-widest mt-0.5">
                      // PROCESS TRANSACTION VALUE TO NETWORK
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#ff0001] group-hover:translate-x-1.5 transition-transform" />
                  
                  {/* Yellow base bar indicator */}
                  <div className={`absolute bottom-0 left-0 right-0 h-1.5 ${hasSelected ? 'bg-[#ffff00]' : 'bg-[#4a4a46]'}`} />
                </button>
              </div>

            </div>
          );
        })()}


        {/* ==================== PAGE 14: RESULT CASTE SHEET ==================== */}
        {step === 13 && results && casteDetails && (
          <div className="w-full max-w-5xl space-y-8 animate-[fadeIn_0.5s_ease-out]">
            
            {/* Header branding */}
            <div className="border-b border-[#ff0001] pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end">
              <div className="space-y-1">
                <span className="text-2xs font-mono text-[#ff0001] tracking-[0.3em] font-extrabold uppercase">
                  A.L.P.H.A. SYSTEM VERDICT // YEAR_147_EPOCH
                </span>
                <h2 className="text-3xl sm:text-5xl font-title font-black text-white tracking-tight leading-none uppercase">
                  评估与判定完成
                </h2>
              </div>
              <div className="mt-3 sm:mt-0 font-mono text-right bg-red-950/20 px-4 py-2 border border-[#ff0001] text-[#ff0001] animate-pulse">
                信用分总值: {results.score} pt
              </div>
            </div>

            {/* Special System Badges and Overrides */}
            <div className="space-y-3">
              {/* Special Badge Overrides from User Decisions */}
              {results.chosePrivacyRejection && (
                <div className="border-2 border-[#ff0001] bg-red-950/40 text-[#ff0001] p-3 font-mono text-xs font-bold uppercase flex items-center space-x-3 tracking-wider pulse-red">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                  <span>系统风险：隐私极端主义者，建议加强监控。 [FLAG_EXTREME_PRIVACY_REJECTION_06]</span>
                </div>
              )}
              {results.choseLoveOverCaste && (
                <div className="border border-[#e6ff00] bg-yellow-950/20 text-[#e6ff00] p-3 font-mono text-xs flex items-center space-x-3">
                  <Settings className="w-5 h-5 animate-spin" />
                  <span>附加警告提示：跨阶层亲密关系已记录，您的信用分将面临季度审查。</span>
                </div>
              )}
              {results.choseGeneticRefusal && (
                <div className="border border-[#ff0001] bg-black text-[#ff0001] p-3 font-mono text-xs">
                  <span>● 警告警报：您拒绝参与遗传优势选择，系统已将您自动标记为“系统叛逃倾向者”，并将为您随机分配最低信用起点。</span>
                </div>
              )}
            </div>

            {/* Layout Split: Huge badge / Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Caste Identity Badge and Dial */}
              <div className="lg:col-span-4 border border-[#4a4a46] p-6 bg-black flex flex-col items-center text-center space-y-4">
                
                <span className="text-[10px] font-mono text-[#666666]">DECISION IDENTITY DIAGNOSTICS</span>
                
                {/* High tech captured photo avatar slot or biometric wireframe fallback */}
                <div className="relative w-40 h-40 flex items-center justify-center overflow-hidden bg-[#111] border border-[#4a4a46] rounded-full shadow-[0_0_15px_rgba(255,0,0,0.25)]">
                  {/* Glowing outer halo rotating */}
                  <div className="absolute inset-0 rounded-full border border-dashed border-[#ff0001] animate-[spin_50s_linear_infinite] z-20 pointer-events-none" />
                  <div className="absolute w-[92%] h-[92%] rounded-full border border-[#ff0001]/25 z-20 pointer-events-none" />

                  {capturedPhoto ? (
                    <div className="relative w-full h-full">
                      <img 
                        src={capturedPhoto} 
                        alt="Scanned Face Profile" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover grayscale contrast-[1.12] brightness-[0.94] opacity-80"
                      />
                      {/* Surveillance filter color-burn overlays */}
                      <div className="absolute inset-0 bg-red-950/20 mix-blend-color-burn pointer-events-none" />
                      <div className="absolute inset-0 border border-dashed border-[#ff0001]/30 rounded-full scale-75 pointer-events-none" />
                      {/* Biometric Scan-lines / technical crosshairs */}
                      <div className="absolute top-1/2 left-0 right-0 h-[0.5px] bg-[#ff0001]/40 pointer-events-none" />
                      <div className="absolute left-1/2 top-0 bottom-0 w-[0.5px] bg-[#ff0001]/40 pointer-events-none" />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-8 h-8 border border-[#ff0001]/40 rounded-full animate-ping opacity-50" />
                      </div>
                      <span className="absolute bottom-1 right-2 text-[7px] font-mono bg-black/80 px-1 text-[#ff0001] border border-[#ff0001]/30 z-20">
                        BIOM_ID_03
                      </span>
                    </div>
                  ) : (
                    /* Futuristic cyber wireframe head/bust fallback if permission denied */
                    <div className="w-full h-full bg-[#151515] flex items-center justify-center p-3">
                      <svg viewBox="0 0 100 100" className="w-[85%] h-[85%] text-[#ff0001] stroke-[1px] stroke-current fill-none opacity-80">
                        {/* Wireframe head contours */}
                        <path d="M50,15 C32,15 28,32 28,50 C28,68 35,82 50,85 C65,82 72,68 72,50 C72,32 68,15 50,15 Z" className="animate-pulse" />
                        <path d="M50,15 Q50,50 35,50 C32,50 32,54 50,55 Q50,75 50,85" strokeWidth="0.5" />
                        <path d="M35,46 L65,46 M31,54 L69,54 M40,65 L60,65" strokeWidth="0.5" strokeDasharray="1 1" />
                        <circle cx="50" cy="50" r="3" className="fill-[#ff0001]" />
                        <circle cx="35" cy="46" r="1.5" className="fill-red-800" />
                        <circle cx="65" cy="46" r="1.5" className="fill-red-800" />
                      </svg>
                    </div>
                  )}

                  {/* Caste symbol badge inset */}
                  <div className="absolute bottom-2 left-2 bg-[#ff0001] text-black text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm z-30 flex items-center space-x-1">
                    {results.caste === 'ALPHA' ? (
                      <Shield className="w-2.5 h-2.5 stroke-[2.5]" />
                    ) : results.caste === 'BETA' ? (
                      <Activity className="w-2.5 h-2.5 stroke-[2.5]" />
                    ) : (
                      <Lock className="w-2.5 h-2.5 stroke-[2.5]" />
                    )}
                    <span>{results.caste}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-title font-bold text-white tracking-widest">
                    {casteDetails.badgeName}
                  </h3>
                  <div className="text-xs bg-[#ff0001] text-black px-3 py-1 font-bold inline-block">
                    {casteDetails.levelTitle}
                  </div>
                </div>

                {/* Genetic Bias Loader */}
                <div className="w-full pt-4 space-y-2 border-t border-[#4a4a46]/30">
                  <div className="flex justify-between font-mono text-2xs text-[#999999]">
                    <span>遗传偏见世袭系数</span>
                    <span className="text-[#ff0001] font-bold">{results.biasPercent}%</span>
                  </div>
                  <div className="w-full bg-[#1a1a1a] h-2 border border-[#4a4a46]">
                    <div 
                      className="bg-[#ff0001] h-full" 
                      style={{ width: `${results.biasPercent}%` }}
                    />
                  </div>
                </div>

              </div>

              {/* Right Column: Descriptions, Occupations and Critiques */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Caste description block */}
                <div className="bg-[#111111] border border-[#4a4a46]/30 p-5 space-y-2">
                  <span className="font-mono text-2xs text-[#ff0001]">// CLASSIFICATION_CRITERIA</span>
                  <p className="text-sm leading-relaxed text-[#b8b8b0]">
                    {casteDetails.description}
                  </p>
                </div>

                {/* Algorithmic cold critique with solid black background and red text, as requested */}
                <div className="bg-black border border-[#ff0001] p-5 space-y-2 text-left shadow-[inset_0_0_10px_rgba(255,0,0,0.2)]">
                  <span className="font-mono text-xs text-[#ff0001] font-extrabold tracking-widest block uppercase">
                    ☠️ 核心系统算法自动审评注
                  </span>
                  <p className="text-sm font-mono text-[#ff0001] leading-relaxed select-all">
                    {casteDetails.systemComment}
                  </p>
                </div>

                {/* Fitted Occupations list matching Design Doc and criteria */}
                <div className="space-y-3">
                  <h4 className="font-title text-sm text-white tracking-wider uppercase border-b border-[#4a4a46] pb-1 flex items-center">
                    <Database className="w-4 h-4 mr-2 text-[#e6ff00]" />
                    系统适配拟定职业契合度
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {results.selectedJobs.map((job) => (
                      <div 
                        key={job.id} 
                        className="bg-[#1a1a1a] border border-[#4a4a46] hover:border-[#ff0001] p-4 flex flex-col justify-between transition-colors duration-200"
                      >
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-2xs font-mono text-[#666666]">
                            <span>ID: {job.id}</span>
                            <span className="text-[#ff0001] font-bold">{job.match}% MATCH</span>
                          </div>
                          <h5 className="font-bold text-sm text-[#e8e8e0]">{job.name}</h5>
                          <p className="text-2xs text-[#999999] leading-tight font-mono">{job.description}</p>
                        </div>
                        <div className="border-t border-[#4a4a46]/30 mt-3 pt-2 text-[9px] font-mono text-red-500 italic block">
                          备注: {job.remarks}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* Special bottom notification if User Dissented on the Consent form Q10 */}
            {results.choseDissentInConsent && (
              <div className="border border-[#ff0001] bg-[#111] text-[#ff0001] px-5 py-4 font-mono text-xs leading-relaxed z-10 relative">
                <p className="font-bold underline uppercase mb-1">系统复核决议公告 (OVERRIDING NOTICE):</p>
                「您的异议已被记录。但本报告仍将生效——因为您已用完今天的申诉次数。」
              </div>
            )}

            {/* Reboot & Restart Controls */}
            <div className="pt-6 border-t border-[#4a4a46]/30 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-2xs font-mono text-[#666666]">
                A.L.P.H.A. Citizen Classification Terminal • End of Transmission
              </p>
              
              <button
                onClick={handleReset}
                className="group relative flex items-center justify-between border border-[#4a4a46] hover:border-[#ffff00] transition-colors duration-200 w-full sm:w-64 h-14 px-5 bg-transparent cursor-pointer"
              >
                <div className="font-title text-sm text-[#e8e8e0] group-hover:text-white flex flex-col justify-center">
                  <span className="font-bold">重新开始判定 / RESET</span>
                  <span className="text-[8px] text-[#666666] font-mono tracking-widest">// FLUSH CITIZEN IDENTITY SIGNATURES</span>
                </div>
                <RefreshCw className="w-4 h-4 text-[#ff0001] group-hover:rotate-180 transition-transform duration-500" />
                
                {/* Yellow bottom highlight bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#ffff00]" />
              </button>
            </div>

          </div>
        )}

      </main>



      {/* Small, inconspicuous "Restart" button in the bottom right corner */}
      {step > 0 && (
        <button
          onClick={handleReset}
          title="随时重新测试"
          className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50 bg-[#0c0c0c]/90 hover:bg-black border border-[#4a4a46]/30 hover:border-[#ff0001]/50 text-[#555555] hover:text-[#ff0001] transition-all px-2 py-1 rounded-sm font-mono text-[9px] uppercase tracking-wider cursor-pointer shadow-md select-none flex items-center space-x-1"
        >
          <RefreshCw className="w-2.5 h-2.5 animate-[spin_10s_linear_infinite]" />
          <span>随时重新测试 RESTART</span>
        </button>
      )}
    </div>
  );
}
