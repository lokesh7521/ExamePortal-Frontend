import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Lock,
  Mail,
  User as UserIcon,
  ArrowRight,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Award,
  BookOpen,
  RefreshCw,
  KeyRound,
  Sparkles,
  ChevronRight,
  X,
  Eye,
  EyeOff,
  PlusCircle,
  Users,
  Shield,
  ArrowLeft,
  ClipboardList,
  FileText,
  Download,
  ChevronDown,
  Search,
  Building2,
  Trash2,
  UserPlus,
  Camera,
  Phone,
  Crop,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  Move,
  Edit3,
  Filter,
  Upload,
  Ban,
  Menu,
  Copy,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import './App.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth').replace(/\/+$/, '');

export const COURSE_OPTIONS = [
  'B.Tech',
  'BCA',
  'MCA',
  'M.Tech',
  'B.Sc',
  'BBA',
  'MBA',
  'Diploma',
];

export const BRANCH_OPTIONS = [
  'Computer Science & Engineering (CSE)',
  'Artificial Intelligence & Data Science (AI & DS)',
  'Information Technology (IT)',
  'Electronics & Communication (ECE)',
  'Electrical Engineering (EE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Cyber Security',
];

export const YEAR_SEMESTER_OPTIONS = [
  '1st Year (Sem 1)',
  '1st Year (Sem 2)',
  '2nd Year (Sem 3)',
  '2nd Year (Sem 4)',
  '3rd Year (Sem 5)',
  '3rd Year (Sem 6)',
  '4th Year (Sem 7)',
  '4th Year (Sem 8)',
];

export const DEFAULT_YEAR_SECTIONS = {
  '1st Year': ['Section A', 'Section B'],
  '2nd Year': ['Section A', 'Section B'],
  '3rd Year': ['Section A', 'Section B'],
  '4th Year': ['Section A', 'Section B'],
};

export const SECTION_OPTIONS = [
  'Section A',
  'Section B',
  'Section C',
  'Section D',
  'Batch 1',
  'Batch 2',
];

export const EXAM_TYPE_OPTIONS = [
  'Main Exam',
  'Assignment',
  'Practice Test',
  'Mid-Term Exam',
  'End-Term / Final Exam',
  'Unit Test / Quiz',
  'Practical / Lab Exam',
  'Internal Assessment',
];

export const TARGET_YEAR_CHOICES = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
];

const DEFAULT_EXAM_INSTRUCTIONS = `1. Read every question carefully before selecting or entering your answer.
2. Do not switch browser tabs, minimize the window, or exit full-screen mode during the exam.
3. Ensure a stable internet connection before starting the assessment.
4. No external study material, mobile phones, or unauthorized applications are permitted.
5. The assessment will auto-submit when the allotted timer expires.`;

const createBlankQuestion = (marks = 2) => ({
  tempId: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  question_type: 'MCQ',
  question_text: '',
  options: ['', '', '', ''],
  correct_answer: '0',
  marks,
});

// Fallback compatibility
const CLASS_OPTIONS = COURSE_OPTIONS;

export default function App() {
  // URL Routing: checks whether URL is '/admin'
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const isAdminRoute = currentPath.toLowerCase().startsWith('/admin');

  // User session in localStorage
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('smartexam_auth_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Student Login Form Fields
  const [studentForm, setStudentForm] = useState({
    email: '',
    password: '',
  });

  // Admin Login Form Fields
  const [adminForm, setAdminForm] = useState({
    username: '',
    password: '',
  });

  // Password visibility & Keep me logged in states
  const [showPassword, setShowPassword] = useState(false);
  const [keepMeLoggedIn, setKeepMeLoggedIn] = useState(true);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Forgot Password Modal states (Student)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1 = Request OTP, 2 = Verify OTP & Set Password, 3 = Success
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [otpResendCountdown, setOtpResendCountdown] = useState(0);

  useEffect(() => {
    let timer;
    if (otpResendCountdown > 0) {
      timer = setTimeout(() => setOtpResendCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpResendCountdown]);

  // Student Dashboard state
  const [studentTab, setStudentTab] = useState('exams'); // 'exams' | 'results' | 'security'
  const [studentSubTab, setStudentSubTab] = useState('active'); // 'active' | 'completed'
  const [isAssessmentsOpen, setIsAssessmentsOpen] = useState(true);
  const [assessmentSearchQuery, setAssessmentSearchQuery] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isRefreshingStudent, setIsRefreshingStudent] = useState(false);
  const [studentData, setStudentData] = useState(null);
  const [isAdminMobileMenuOpen, setIsAdminMobileMenuOpen] = useState(false);

  // Student Exam Runner (Instructions -> Live Proctored Exam -> Instant Result)
  const [studentExamPhase, setStudentExamPhase] = useState('idle'); // 'idle' | 'instructions' | 'running' | 'result'
  const [activeExamPaper, setActiveExamPaper] = useState(null);
  const [examStartLoadingId, setExamStartLoadingId] = useState(null);
  const [examRunnerError, setExamRunnerError] = useState('');
  const [instructionsAgreed, setInstructionsAgreed] = useState(false);
  const [examAnswers, setExamAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [examRemainingSeconds, setExamRemainingSeconds] = useState(0);
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);
  const [examSubmittedResult, setExamSubmittedResult] = useState(null);
  const [showRetestInput, setShowRetestInput] = useState(false);
  const [retestReasonText, setRetestReasonText] = useState('');
  const [isRequestingRetest, setIsRequestingRetest] = useState(false);
  const [retestFeedbackMsg, setRetestFeedbackMsg] = useState('');
  const isSubmittingExamRef = useRef(false);
  const examStartedAtRef = useRef(0);
  const examEndTimestampRef = useRef(0);
  const examAnswersRef = useRef({});

  const getUserDisplayName = (user = session?.user) => {
    if (!user) return 'User';
    if (user.first_name || user.last_name) {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim();
    }
    if (studentData?.student_name) {
      return studentData.student_name;
    }
    return user.username || 'User';
  };

  const getUserInitials = (user = session?.user) => {
    if (!user) return 'LK';
    if (user.first_name && user.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    }
    const name = getUserDisplayName(user);
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    if (name.length >= 2) {
      return name.slice(0, 2).toUpperCase();
    }
    return 'LK';
  };

  const getStudentDisplayName = () => getUserDisplayName().toUpperCase();
  const getStudentInitials = () => getUserInitials();

  // Sequential Student ID: 1, 2, 3, 4, 5... ordered alphabetically by student name
  // When any student is removed or added, IDs automatically re-index contiguously
  const getStudentPortalId = (student, allStudents = adminStudents) => {
    if (!student) return '';
    if (allStudents && allStudents.length > 0) {
      const sorted = [...allStudents].sort((a, b) => {
        const nameA = (a.first_name || a.last_name ? `${a.first_name || ''} ${a.last_name || ''}`.trim() : a.username || '').toLowerCase();
        const nameB = (b.first_name || b.last_name ? `${b.first_name || ''} ${b.last_name || ''}`.trim() : b.username || '').toLowerCase();
        return nameA.localeCompare(nameB);
      });
      const index = sorted.findIndex((s) => s.id === student.id);
      if (index >= 0) return `${index + 1}`;
    }
    if (student.portal_id) {
      return String(student.portal_id);
    }
    return '1';
  };

  const handleDownloadConfigFile = () => {
    const configXml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>originatorVersion</key>
  <string>SmartExam SEB 3.0</string>
  <key>startURL</key>
  <string>http://localhost:5173/</string>
  <key>sendBrowserExamKey</key>
  <true/>
  <key>allowQuit</key>
  <true/>
</dict>
</plist>`;
    const blob = new Blob([configXml], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SmartExam_Poornima_Assessment.seb';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSEB = () => {
    window.open('https://safeexambrowser.org/download_en.html', '_blank', 'noopener,noreferrer');
  };

  // Admin Dashboard state
  const [adminTab, setAdminTab] = useState('exams'); // Default to 'exams' page on admin login
  const [adminData, setAdminData] = useState(null);
  const [adminStudents, setAdminStudents] = useState([]);
  const [adminExams, setAdminExams] = useState([]);

  // Helper to format default exam creator display name
  const getDefaultAuthorName = () => {
    const raw = getUserDisplayName(session?.user);
    if (!raw || raw === 'User') return '';
    return raw === raw.toUpperCase()
      ? raw.replace(/\b\w+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
      : raw;
  };

  // Create / Edit Exam Wizard state (Admin)
  const [createExamStep, setCreateExamStep] = useState(1); // 1: Basic Info, 2: Instructions, 3: Questions, 4: Marks & Students
  const [newExamForm, setNewExamForm] = useState({
    title: '',
    exam_type: 'Main Exam',
    subject: '',
    author_name: '',
    description: '',
    instructions: DEFAULT_EXAM_INSTRUCTIONS,
    target_years: ['All Years'],
    selection_mode: 'BY_YEAR', // 'BY_YEAR' | 'SPECIFIC_STUDENTS'
    eligible_student_ids: [],
    excluded_student_ids: [],
    questions: [createBlankQuestion(2)],
    duration_minutes: 60,
    exam_date: '',
    start_time: '',
    end_time: '',
    total_marks: 100,
    passing_marks: 40,
    negative_marking: false,
    negative_marks_per_wrong: 0.25,
    auto_submit_on_tab_switch: true,
    allow_reattempt: false,
    is_active: true,
  });
  const [defaultQuestionMarks, setDefaultQuestionMarks] = useState(2);
  const [examStudentSearch, setExamStudentSearch] = useState('');
  const [specificModeYearFilter, setSpecificModeYearFilter] = useState('ALL');
  const [editingExamId, setEditingExamId] = useState(null);
  const [isCreatingExam, setIsCreatingExam] = useState(false);
  const [examFormMsg, setExamFormMsg] = useState({ type: '', text: '' });
  const [examSearchTerm, setExamSearchTerm] = useState('');
  const [examYearFilter, setExamYearFilter] = useState('ALL');
  const [isRefreshingExams, setIsRefreshingExams] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);
  const [isDeletingExam, setIsDeletingExam] = useState(false);
  const [togglingExamId, setTogglingExamId] = useState(null);

  // Admin Exam Results, Leaderboard & Re-Test state
  const [viewingExamResults, setViewingExamResults] = useState(null);
  const [examResultsData, setExamResultsData] = useState(null);
  const [loadingExamResults, setLoadingExamResults] = useState(false);
  const [examResultsSubTab, setExamResultsSubTab] = useState('leaderboard'); // 'leaderboard' | 'not_attempted'
  const [examResultsSearch, setExamResultsSearch] = useState('');
  const [examResultsMsg, setExamResultsMsg] = useState({ type: '', text: '' });
  const [resettingStudentId, setResettingStudentId] = useState(null);

  // Admin Student Management state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('ALL');
  const [selectedYearFilter, setSelectedYearFilter] = useState('ALL');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState('ALL');
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [showViewingPassword, setShowViewingPassword] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [isRefreshingStudents, setIsRefreshingStudents] = useState(false);

  // Dynamic Year-wise Sections State
  const [yearSections, setYearSections] = useState(() => {
    try {
      const saved = localStorage.getItem('smartexam_college_year_sections');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          '1st Year': Array.from(new Set([...(parsed['1st Year'] || []), 'Section A', 'Section B'])),
          '2nd Year': Array.from(new Set([...(parsed['2nd Year'] || []), 'Section A', 'Section B'])),
          '3rd Year': Array.from(new Set([...(parsed['3rd Year'] || []), 'Section A', 'Section B'])),
          '4th Year': Array.from(new Set([...(parsed['4th Year'] || []), 'Section A', 'Section B'])),
        };
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_YEAR_SECTIONS;
  });

  const [isAddingSectionInline, setIsAddingSectionInline] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionError, setNewSectionError] = useState('');
  const [isAddingModalSection, setIsAddingModalSection] = useState(false);
  const [modalNewSectionName, setModalNewSectionName] = useState('');

  const updateYearSections = (updated) => {
    setYearSections(updated);
    try {
      localStorage.setItem('smartexam_college_year_sections', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleAddNewSection = (targetYear, name) => {
    const trimmed = (name || '').trim();
    if (!trimmed) return;

    let formattedSection = trimmed;
    if (/^[A-Za-z]$/.test(trimmed)) {
      formattedSection = `Section ${trimmed.toUpperCase()}`;
    } else if (/^\d+$/.test(trimmed)) {
      formattedSection = `Section ${trimmed}`;
    } else if (/^sec\s*[a-zA-Z0-9]+$/i.test(trimmed)) {
      formattedSection = trimmed.replace(/^sec\s*/i, 'Section ');
    }

    const yearKey = (!targetYear || targetYear === 'ALL')
      ? (selectedYearFilter === 'ALL' ? '1st Year' : selectedYearFilter)
      : targetYear;

    const currentList = yearSections[yearKey] || ['Section A', 'Section B'];

    if (currentList.some((s) => s.toLowerCase() === formattedSection.toLowerCase())) {
      setNewSectionError(`"${formattedSection}" already exists in ${yearKey}`);
      return;
    }

    const updated = {
      ...yearSections,
      [yearKey]: [...currentList, formattedSection],
    };
    updateYearSections(updated);
    setSelectedSectionFilter(formattedSection);
    setIsAddingSectionInline(false);
    setNewSectionName('');
    setNewSectionError('');
  };

  const handleRemoveCustomSection = (targetYear, secNameToRemove) => {
    const yearKey = (!targetYear || targetYear === 'ALL')
      ? (selectedYearFilter === 'ALL' ? '1st Year' : selectedYearFilter)
      : targetYear;

    const currentList = yearSections[yearKey] || [];
    const updated = {
      ...yearSections,
      [yearKey]: currentList.filter((s) => s !== secNameToRemove),
    };
    updateYearSections(updated);
    if (selectedSectionFilter === secNameToRemove) {
      setSelectedSectionFilter('ALL');
    }
  };

  const [newStudentForm, setNewStudentForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    enrollment_no: '',
    year_semester: '',
    photo: '',
    password: '',
  });
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [studentManagementMsg, setStudentManagementMsg] = useState({ type: '', text: '' });
  const [showNavDropdown, setShowNavDropdown] = useState(false);

  // Close nav dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.user-nav-dropdown-wrapper')) {
        setShowNavDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Student Crop & DP state
  const cropCanvasRef = useRef(null);
  const cropImageObjRef = useRef(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [cropBaseScale, setCropBaseScale] = useState(1);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [cropRotation, setCropRotation] = useState(0);
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showNewStudentPassword, setShowNewStudentPassword] = useState(false);

  // Profile Photo Edit Options & Camera Modal State
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const photoFileInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const startCamera = async () => {
    setCameraError('');
    setShowCameraModal(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera is not supported on this device/browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' },
        audio: false,
      });
      cameraStreamRef.current = stream;
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
        cameraVideoRef.current.play().catch((e) => console.warn(e));
      }
    } catch (err) {
      console.error('Camera access error:', err);
      let msg = 'Unable to access camera. Please allow camera permissions or upload a photo from your device.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Camera permission was denied. Please allow camera access in your browser or choose Upload Pic.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'No camera device found on this system. You can choose Upload Pic instead.';
      }
      setCameraError(msg);
    }
  };

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    setShowCameraModal(false);
    setCameraError('');
  };

  const handleVideoRef = (videoNode) => {
    cameraVideoRef.current = videoNode;
    if (videoNode && cameraStreamRef.current) {
      videoNode.srcObject = cameraStreamRef.current;
      videoNode.play().catch((e) => console.warn(e));
    }
  };

  const captureFromCamera = () => {
    if (!cameraVideoRef.current) return;
    const video = cameraVideoRef.current;
    const canvas = document.createElement('canvas');
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    // Mirror horizontally so it matches selfie preview
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    stopCamera();
    setCropImageSrc(dataUrl);
    setShowCropModal(true);
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (showPhotoOptions && !e.target.closest('.admission-dp-wrapper')) {
        setShowPhotoOptions(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showPhotoOptions]);

  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const CROP_RADIUS = 115; // 230px diameter DP circle

  const openAddStudentModal = () => {
    if (window.location.pathname !== '/admin/registration') {
      window.history.pushState({}, '', '/admin/registration');
    }
    setCurrentPath('/admin/registration');
    setEditingStudentId(null);
    setNewStudentForm({
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      phone_number: '',
      enrollment_no: '',
      year_semester: '',
      photo: '',
      password: '',
    });
    setShowNewStudentPassword(false);
    setStudentManagementMsg({ type: '', text: '' });
    setShowAddStudentModal(true);
  };

  const openEditStudentModal = (student) => {
    const targetPath = `/admin/editstudent/${student.id}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPath(targetPath);
    setEditingStudentId(student.id);
    const fullName = student.first_name || student.last_name
      ? `${student.first_name || ''} ${student.last_name || ''}`.trim()
      : student.username || '';
    setNewStudentForm({
      username: student.username || '',
      email: student.email || '',
      first_name: fullName,
      last_name: student.last_name || '',
      phone_number: student.phone_number || '',
      enrollment_no: student.enrollment_no || '',
      year_semester: student.year_semester || '1st Year',
      photo: student.photo || '',
      password: '',
    });
    setShowNewStudentPassword(false);
    setStudentManagementMsg({ type: '', text: '' });
    setShowAddStudentModal(true);
  };

  // Synchronize browser URL with Admin Portal views & pages
  useEffect(() => {
    const raw = (currentPath || window.location.pathname || '').toLowerCase();
    const clean = raw.replace(/\/+$/, '');

    if (clean.startsWith('/admin')) {
      if (
        clean === '/admin/registration' ||
        clean === '/admin/regstation' ||
        clean === '/admin/register' ||
        clean === '/admin/addstudent' ||
        clean === '/admin/add-student'
      ) {
        setAdminTab('students');
        setViewingStudent(null);
        if (!showAddStudentModal || editingStudentId) {
          openAddStudentModal();
        }
      } else if (clean.startsWith('/admin/editstudent/') || (clean.startsWith('/admin/students/') && clean.endsWith('/edit'))) {
        const parts = clean.split('/');
        const sId = parseInt(parts[parts.length - (clean.endsWith('/edit') ? 2 : 1)], 10);
        setAdminTab('students');
        setViewingStudent(null);
        if (sId && adminStudents.length > 0) {
          const found = adminStudents.find((s) => s.id === sId);
          if (found && editingStudentId !== sId) {
            openEditStudentModal(found);
          }
        }
      } else if (clean.startsWith('/admin/students/') || clean.startsWith('/admin/student/')) {
        const sId = parseInt(clean.split('/').pop(), 10);
        setShowAddStudentModal(false);
        setEditingStudentId(null);
        if (sId) {
          if (adminStudents.length > 0) {
            const found = adminStudents.find((s) => s.id === sId);
            if (found && (!viewingStudent || viewingStudent.id !== sId)) {
              setViewingStudent(found);
            }
          }
          fetchSingleStudent(sId);
        }
      } else if (clean === '/admin/students' || clean === '/admin/registered-students') {
        setAdminTab('students');
        setShowAddStudentModal(false);
        setViewingStudent(null);
        setViewingExamResults(null);
        setEditingStudentId(null);
      } else if (clean.startsWith('/admin/exams/') && clean.endsWith('/results')) {
        const parts = clean.split('/').filter(Boolean);
        const exId = parseInt(parts[2], 10);
        if (!isNaN(exId)) {
          setAdminTab('exams');
          setShowAddStudentModal(false);
          setViewingStudent(null);
          setEditingStudentId(null);
          if (!viewingExamResults || viewingExamResults.id !== exId) {
            fetchExamResultsDetails(exId);
          }
        }
      } else if (clean === '/admin/exams' || clean === '/admin') {
        setAdminTab('exams');
        setShowAddStudentModal(false);
        setViewingStudent(null);
        setViewingExamResults(null);
        setEditingStudentId(null);
      } else if (clean === '/admin/create-exam' || clean === '/admin/createexam') {
        setAdminTab('create_exam');
        setShowAddStudentModal(false);
        setViewingStudent(null);
        setViewingExamResults(null);
        setEditingStudentId(null);
      }
    }
  }, [currentPath, adminStudents]);

  // Pre-fill Created By field on Create Exam when session loads
  useEffect(() => {
    if (session?.user && !editingExamId && !newExamForm.author_name) {
      const defAuthor = getDefaultAuthorName();
      if (defAuthor) {
        setNewExamForm((prev) => (prev.author_name ? prev : { ...prev, author_name: defAuthor }));
      }
    }
  }, [session?.user, adminTab]);


  const handleDocFileSelect = (e, fieldKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be under 10MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNewStudentForm((prev) => ({
        ...prev,
        [fieldKey]: reader.result,
        [`${fieldKey}_name`]: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDocRemove = (fieldKey) => {
    setNewStudentForm((prev) => ({
      ...prev,
      [fieldKey]: '',
      [`${fieldKey}_name`]: '',
    }));
  };

  const handleViewDocument = (base64Data, docTitle) => {
    if (!base64Data) return;
    const newTab = window.open();
    if (newTab) {
      if (base64Data.startsWith('data:image')) {
        newTab.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${docTitle}</title>
              <style>
                body { margin: 0; background: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-family: sans-serif; color: #fff; }
                img { max-width: 90vw; max-height: 85vh; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); object-fit: contain; }
                .header { margin-bottom: 12px; font-size: 16px; font-weight: 600; color: #94a3b8; }
              </style>
            </head>
            <body>
              <div class="header">${docTitle}</div>
              <img src="${base64Data}" alt="${docTitle}" />
            </body>
          </html>
        `);
        newTab.document.close();
      } else {
        newTab.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${docTitle}</title>
              <style>body { margin: 0; padding: 0; overflow: hidden; }</style>
            </head>
            <body>
              <iframe src="${base64Data}" frameborder="0" style="width:100%; height:100vh;" allowfullscreen></iframe>
            </body>
          </html>
        `);
        newTab.document.close();
      }
    }
  };

  // When crop image changes, fit full image inside circular frame by default
  useEffect(() => {
    if (!cropImageSrc) return;
    const img = new Image();
    img.onload = () => {
      cropImageObjRef.current = img;
      const maxDim = Math.max(img.width, img.height);
      // Fit full image completely inside circular crop frame with slight margin
      const fitScale = maxDim > 0 ? (CROP_RADIUS * 2 * 0.95) / maxDim : 1;
      setCropBaseScale(fitScale);
      setCropZoom(1); // 1 = 100% (Full photo visible)
      setCropOffset({ x: 0, y: 0 });
      setCropRotation(0);
    };
    img.src = cropImageSrc;
  }, [cropImageSrc]);

  // Redraw canvas with circular cutout mask and guidelines
  useEffect(() => {
    if (!showCropModal || !cropCanvasRef.current || !cropImageObjRef.current) return;
    const canvas = cropCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = cropImageObjRef.current;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // 1. Draw image with pan, zoom (effectiveScale), and rotation
    const effectiveScale = cropBaseScale * cropZoom;
    ctx.save();
    ctx.translate(cx + cropOffset.x, cy + cropOffset.y);
    ctx.rotate((cropRotation * Math.PI) / 180);
    ctx.scale(effectiveScale, effectiveScale);
    ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);
    ctx.restore();

    // 2. Circular cutout overlay (dark outside, clear inside)
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.arc(cx, cy, CROP_RADIUS, 0, Math.PI * 2, true);
    ctx.fill();

    // 3. Ring border and rule of thirds guidelines
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_RADIUS, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const dThird = (CROP_RADIUS * 2) / 3;
    const startX = cx - CROP_RADIUS;
    const startY = cy - CROP_RADIUS;
    ctx.beginPath();
    ctx.moveTo(startX + dThird, cy - CROP_RADIUS);
    ctx.lineTo(startX + dThird, cy + CROP_RADIUS);
    ctx.moveTo(startX + dThird * 2, cy - CROP_RADIUS);
    ctx.lineTo(startX + dThird * 2, cy + CROP_RADIUS);
    ctx.moveTo(cx - CROP_RADIUS, startY + dThird);
    ctx.lineTo(cx + CROP_RADIUS, startY + dThird);
    ctx.moveTo(cx - CROP_RADIUS, startY + dThird * 2);
    ctx.lineTo(cx + CROP_RADIUS, startY + dThird * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, [showCropModal, cropZoom, cropOffset, cropRotation, cropBaseScale]);

  const handlePhotoSelect = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Please choose an image under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setCropImageSrc(reader.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };
  const handleFileSelectForCrop = handlePhotoSelect;

  const handleRecropExisting = () => {
    if (newStudentForm.photo) {
      setCropImageSrc(newStudentForm.photo);
      setShowCropModal(true);
    }
  };

  const handleCropMouseDown = (e) => {
    setIsDraggingCrop(true);
    setDragStart({ x: e.clientX - cropOffset.x, y: e.clientY - cropOffset.y });
  };

  const handleCropMouseMove = (e) => {
    if (!isDraggingCrop) return;
    setCropOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleCropMouseUp = () => {
    setIsDraggingCrop(false);
  };

  const handleCropTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDraggingCrop(true);
      setDragStart({
        x: e.touches[0].clientX - cropOffset.x,
        y: e.touches[0].clientY - cropOffset.y,
      });
    }
  };

  const handleCropTouchMove = (e) => {
    if (!isDraggingCrop || e.touches.length !== 1) return;
    setCropOffset({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  };

  const handleCropTouchEnd = () => {
    setIsDraggingCrop(false);
  };

  const handleApplyCrop = () => {
    const img = cropImageObjRef.current;
    if (!img) return;

    const exportSize = 360;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = exportSize;
    offCanvas.height = exportSize;
    const offCtx = offCanvas.getContext('2d');

    const outCx = exportSize / 2;
    const outCy = exportSize / 2;
    const scaleRatio = (exportSize / 2) / CROP_RADIUS;
    const effectiveScale = cropBaseScale * cropZoom;

    offCtx.save();
    offCtx.fillStyle = '#ffffff';
    offCtx.fillRect(0, 0, exportSize, exportSize);

    offCtx.translate(outCx + cropOffset.x * scaleRatio, outCy + cropOffset.y * scaleRatio);
    offCtx.rotate((cropRotation * Math.PI) / 180);
    offCtx.scale(effectiveScale * scaleRatio, effectiveScale * scaleRatio);
    offCtx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);
    offCtx.restore();

    const croppedDataUrl = offCanvas.toDataURL('image/jpeg', 0.92);
    setNewStudentForm((prev) => ({ ...prev, photo: croppedDataUrl }));
    setShowCropModal(false);
  };

  // Sync session with localStorage
  useEffect(() => {
    if (session) {
      localStorage.setItem('smartexam_auth_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('smartexam_auth_session');
    }
  }, [session]);

  // Load dashboard data when authenticated
  useEffect(() => {
    if (session?.user?.role === 'STUDENT') {
      fetchStudentDashboard();
    } else if (session?.user?.role === 'ADMIN') {
      fetchAdminDashboard();
      fetchAdminStudents();
      fetchAdminExams();
    }
  }, [session]);

  // 1. Student Login Handler
  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch(`${API_BASE}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: studentForm.email.trim(),
          password: studentForm.password,
          expected_role: 'STUDENT',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Invalid email or password.');
      }

      if (data.user?.role !== 'STUDENT') {
        throw new Error('Access denied: No registered student account found with these credentials.');
      }

      setSession({ user: data.user, access: data.access, refresh: data.refresh });
      setSuccessMessage(`Welcome back, ${data.user.username}!`);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Admin Login Handler (on /admin route)
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch(`${API_BASE}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminForm.username.trim(),
          email: adminForm.username.trim(),
          password: adminForm.password,
          expected_role: 'ADMIN',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Invalid administrator credentials.');
      }

      if (data.user?.role !== 'ADMIN' && !data.user?.is_staff) {
        throw new Error('Access denied: You do not have administrator permissions.');
      }

      setSession({ user: data.user, access: data.access, refresh: data.refresh });
      setSuccessMessage(`Admin authorized: Welcome, ${data.user.username}!`);
      navigateTo('/admin/exams');
      setAdminTab('exams');
      setShowAddStudentModal(false);
      setViewingStudent(null);
      setEditingStudentId(null);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const openForgotModalWithEmail = (initialEmail = '') => {
    setShowForgotModal(true);
    setForgotStep(1);
    setForgotEmail(initialEmail);
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setShowForgotNewPassword(false);
    setForgotMessage('');
    setForgotError('');
    setOtpResendCountdown(0);
  };

  // Step 1: Request 6-digit OTP sent to registered email
  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setForgotLoading(true);
    setForgotMessage('');
    setForgotError('');

    if (!forgotEmail.trim()) {
      setForgotError('Please enter your registered email address.');
      setForgotLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/forgot-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          action: 'send_otp',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || 'Failed to send OTP.');
      }

      setForgotStep(2);
      setForgotMessage(data.message || 'A 6-digit verification OTP has been sent to your email.');
      setOtpResendCountdown(60);
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 2: Verify OTP and Reset Password
  const handleVerifyOtpAndResetPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMessage('');
    setForgotError('');

    const cleanOtp = forgotOtp.replace(/\D/g, '').trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setForgotError('Please enter the 6-digit OTP received on your email.');
      setForgotLoading(false);
      return;
    }

    if (!forgotNewPassword) {
      setForgotError('Please enter a new password.');
      setForgotLoading(false);
      return;
    }

    if (forgotNewPassword.length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      setForgotLoading(false);
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError('New passwords do not match. Please verify.');
      setForgotLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/forgot-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: cleanOtp,
          new_password: forgotNewPassword.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || 'Failed to reset password.');
      }

      setForgotStep(3);
      setForgotMessage(data.message || 'Password has been reset successfully! You can now log in.');

      // Automatically sync student login form
      setStudentForm((prev) => ({
        ...prev,
        email: forgotEmail.trim(),
        password: forgotNewPassword.trim(),
      }));

      // Synchronize Admin student view if an admin is logged in
      if (session?.access && session?.user?.role === 'ADMIN') {
        fetchAdminStudents();
      }
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogout = () => {
    const isCurrentlyAdmin = window.location.pathname.startsWith('/admin');
    try {
      localStorage.removeItem('smartexam_auth_session');
      sessionStorage.clear();
    } catch (e) {
      console.warn('Storage clear error:', e);
    }
    setSession(null);
    setStudentData(null);
    setAdminData(null);
    setStudentForm({ email: '', password: '' });
    setAdminForm({ username: '', password: '' });
    setErrorMessage('');
    setSuccessMessage('');

    // Clean page refresh / reload to completely reset all memory and DOM input states
    if (isCurrentlyAdmin) {
      if (window.location.pathname === '/admin') {
        window.location.reload();
      } else {
        window.location.href = '/admin';
      }
    } else {
      if (window.location.pathname === '/') {
        window.location.reload();
      } else {
        window.location.href = '/';
      }
    }
  };

  // Handle Token Expiration cleanly
  const handleTokenExpired = () => {
    try {
      localStorage.removeItem('smartexam_auth_session');
      sessionStorage.clear();
    } catch (e) {
      console.warn('Storage clear error:', e);
    }
    setSession(null);
    setStudentData(null);
    setAdminData(null);
    setStudentForm({ email: '', password: '' });
    setAdminForm({ username: '', password: '' });
    setErrorMessage('Your login session has expired. Please log in again.');
    if (window.location.pathname.startsWith('/admin')) {
      navigateTo('/admin');
    } else {
      navigateTo('/');
    }
  };

  // Authenticated fetch wrapper with automatic token refresh and 401 handling
  const authFetch = async (url, options = {}) => {
    let currentAccess = session?.access;
    if (!currentAccess) {
      handleTokenExpired();
      throw new Error('Please log in to continue.');
    }

    const headers = {
      ...(options.headers || {}),
      Authorization: `Bearer ${currentAccess}`,
    };

    let res = await fetch(url, { ...options, headers });

    // If 401 Unauthorized (token expired or invalid), attempt to refresh token
    if (res.status === 401) {
      if (session?.refresh) {
        try {
          const refreshRes = await fetch(`${API_BASE}/token/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: session.refresh }),
          });

          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            const newAccess = refreshData.access;
            const updatedSession = { ...session, access: newAccess };
            setSession(updatedSession);
            localStorage.setItem('smartexam_auth_session', JSON.stringify(updatedSession));

            // Retry original request with newly refreshed token
            const retryHeaders = {
              ...(options.headers || {}),
              Authorization: `Bearer ${newAccess}`,
            };
            res = await fetch(url, { ...options, headers: retryHeaders });
          } else {
            handleTokenExpired();
            throw new Error('Your session has expired. Please log in again.');
          }
        } catch (err) {
          handleTokenExpired();
          throw new Error('Your session has expired. Please log in again.');
        }
      } else {
        handleTokenExpired();
        throw new Error('Your session has expired. Please log in again.');
      }
    }

    return res;
  };

  // Validate existing session token on mount
  useEffect(() => {
    if (!session?.access) return;
    authFetch(`${API_BASE}/me/`)
      .then((res) => {
        if (!res.ok) {
          handleTokenExpired();
        }
      })
      .catch(() => {
        handleTokenExpired();
      });
  }, []);

  // Fetch Student Dashboard data
  const fetchStudentDashboard = async () => {
    if (!session?.access) return;
    setIsRefreshingStudent(true);
    try {
      const res = await authFetch(`${API_BASE}/student/dashboard/`);
      if (res.ok) {
        const data = await res.json();
        setStudentData(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setIsRefreshingStudent(false), 350);
    }
  };

  // Format remaining seconds as HH:MM:SS or MM:SS
  const formatExamTimer = (totalSecs) => {
    const secs = Math.max(0, Math.floor(totalSecs || 0));
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  const formatExamTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [hh, mm] = String(timeStr).split(':');
    const hNum = parseInt(hh, 10);
    if (Number.isNaN(hNum)) return timeStr;
    const ampm = hNum >= 12 ? 'PM' : 'AM';
    const h12 = hNum % 12 || 12;
    return `${h12}:${(mm || '00').slice(0, 2)} ${ampm}`;
  };

  const formatExamSchedule = (exam) => {
    if (!exam?.exam_date && !exam?.start_time && !exam?.end_time) return '';
    const parts = [];
    if (exam.exam_date) {
      const d = new Date(`${exam.exam_date}T00:00:00`);
      parts.push(
        Number.isNaN(d.getTime())
          ? exam.exam_date
          : d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })
      );
    }
    if (exam.start_time && exam.end_time) {
      parts.push(`${formatExamTime12h(exam.start_time)} – ${formatExamTime12h(exam.end_time)}`);
    } else if (exam.start_time) {
      parts.push(`From ${formatExamTime12h(exam.start_time)}`);
    } else if (exam.end_time) {
      parts.push(`Until ${formatExamTime12h(exam.end_time)}`);
    }
    return parts.join(' • ');
  };

  const handleOpenExamInstructions = async (exam) => {
    if (!session?.access || examStartLoadingId) return;
    setExamRunnerError('');
    setExamStartLoadingId(exam.id);
    try {
      const res = await authFetch(`${API_BASE}/student/exams/${exam.id}/start/`);
      const data = await res.json();
      if (!res.ok) {
        if (data?.already_attempted && data?.result) {
          setExamSubmittedResult({
            result: data.result,
            negative_marking: exam.negative_marking,
            negative_marks_per_wrong: exam.negative_marks_per_wrong,
            alreadyAttemptedLock: true,
          });
          setActiveExamPaper(exam);
          setStudentExamPhase('result');
          fetchStudentDashboard();
          return;
        }
        setExamRunnerError(data?.detail || 'Unable to start this examination.');
        return;
      }
      setActiveExamPaper(data);
      setInstructionsAgreed(false);
      setExamAnswers({});
      examAnswersRef.current = {};
      setMarkedForReview({});
      setCurrentQuestionIdx(0);
      setExamSubmittedResult(null);
      setShowRetestInput(false);
      setRetestReasonText('');
      setRetestFeedbackMsg('');
      setStudentExamPhase('instructions');
    } catch (err) {
      setExamRunnerError(err.message || 'Network error while loading exam.');
    } finally {
      setExamStartLoadingId(null);
    }
  };

  const handleBeginLiveExam = () => {
    if (!activeExamPaper || !instructionsAgreed) return;
    const rawDurationSecs = Math.max(1, Number(activeExamPaper.duration_minutes || 60) * 60);
    const secs = activeExamPaper.effective_duration_seconds
      ? Math.max(1, Math.min(rawDurationSecs, Number(activeExamPaper.effective_duration_seconds)))
      : rawDurationSecs;
    examEndTimestampRef.current = Date.now() + secs * 1000;
    setExamRemainingSeconds(secs);
    setShowSubmitConfirmModal(false);
    isSubmittingExamRef.current = false;
    setIsSubmittingExam(false);
    examStartedAtRef.current = Date.now();
    setCurrentQuestionIdx(0);
    setStudentExamPhase('running');
    try {
      if (document.documentElement?.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Fullscreen optional if blocked by browser
    }
  };

  const submitStudentExam = async (reason = 'MANUAL') => {
    if (!activeExamPaper || isSubmittingExamRef.current || !session?.access) return;
    isSubmittingExamRef.current = true;
    setShowSubmitConfirmModal(false);
    setIsSubmittingExam(true);

    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit error
    }

    try {
      const res = await authFetch(`${API_BASE}/student/exams/${activeExamPaper.id}/submit/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: examAnswersRef.current,
          submission_reason: reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.already_attempted && data?.result) {
          setExamSubmittedResult({
            result: data.result,
            negative_marking: activeExamPaper.negative_marking,
            negative_marks_per_wrong: activeExamPaper.negative_marks_per_wrong,
          });
          setStudentExamPhase('result');
          fetchStudentDashboard();
          return;
        }
        throw new Error(data?.detail || 'Failed to submit examination.');
      }

      setExamSubmittedResult(data);
      setShowRetestInput(false);
      setRetestReasonText('');
      setRetestFeedbackMsg('');
      setStudentExamPhase('result');
      fetchStudentDashboard();
    } catch (err) {
      setExamRunnerError(err.message || 'Failed to submit examination.');
      isSubmittingExamRef.current = false;
    } finally {
      setIsSubmittingExam(false);
    }
  };

  const handleStudentRequestRetest = async (examId, customReason = '') => {
    if (!session?.access || !examId || isRequestingRetest) return;
    setIsRequestingRetest(true);
    setRetestFeedbackMsg('');
    try {
      const res = await authFetch(`${API_BASE}/student/exams/${examId}/request-retest/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: (customReason || retestReasonText || 'Submitted accidentally / requested re-test').trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || 'Failed to send re-test request.');
      }
      setExamSubmittedResult((prev) =>
        prev ? { ...prev, result: data.result } : prev
      );
      setRetestFeedbackMsg(data.message || 'Re-test request sent to Administrator.');
      setShowRetestInput(false);
      setRetestReasonText('');
      fetchStudentDashboard();
    } catch (err) {
      setRetestFeedbackMsg(err.message || 'Could not send re-test request.');
    } finally {
      setIsRequestingRetest(false);
    }
  };

  const setStudentExamAnswer = (questionId, value) => {
    setExamAnswers((prev) => {
      const next = { ...prev, [questionId]: value };
      examAnswersRef.current = next;
      return next;
    });
  };

  // Live exam countdown timer (wall-clock accurate) -> auto-submits when 0
  useEffect(() => {
    if (studentExamPhase !== 'running') return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((examEndTimestampRef.current - Date.now()) / 1000));
      setExamRemainingSeconds(remaining);
      if (remaining <= 0 && !isSubmittingExamRef.current) {
        clearInterval(interval);
        submitStudentExam('TIME_UP');
      }
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [studentExamPhase, activeExamPaper?.id]);

  // Strict Window / Tab Switch detection -> auto-submits immediately
  useEffect(() => {
    if (studentExamPhase !== 'running') return;
    if (activeExamPaper?.auto_submit_on_tab_switch === false) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmittingExamRef.current) {
        submitStudentExam('WINDOW_SWITCH');
      }
    };

    const handleWindowBlur = () => {
      if (Date.now() - examStartedAtRef.current < 1500) return;
      if (!isSubmittingExamRef.current) {
        submitStudentExam('WINDOW_SWITCH');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [studentExamPhase, activeExamPaper?.id, activeExamPaper?.auto_submit_on_tab_switch]);

  // Fetch Admin Dashboard data
  const fetchAdminDashboard = async () => {
    if (!session?.access) return;
    try {
      const res = await authFetch(`${API_BASE}/admin/dashboard/`);
      if (res.ok) {
        const data = await res.json();
        setAdminData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminStudents = async (showFeedback = false) => {
    if (!session?.access) return;
    setIsRefreshingStudents(true);
    try {
      const res = await authFetch(`${API_BASE}/admin/students/`);
      if (res.ok) {
        const data = await res.json();
        setAdminStudents(data);
        if (showFeedback) {
          setStudentManagementMsg({
            type: 'success',
            text: `Data refreshed successfully! Loaded ${data.length} student${data.length === 1 ? '' : 's'}.`,
          });
          setTimeout(() => {
            setStudentManagementMsg({ type: '', text: '' });
          }, 3000);
        }
      }
      fetchAdminDashboard();
    } catch (e) {
      console.error(e);
      if (showFeedback) {
        setStudentManagementMsg({ type: 'error', text: 'Failed to refresh student data.' });
      }
    } finally {
      setTimeout(() => {
        setIsRefreshingStudents(false);
      }, 500);
    }
  };

  const fetchSingleStudent = async (studentId) => {
    if (!session?.access || !studentId) return;
    try {
      const res = await authFetch(`${API_BASE}/admin/students/${studentId}/`);
      if (res.ok) {
        const data = await res.json();
        setViewingStudent(data);
        setAdminStudents((prev) =>
          prev.map((s) => (s.id === data.id ? { ...s, ...data } : s))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminExams = async (isManual = false) => {
    if (!session?.access) return;
    if (isManual) setIsRefreshingExams(true);
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/`);
      if (res.ok) {
        const data = await res.json();
        setAdminExams(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (isManual) setIsRefreshingExams(false);
    }
  };

  const getQuestionsTotalMarks = (questionsList = newExamForm.questions) => {
    return (questionsList || []).reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  };

  const resetExamForm = () => {
    setEditingExamId(null);
    setCreateExamStep(1);
    setExamStudentSearch('');
    setDefaultQuestionMarks(2);
    setNewExamForm({
      title: '',
      exam_type: 'Main Exam',
      subject: '',
      author_name: getDefaultAuthorName(),
      description: '',
      instructions: DEFAULT_EXAM_INSTRUCTIONS,
      target_years: ['All Years'],
      selection_mode: 'BY_YEAR',
      eligible_student_ids: [],
      excluded_student_ids: [],
      questions: [createBlankQuestion(2)],
      duration_minutes: 60,
      exam_date: '',
      start_time: '',
      end_time: '',
      total_marks: 100,
      passing_marks: 40,
      negative_marking: false,
      negative_marks_per_wrong: 0.25,
      auto_submit_on_tab_switch: true,
      allow_reattempt: false,
      is_active: true,
    });
  };

  const openCreateExamPage = () => {
    resetExamForm();
    setExamFormMsg({ type: '', text: '' });
    navigateTo('/admin/create-exam');
    setAdminTab('create_exam');
    setViewingStudent(null);
    setShowAddStudentModal(false);
    setEditingStudentId(null);
  };

  const openEditExamPage = (exam) => {
    setEditingExamId(exam.id);
    setCreateExamStep(1);
    setExamStudentSearch('');
    setExamFormMsg({ type: '', text: '' });

    let parsedYears = Array.isArray(exam.target_years) && exam.target_years.length > 0
      ? exam.target_years
      : [];
    if (parsedYears.length === 0) {
      const rawYear = (exam.target_year || '').trim();
      if (!rawYear || rawYear.toLowerCase().includes('all')) {
        parsedYears = ['All Years'];
      } else {
        parsedYears = TARGET_YEAR_CHOICES.filter((y) =>
          rawYear.toLowerCase().includes(y.split(' ')[0].toLowerCase())
        );
        if (parsedYears.length === 0) parsedYears = ['All Years'];
      }
    }

    const mappedQuestions = Array.isArray(exam.questions) && exam.questions.length > 0
      ? exam.questions.map((q, idx) => ({
          tempId: `${q.id || idx}_${Date.now()}`,
          question_type: q.question_type || 'MCQ',
          question_text: q.question_text || '',
          options: Array.isArray(q.options) && q.options.length > 0 ? q.options : ['', '', '', ''],
          correct_answer: q.correct_answer ?? '0',
          marks: Number(q.marks) || 1,
        }))
      : [createBlankQuestion(2)];

    setNewExamForm({
      title: exam.title || '',
      exam_type: exam.exam_type || 'Main Exam',
      subject: exam.subject || '',
      author_name: exam.author_name || exam.created_by_name || getDefaultAuthorName(),
      description: exam.description || '',
      instructions: exam.instructions || DEFAULT_EXAM_INSTRUCTIONS,
      target_years: parsedYears,
      selection_mode: exam.selection_mode || 'BY_YEAR',
      eligible_student_ids: Array.isArray(exam.eligible_student_ids) ? exam.eligible_student_ids : [],
      excluded_student_ids: Array.isArray(exam.excluded_student_ids) ? exam.excluded_student_ids : [],
      questions: mappedQuestions,
      duration_minutes: exam.duration_minutes ?? 60,
      exam_date: exam.exam_date || '',
      start_time: exam.start_time ? String(exam.start_time).slice(0, 5) : '',
      end_time: exam.end_time ? String(exam.end_time).slice(0, 5) : '',
      total_marks: exam.total_marks ?? 100,
      passing_marks: exam.passing_marks ?? 40,
      negative_marking: Boolean(exam.negative_marking),
      negative_marks_per_wrong: exam.negative_marks_per_wrong ?? 0.25,
      auto_submit_on_tab_switch: exam.auto_submit_on_tab_switch !== false,
      allow_reattempt: Boolean(exam.allow_reattempt),
      is_active: exam.is_active !== false,
    });
    navigateTo('/admin/create-exam');
    setAdminTab('create_exam');
    setViewingStudent(null);
    setShowAddStudentModal(false);
    setEditingStudentId(null);
  };

  // Question Builder Helpers
  const addQuestion = () => {
    setNewExamForm((prev) => ({
      ...prev,
      questions: [...prev.questions, createBlankQuestion(defaultQuestionMarks)],
    }));
  };

  const duplicateQuestion = (index) => {
    setNewExamForm((prev) => {
      const target = prev.questions[index];
      const copy = {
        ...target,
        tempId: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        options: [...(target.options || [])],
      };
      const next = [...prev.questions];
      next.splice(index + 1, 0, copy);
      return { ...prev, questions: next };
    });
  };

  const removeQuestion = (index) => {
    setNewExamForm((prev) => {
      if (prev.questions.length <= 1) return prev;
      return {
        ...prev,
        questions: prev.questions.filter((_, i) => i !== index),
      };
    });
  };

  const moveQuestion = (index, direction) => {
    setNewExamForm((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.questions.length) return prev;
      const next = [...prev.questions];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, questions: next };
    });
  };

  const updateQuestionField = (index, field, value) => {
    setNewExamForm((prev) => {
      const next = [...prev.questions];
      const current = { ...next[index], [field]: value };
      if (field === 'question_type') {
        if (value === 'TRUE_FALSE') {
          current.options = ['True', 'False'];
          current.correct_answer = 'True';
        } else if (value === 'MCQ') {
          current.options = current.options && current.options.length >= 2 && !(current.options.length === 2 && current.options[0] === 'True' && current.options[1] === 'False')
            ? current.options
            : ['', '', '', ''];
          current.correct_answer = '0';
        } else {
          current.options = [];
          current.correct_answer = '';
        }
      }
      next[index] = current;
      return { ...prev, questions: next };
    });
  };

  const updateQuestionOption = (qIndex, optIndex, value) => {
    setNewExamForm((prev) => {
      const next = [...prev.questions];
      const opts = [...(next[qIndex].options || [])];
      opts[optIndex] = value;
      next[qIndex] = { ...next[qIndex], options: opts };
      return { ...prev, questions: next };
    });
  };

  const addQuestionOption = (qIndex) => {
    setNewExamForm((prev) => {
      const next = [...prev.questions];
      const opts = [...(next[qIndex].options || [])];
      if (opts.length >= 6) return prev;
      opts.push('');
      next[qIndex] = { ...next[qIndex], options: opts };
      return { ...prev, questions: next };
    });
  };

  const removeQuestionOption = (qIndex, optIndex) => {
    setNewExamForm((prev) => {
      const next = [...prev.questions];
      const opts = [...(next[qIndex].options || [])];
      if (opts.length <= 2) return prev;
      opts.splice(optIndex, 1);
      let corr = parseInt(next[qIndex].correct_answer, 10);
      if (Number.isNaN(corr) || corr === optIndex || corr >= opts.length) {
        corr = 0;
      } else if (corr > optIndex) {
        corr -= 1;
      }
      next[qIndex] = { ...next[qIndex], options: opts, correct_answer: String(corr) };
      return { ...prev, questions: next };
    });
  };

  const applyDefaultMarksToAll = () => {
    const val = Math.max(1, Number(defaultQuestionMarks) || 1);
    setNewExamForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => ({ ...q, marks: val })),
    }));
  };

  const toggleTargetYear = (yearLabel) => {
    setNewExamForm((prev) => {
      const current = prev.target_years || [];
      if (yearLabel === 'All Years') {
        return { ...prev, target_years: ['All Years'] };
      }
      let next = current.filter((y) => y !== 'All Years');
      if (next.includes(yearLabel)) {
        next = next.filter((y) => y !== yearLabel);
      } else {
        next = [...next, yearLabel];
      }
      if (next.length === 0 || next.length === TARGET_YEAR_CHOICES.length) {
        next = ['All Years'];
      }
      return { ...prev, target_years: next };
    });
  };

  const toggleStudentExamExclusion = (studentId) => {
    setNewExamForm((prev) => {
      const excluded = prev.excluded_student_ids || [];
      const exists = excluded.includes(studentId);
      return {
        ...prev,
        excluded_student_ids: exists
          ? excluded.filter((id) => id !== studentId)
          : [...excluded, studentId],
      };
    });
  };

  const toggleSpecificStudentEligibility = (studentId) => {
    setNewExamForm((prev) => {
      const eligible = prev.eligible_student_ids || [];
      const exists = eligible.includes(studentId);
      return {
        ...prev,
        eligible_student_ids: exists
          ? eligible.filter((id) => id !== studentId)
          : [...eligible, studentId],
      };
    });
  };

  const getTargetedStudentsList = (years = newExamForm.target_years) => {
    if (newExamForm.selection_mode === 'SPECIFIC_STUDENTS') {
      if (specificModeYearFilter === 'ALL') return adminStudents;
      return adminStudents.filter((std) =>
        (std.year_semester || '').toLowerCase().includes(specificModeYearFilter.toLowerCase())
      );
    }
    const activeYears = years && years.length > 0 ? years : ['All Years'];
    if (activeYears.includes('All Years')) {
      return adminStudents;
    }
    return adminStudents.filter((std) => {
      const stdYear = (std.year_semester || '').toLowerCase();
      return activeYears.some((y) => stdYear.includes(y.toLowerCase()));
    });
  };

  const handleNextExamStep = () => {
    setExamFormMsg({ type: '', text: '' });
    if (createExamStep === 1) {
      if (!newExamForm.title.trim()) {
        setExamFormMsg({ type: 'error', text: 'Please enter the Exam Title.' });
        return;
      }
      if (!newExamForm.subject.trim()) {
        setExamFormMsg({ type: 'error', text: 'Please enter the Subject Name (e.g. Math).' });
        return;
      }
      if (!newExamForm.author_name.trim()) {
        setExamFormMsg({ type: 'error', text: 'Please enter Teacher / Created By name.' });
        return;
      }
      if ((Number(newExamForm.duration_minutes) || 0) <= 0) {
        setExamFormMsg({ type: 'error', text: 'Duration must be greater than 0 minutes.' });
        return;
      }
      if (newExamForm.start_time && newExamForm.end_time && newExamForm.end_time <= newExamForm.start_time) {
        setExamFormMsg({ type: 'error', text: 'End time must be later than Start time.' });
        return;
      }
      setCreateExamStep(2);
      return;
    }

    if (createExamStep === 2) {
      setCreateExamStep(3);
      return;
    }

    if (createExamStep === 3) {
      const questions = newExamForm.questions || [];
      if (questions.length === 0) {
        setExamFormMsg({ type: 'error', text: 'Please add at least 1 question before proceeding.' });
        return;
      }
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.question_text || !q.question_text.trim()) {
          setExamFormMsg({ type: 'error', text: `Question ${i + 1}: Please enter the question text.` });
          return;
        }
        if ((Number(q.marks) || 0) <= 0) {
          setExamFormMsg({ type: 'error', text: `Question ${i + 1}: Marks must be at least 1.` });
          return;
        }
        if (q.question_type === 'MCQ') {
          const filledOpts = (q.options || []).filter((opt) => opt && opt.trim());
          if (filledOpts.length < 2) {
            setExamFormMsg({ type: 'error', text: `Question ${i + 1}: Please fill at least 2 answer options.` });
            return;
          }
          const corrIdx = parseInt(q.correct_answer, 10);
          if (Number.isNaN(corrIdx) || !q.options?.[corrIdx]?.trim()) {
            setExamFormMsg({ type: 'error', text: `Question ${i + 1}: Please select a valid correct option.` });
            return;
          }
        }
      }

      const calculatedMarks = getQuestionsTotalMarks(questions);
      setNewExamForm((prev) => {
        const syncedTotal = calculatedMarks > 0 ? calculatedMarks : prev.total_marks;
        const safePassing = prev.passing_marks > syncedTotal ? Math.max(1, Math.round(syncedTotal * 0.4)) : prev.passing_marks;
        return {
          ...prev,
          total_marks: syncedTotal,
          passing_marks: safePassing,
        };
      });
      setCreateExamStep(4);
    }
  };

  // Admin Create or Update Exam
  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!session?.access) return;

    if (createExamStep < 4) {
      handleNextExamStep();
      return;
    }

    if ((Number(newExamForm.total_marks) || 0) <= 0) {
      setExamFormMsg({ type: 'error', text: 'Total marks must be greater than 0.' });
      return;
    }
    if ((Number(newExamForm.passing_marks) || 0) > (Number(newExamForm.total_marks) || 0)) {
      setExamFormMsg({ type: 'error', text: 'Passing marks cannot be greater than total marks.' });
      return;
    }
    if (newExamForm.selection_mode === 'SPECIFIC_STUDENTS' && (newExamForm.eligible_student_ids || []).length === 0) {
      setExamFormMsg({ type: 'error', text: 'Please select at least 1 student in Specific Student(s) mode.' });
      return;
    }

    setIsCreatingExam(true);
    setExamFormMsg({ type: '', text: '' });

    const yearsList = newExamForm.target_years && newExamForm.target_years.length > 0
      ? newExamForm.target_years
      : ['All Years'];

    const formattedQuestions = (newExamForm.questions || [])
      .filter((q) => q.question_text && q.question_text.trim())
      .map((q, idx) => ({
        order: idx + 1,
        question_type: q.question_type || 'MCQ',
        question_text: q.question_text.trim(),
        options: q.question_type === 'MCQ'
          ? (q.options || []).map((o) => o.trim()).filter(Boolean)
          : q.question_type === 'TRUE_FALSE'
          ? ['True', 'False']
          : [],
        correct_answer: String(q.correct_answer ?? ''),
        marks: Math.max(1, Number(q.marks) || 1),
      }));

    const payload = {
      title: newExamForm.title.trim(),
      exam_type: (newExamForm.exam_type || 'Main Exam').trim(),
      subject: newExamForm.subject.trim(),
      author_name: (newExamForm.author_name || '').trim() || getDefaultAuthorName(),
      description: (newExamForm.description || '').trim(),
      instructions: (newExamForm.instructions || '').trim(),
      target_course: '',
      target_branch: '',
      target_years: yearsList,
      target_year: newExamForm.selection_mode === 'SPECIFIC_STUDENTS'
        ? `${(newExamForm.eligible_student_ids || []).length} Student(s)`
        : (yearsList.includes('All Years') ? 'All Years' : yearsList.join(', ')),
      selection_mode: newExamForm.selection_mode || 'BY_YEAR',
      eligible_student_ids: newExamForm.selection_mode === 'SPECIFIC_STUDENTS' ? (newExamForm.eligible_student_ids || []) : [],
      excluded_student_ids: newExamForm.selection_mode === 'BY_YEAR' ? (newExamForm.excluded_student_ids || []) : [],
      questions: formattedQuestions,
      duration_minutes: Number(newExamForm.duration_minutes) || 60,
      exam_date: newExamForm.exam_date || null,
      start_time: newExamForm.start_time || null,
      end_time: newExamForm.end_time || null,
      total_marks: Number(newExamForm.total_marks) || 100,
      passing_marks: Number(newExamForm.passing_marks) || 0,
      negative_marking: Boolean(newExamForm.negative_marking),
      negative_marks_per_wrong: newExamForm.negative_marking ? (Number(newExamForm.negative_marks_per_wrong) || 0) : 0,
      auto_submit_on_tab_switch: newExamForm.auto_submit_on_tab_switch !== false,
      allow_reattempt: Boolean(newExamForm.allow_reattempt),
      is_active: newExamForm.is_active !== false,
    };

    try {
      const endpoint = editingExamId
        ? `${API_BASE}/admin/exams/${editingExamId}/`
        : `${API_BASE}/admin/exams/`;
      const method = editingExamId ? 'PATCH' : 'POST';

      const res = await authFetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const errMsg = data?.detail || (typeof data === 'object' ? Object.values(data).flat().join(' ') : '') || 'Failed to save examination.';
        throw new Error(errMsg);
      }

      setExamFormMsg({
        type: 'success',
        text: editingExamId
          ? `Exam "${data.title}" updated successfully!`
          : `Exam "${data.title}" published with ${formattedQuestions.length} question(s)!`,
      });
      resetExamForm();
      navigateTo('/admin/exams');
      setAdminTab('exams');
      fetchAdminExams();
      fetchAdminDashboard();
    } catch (err) {
      setExamFormMsg({ type: 'error', text: err.message });
    } finally {
      setIsCreatingExam(false);
    }
  };

  // Toggle Exam Active / Inactive
  const handleToggleExamStatus = async (exam) => {
    if (!session?.access || togglingExamId) return;
    setTogglingExamId(exam.id);
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/${exam.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: exam.is_active === false }),
      });
      if (res.ok) {
        const updated = await res.json();
        setAdminExams((prev) => prev.map((ex) => (ex.id === updated.id ? updated : ex)));
        setExamFormMsg({
          type: 'success',
          text: `"${updated.title}" is now ${updated.is_active ? 'Active' : 'Inactive'}.`,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTogglingExamId(null);
    }
  };

  // Delete Exam
  const handleDeleteExam = async (examId) => {
    if (!session?.access || !examId) return;
    setIsDeletingExam(true);
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/${examId}/`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete examination.');
      }
      setAdminExams((prev) => prev.filter((ex) => ex.id !== examId));
      setExamFormMsg({ type: 'success', text: 'Examination removed successfully.' });
      setExamToDelete(null);
      fetchAdminDashboard();
    } catch (err) {
      setExamFormMsg({ type: 'error', text: err.message });
    } finally {
      setIsDeletingExam(false);
    }
  };

  // Fetch Exam Results, Ranked Leaderboard, Not-Attempted Students & Re-Test Requests
  const fetchExamResultsDetails = async (examId) => {
    if (!session?.access || !examId) return;
    setLoadingExamResults(true);
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/${examId}/results/`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || 'Failed to load exam results.');
      }
      setExamResultsData(data);
      setViewingExamResults(data.exam);
    } catch (err) {
      setExamResultsMsg({ type: 'error', text: err.message });
    } finally {
      setLoadingExamResults(false);
    }
  };

  const openExamResultsPage = (exam) => {
    setViewingExamResults(exam);
    setExamResultsData(null);
    setExamResultsSubTab('leaderboard');
    setExamResultsSearch('');
    setExamResultsMsg({ type: '', text: '' });
    navigateTo(`/admin/exams/${exam.id}/results`);
    setAdminTab('exams');
    fetchExamResultsDetails(exam.id);
  };

  const handleResetStudentAttempt = async (examId, studentId) => {
    if (!session?.access || resettingStudentId) return;
    setResettingStudentId(studentId);
    setExamResultsMsg({ type: '', text: '' });
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/${examId}/reset-student/${studentId}/`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || 'Failed to grant re-test.');
      }
      setExamResultsMsg({ type: 'success', text: data.message });
      fetchExamResultsDetails(examId);
      fetchAdminExams();
    } catch (err) {
      setExamResultsMsg({ type: 'error', text: err.message });
    } finally {
      setResettingStudentId(null);
    }
  };

  const handleRemoveStudentFromExam = async (examId, studentId) => {
    if (!session?.access || resettingStudentId) return;
    setResettingStudentId(studentId);
    setExamResultsMsg({ type: '', text: '' });
    try {
      const res = await authFetch(`${API_BASE}/admin/exams/${examId}/remove-student/${studentId}/`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || 'Failed to remove student from exam.');
      }
      setExamResultsMsg({ type: 'success', text: data.message });
      fetchExamResultsDetails(examId);
      fetchAdminExams();
    } catch (err) {
      setExamResultsMsg({ type: 'error', text: err.message });
    } finally {
      setResettingStudentId(null);
    }
  };

  // Admin Add / Edit Student Profile Handler
  const handleAddOrUpdateStudent = async (e) => {
    e.preventDefault();
    if (!session?.access) return;
    setIsAddingStudent(true);
    setStudentManagementMsg({ type: '', text: '' });

    try {
      const studentName = (newStudentForm.first_name || '').trim();
      const nameParts = studentName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : (newStudentForm.last_name || '');

      if (editingStudentId) {
        // Edit existing student via PATCH
        const updatePayload = {
          email: newStudentForm.email.trim(),
          first_name: firstName,
          last_name: lastName,
          phone_number: newStudentForm.phone_number.trim(),
          enrollment_no: newStudentForm.enrollment_no.trim(),
          year_semester: newStudentForm.year_semester || '1st Year',
          photo: newStudentForm.photo || '',
        };
        if (newStudentForm.password.trim()) {
          updatePayload.password = newStudentForm.password.trim();
        }

        const res = await authFetch(`${API_BASE}/admin/students/${editingStudentId}/`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatePayload),
        });

        const data = await res.json();
        if (!res.ok) {
          let msg = data.detail;
          if (!msg && typeof data === 'object') {
            const firstKey = Object.keys(data)[0];
            if (firstKey) {
              msg = Array.isArray(data[firstKey]) ? `${firstKey}: ${data[firstKey][0]}` : String(data[firstKey]);
            }
          }
          throw new Error(msg || 'Failed to update student profile.');
        }

        setStudentManagementMsg({
          type: 'success',
          text: `Student profile "${studentName || data.student?.username}" successfully updated!`,
        });
        if (data.student && viewingStudent && viewingStudent.id === editingStudentId) {
          setViewingStudent(data.student);
        }
      } else {
        // Create new student via POST
        const studentPayload = {
          email: newStudentForm.email.trim(),
          first_name: firstName,
          last_name: lastName,
          phone_number: newStudentForm.phone_number.trim(),
          enrollment_no: newStudentForm.enrollment_no.trim(),
          year_semester: newStudentForm.year_semester || '1st Year',
          photo: newStudentForm.photo || '',
          password: newStudentForm.password.trim(),
          username:
            (newStudentForm.enrollment_no ? newStudentForm.enrollment_no.trim().toLowerCase().replace(/[^a-zA-Z0-9_]/g, '_') : '') ||
            (newStudentForm.email ? newStudentForm.email.trim().split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_') : '') ||
            'student',
        };

        const res = await authFetch(`${API_BASE}/admin/students/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(studentPayload),
        });

        const data = await res.json();
        if (!res.ok) {
          let msg = data.detail;
          if (!msg && typeof data === 'object') {
            const firstKey = Object.keys(data)[0];
            if (firstKey) {
              msg = Array.isArray(data[firstKey]) ? `${firstKey}: ${data[firstKey][0]}` : String(data[firstKey]);
            }
          }
          throw new Error(msg || 'Failed to create student account.');
        }

        setStudentManagementMsg({
          type: 'success',
          text: `Student "${studentName || studentPayload.username}" successfully registered!`,
        });
      }

      navigateTo('/admin/students');
      setAdminTab('students');
      setShowAddStudentModal(false);
      setEditingStudentId(null);
      setShowNewStudentPassword(false);
      setNewStudentForm({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        enrollment_no: '',
        year_semester: '',
        photo: '',
        password: '',
      });
      fetchAdminStudents();
      fetchAdminDashboard();
    } catch (err) {
      setStudentManagementMsg({ type: 'error', text: err.message });
    } finally {
      setIsAddingStudent(false);
    }
  };

  // Admin Delete Student Profile Handler
  const handleDeleteStudent = async (studentId) => {
    if (!session?.access || !studentId) return;
    setIsDeletingStudent(true);
    setStudentManagementMsg({ type: '', text: '' });

    try {
      const res = await authFetch(`${API_BASE}/admin/students/${studentId}/`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to delete student.');
      }

      setStudentManagementMsg({
        type: 'success',
        text: data.message || 'Student profile removed successfully.',
      });
      setStudentToDelete(null);
      setViewingStudent(null);
      fetchAdminStudents();
      fetchAdminDashboard();
    } catch (err) {
      setStudentManagementMsg({ type: 'error', text: err.message });
    } finally {
      setIsDeletingStudent(false);
    }
  };

  // Admin Toggle Student Active / Deactivated Status
  const handleToggleStudentStatus = async (student) => {
    if (!session?.access || !student?.id) return;
    const newStatus = student.is_active === false ? true : false;
    setIsTogglingStatus(true);
    setStudentManagementMsg({ type: '', text: '' });

    try {
      const res = await authFetch(`${API_BASE}/admin/students/${student.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to update student account status.');
      }

      const updatedStudent = data.student ? { ...data.student, is_active: newStatus } : { ...student, is_active: newStatus };
      if (viewingStudent && viewingStudent.id === student.id) {
        setViewingStudent(updatedStudent);
      }
      setAdminStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, is_active: newStatus } : s))
      );
      setStudentManagementMsg({
        type: 'success',
        text: `Student "${student.first_name || student.username}" has been ${newStatus ? 'activated' : 'deactivated'} successfully!`,
      });
      setTimeout(() => {
        setStudentManagementMsg({ type: '', text: '' });
      }, 4000);
    } catch (err) {
      setStudentManagementMsg({ type: 'error', text: err.message });
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const fillAdminDemo = () => {
    setAdminForm({
      username: 'admin',
      password: 'AdminPassword@123',
    });
    setErrorMessage('');
  };

  return (
    <div className={`smartexam-app-root ${!session ? 'auth-mode-active' : 'dashboard-mode-active'} ${isAdminRoute ? 'portal-admin-view' : 'portal-student-view'}`}>
      {/* Dynamic Background Elements */}
      <div className={`ambient-glow ${isAdminRoute ? 'glow-purple' : 'glow-cyan'}`} />

      {/* TOP NAVBAR */}
      {session?.user?.role === 'STUDENT' ? (
        <header className="faceprep-student-header">
          <div className="faceprep-header-inner">
            <div className="brand-badge" onClick={() => navigateTo('/')} style={{ cursor: 'pointer' }}>
              <div className="brand-logo-icon">
                <Sparkles size={20} />
              </div>
              <div className="brand-text">
                <span className="brand-title">SmartExam</span>
                <span className="brand-tag">Student Assessment Portal</span>
              </div>
            </div>

            <div className="faceprep-user-box" onClick={() => setShowProfileModal(true)} style={{ cursor: 'pointer' }} title="Click to view profile">
              <div className="faceprep-user-text">
                <span className="faceprep-user-name">{getUserDisplayName()}</span>
                <span className="faceprep-user-batch">
                  {session?.user?.phone_number ? `📞 ${session.user.phone_number}` : 'Main Batch'}
                </span>
              </div>
              <div className="faceprep-user-avatar">
                {session?.user?.photo ? (
                  <img src={session.user.photo} alt={getUserDisplayName()} className="faceprep-avatar-img" />
                ) : (
                  <span>{getUserInitials()}</span>
                )}
              </div>
            </div>
          </div>
        </header>
      ) : (
        <header className="global-navbar">
          <div className="nav-container">
            <div className="brand-badge" onClick={() => navigateTo('/')} style={{ cursor: 'pointer' }}>
              <div className={`brand-logo-icon ${isAdminRoute ? 'logo-admin' : ''}`}>
                <Sparkles size={20} />
              </div>
              <div className="brand-text">
                <span className="brand-title">SmartExam</span>
                <span className="brand-tag">
                  {isAdminRoute ? 'Admin Control Center' : 'Student Assessment Portal'}
                </span>
              </div>
            </div>

            {session ? (
              <div className="user-nav-dropdown-wrapper">
                <button
                  type="button"
                  onClick={() => setShowNavDropdown((prev) => !prev)}
                  className="round-nav-avatar-btn"
                  title={`${getUserDisplayName()} (${session.user.role})`}
                  aria-label="User Profile Menu"
                >
                  {session.user.photo ? (
                    <img
                      src={session.user.photo}
                      alt={getUserDisplayName()}
                      className="round-nav-avatar-img"
                    />
                  ) : (
                    <span className="round-nav-avatar-initials">
                      {getUserInitials()}
                    </span>
                  )}
                </button>

                {showNavDropdown && (
                  <div className="nav-profile-dropdown-card">
                    <div className="dropdown-user-header">
                      <div className="dropdown-avatar-circle">
                        {session.user.photo ? (
                          <img
                            src={session.user.photo}
                            alt={getUserDisplayName()}
                            className="dropdown-avatar-img"
                          />
                        ) : (
                          <span>{getUserInitials()}</span>
                        )}
                      </div>
                      <div className="dropdown-user-info">
                        <h4 className="dropdown-user-name">{getUserDisplayName()}</h4>
                        <span className="dropdown-user-email">{session.user.email}</span>
                        {session.user.phone_number && (
                          <span className="dropdown-user-phone">📞 {session.user.phone_number}</span>
                        )}
                        <span className={`role-badge ${session.user.role === 'ADMIN' ? 'role-admin' : 'role-student'}`}>
                          {session.user.role === 'ADMIN' ? <ShieldCheck size={12} /> : <GraduationCap size={12} />}
                          <span>{session.user.role}</span>
                        </span>
                      </div>
                    </div>

                    <div className="dropdown-divider" />

                    <div className="dropdown-action-list">
                      <button
                        type="button"
                        onClick={() => {
                          setShowNavDropdown(false);
                          setShowProfileModal(true);
                        }}
                        className="dropdown-item-btn"
                      >
                        <UserIcon size={16} />
                        <span>View Profile</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowNavDropdown(false);
                          handleLogout();
                        }}
                        className="dropdown-item-btn dropdown-logout-btn"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="nav-portal-switch">
                {isAdminRoute ? (
                  <div className="portal-badge-single badge-admin">
                    <ShieldCheck size={16} className="text-cyan-accent" />
                    <span>Admin Portal</span>
                  </div>
                ) : (
                  <div className="portal-badge-single">
                    <GraduationCap size={16} className="text-cyan-accent" />
                    <span>Student Portal</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>
      )}

      {/* MAIN VIEWPORT */}
      <main className={`main-content-layout ${!session ? 'auth-main-layout' : 'dashboard-main-layout'}`}>
        {/* ======================================================== */}
        {/* SCENARIO A: ROUTE IS /admin                              */}
        {/* ======================================================== */}
        {isAdminRoute ? (
          session?.user?.role === 'ADMIN' ? (
            /* ADMIN DASHBOARD (When logged in as Admin on /admin) */
            <div className="dashboard-root-view">
              {/* Navigation Tabs (PC/Laptop: visible horizontal tabs) */}
              <div className="dashboard-nav-tabs">
                <button
                  onClick={() => {
                    navigateTo('/admin/students');
                    setAdminTab('students');
                    setViewingStudent(null);
                    setViewingExamResults(null);
                    setShowAddStudentModal(false);
                    setEditingStudentId(null);
                  }}
                  className={`dash-tab-btn ${adminTab === 'students' && !showAddStudentModal && !viewingStudent ? 'tab-active' : ''}`}
                >
                  <Users size={16} />
                  <span>Registered Students ({adminStudents.length})</span>
                </button>
                <button
                  onClick={() => {
                    navigateTo('/admin/exams');
                    setAdminTab('exams');
                    setViewingStudent(null);
                    setViewingExamResults(null);
                    setShowAddStudentModal(false);
                    setEditingStudentId(null);
                  }}
                  className={`dash-tab-btn ${adminTab === 'exams' ? 'tab-active' : ''}`}
                >
                  <BookOpen size={16} />
                  <span>Exams ({adminExams.length})</span>
                </button>
                <button
                  onClick={() => {
                    setViewingExamResults(null);
                    openCreateExamPage();
                  }}
                  className={`dash-tab-btn ${adminTab === 'create_exam' ? 'tab-active' : ''}`}
                >
                  <PlusCircle size={16} />
                  <span>{editingExamId && adminTab === 'create_exam' ? 'Edit Exam' : 'Create Exam'}</span>
                </button>
                <button
                  onClick={() => {
                    navigateTo('/admin/registration');
                    setAdminTab('students');
                    setViewingStudent(null);
                    setViewingExamResults(null);
                    openAddStudentModal();
                  }}
                  className={`dash-tab-btn tab-btn-highlight ${showAddStudentModal && !editingStudentId ? 'tab-active' : ''}`}
                >
                  <UserPlus size={16} />
                  <span>+ Add Student / Registration</span>
                </button>
              </div>

              {/* Mobile Active Page Bar (Visible on mobile/tablet <= 1024px) */}
              <div className="admin-mobile-subnav-bar">
                <div className="admin-mobile-active-indicator">
                  <span className="active-dot">●</span>
                  <span className="active-page-name">
                    {showAddStudentModal && !editingStudentId
                      ? 'Add Student / Registration'
                      : editingStudentId
                      ? 'Edit Student Profile'
                      : viewingStudent
                      ? `Student: ${viewingStudent.first_name || viewingStudent.username}`
                      : viewingExamResults && adminTab === 'exams'
                      ? `Results: ${viewingExamResults.title}`
                      : adminTab === 'students'
                      ? `Registered Students (${adminStudents.length})`
                      : adminTab === 'exams'
                      ? `Exams (${adminExams.length})`
                      : editingExamId
                      ? 'Edit Exam'
                      : 'Create Exam'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminMobileMenuOpen(true)}
                  className="admin-mobile-subnav-menu-btn"
                >
                  <Menu size={15} />
                  <span>Menu</span>
                </button>
              </div>

              {/* ADMIN TAB 1: Exams List OR Full-Page Exam Results & Leaderboard */}
              {adminTab === 'exams' && (
                viewingExamResults ? (
                  /* FULL-PAGE EXAM RESULTS, TOPPER LEADERBOARD, ATTENDED vs NOT ATTEMPTED & RE-TEST */
                  <div className="exam-results-fullpage">
                    {/* Clean Top Back Button (no box) */}
                    <div className="fullpage-top-nav">
                      <button
                        type="button"
                        onClick={() => {
                          setViewingExamResults(null);
                          setExamResultsData(null);
                          setExamResultsMsg({ type: '', text: '' });
                          navigateTo('/admin/exams');
                        }}
                        className="btn-back-to-list"
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>
                    </div>

                    {examResultsMsg.text && (
                      <div className={`notification-banner ${examResultsMsg.type === 'error' ? 'alert-danger' : 'alert-success'}`}>
                        {examResultsMsg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                        <span>{examResultsMsg.text}</span>
                      </div>
                    )}

                    {/* Exam Header Card */}
                    {(() => {
                      const ex = examResultsData?.exam || viewingExamResults;
                      const sum = examResultsData?.summary || {};
                      const leaderboard = examResultsData?.leaderboard || [];
                      const notAttempted = examResultsData?.not_attempted || [];
                      const qLower = examResultsSearch.trim().toLowerCase();

                      const filteredLeaderboard = leaderboard.filter((item) => {
                        if (!qLower) return true;
                        return (
                          (item.student_name || '').toLowerCase().includes(qLower) ||
                          (item.enrollment_no || '').toLowerCase().includes(qLower) ||
                          (item.email || '').toLowerCase().includes(qLower) ||
                          (item.year_semester || '').toLowerCase().includes(qLower)
                        );
                      });

                      const filteredNotAttempted = notAttempted.filter((item) => {
                        if (!qLower) return true;
                        return (
                          (item.student_name || '').toLowerCase().includes(qLower) ||
                          (item.enrollment_no || '').toLowerCase().includes(qLower) ||
                          (item.email || '').toLowerCase().includes(qLower) ||
                          (item.year_semester || '').toLowerCase().includes(qLower)
                        );
                      });

                      return (
                        <>
                          <div className="exam-results-hero-card">
                            <div className="exam-results-hero-left">
                              <div className="exam-card-badges-left" style={{ marginBottom: '0.45rem' }}>
                                <span className="subject-pill admin-subject">{ex.subject}</span>
                                {ex.exam_type && <span className="exam-type-chip">{ex.exam_type}</span>}
                                {ex.target_year && <span className="exam-year-chip">{ex.target_year}</span>}
                              </div>
                              <h2>{ex.title}</h2>
                              <p>
                                Duration: <strong>{ex.duration_minutes}m</strong> • Total Marks: <strong>{ex.total_marks}</strong> • Passing Marks: <strong>{ex.passing_marks}</strong>
                                {ex.negative_marking ? ` • Negative Marking: -${ex.negative_marks_per_wrong}/wrong` : ' • No Negative Marking'}
                                {' • '}By <strong>{ex.created_by_name}</strong>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => fetchExamResultsDetails(ex.id)}
                              disabled={loadingExamResults}
                              className={`btn-refresh-students ${loadingExamResults ? 'btn-refreshing' : ''}`}
                              title="Refresh results"
                            >
                              <RefreshCw size={17} className={loadingExamResults ? 'spin' : ''} />
                            </button>
                          </div>

                          {/* Summary Stats Grid */}
                          <div className="exam-results-stats-grid">
                            <div className="er-stat-card">
                              <span className="er-stat-label">Eligible Students</span>
                              <strong className="er-stat-value">{sum.eligible_count ?? '—'}</strong>
                            </div>
                            <div className="er-stat-card er-stat-submitted">
                              <span className="er-stat-label">Submitted / Appeared</span>
                              <strong className="er-stat-value">{sum.submitted_count ?? '—'}</strong>
                            </div>
                            <div className="er-stat-card er-stat-pending">
                              <span className="er-stat-label">Not Attempted</span>
                              <strong className="er-stat-value">{sum.not_attempted_count ?? '—'}</strong>
                            </div>
                            <div className="er-stat-card er-stat-passfail">
                              <span className="er-stat-label">Pass / Fail</span>
                              <strong className="er-stat-value">
                                {sum.passed_count ?? 0} Passed • {sum.failed_count ?? 0} Failed
                              </strong>
                            </div>
                            <div className="er-stat-card er-stat-topper">
                              <span className="er-stat-label">Topper (Rank #1)</span>
                              <strong className="er-stat-value">
                                {sum.topper_name ? `${sum.topper_name} (${sum.top_score}/${ex.total_marks})` : 'No Submissions'}
                              </strong>
                            </div>
                          </div>

                          {/* Sub-tabs & Search Toolbar */}
                          <div className="exam-results-toolbar">
                            <div className="exam-results-subtabs">
                              <button
                                type="button"
                                onClick={() => setExamResultsSubTab('leaderboard')}
                                className={`er-subtab-btn ${examResultsSubTab === 'leaderboard' ? 'active' : ''}`}
                              >
                                <Award size={15} />
                                <span>Leaderboard & Submitted ({leaderboard.length})</span>
                                {(sum.retest_requests_count || 0) > 0 && (
                                  <span className="retest-req-count-pill">{sum.retest_requests_count} Re-Test Req</span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setExamResultsSubTab('not_attempted')}
                                className={`er-subtab-btn ${examResultsSubTab === 'not_attempted' ? 'active' : ''}`}
                              >
                                <Clock size={15} />
                                <span>Not Attempted ({notAttempted.length})</span>
                              </button>
                            </div>

                            <div className="access-search-mini" style={{ minWidth: '240px' }}>
                              <Search size={14} />
                              <input
                                type="text"
                                value={examResultsSearch}
                                onChange={(e) => setExamResultsSearch(e.target.value)}
                                placeholder="Search student name, roll no..."
                                style={{ width: '100%' }}
                              />
                            </div>
                          </div>

                          {loadingExamResults && !examResultsData ? (
                            <div className="empty-state-box">
                              <RefreshCw size={32} className="spin empty-icon" />
                              <h3>Loading Exam Results...</h3>
                            </div>
                          ) : examResultsSubTab === 'leaderboard' ? (
                            filteredLeaderboard.length === 0 ? (
                              <div className="empty-state-box">
                                <Award size={38} className="empty-icon" />
                                <h3>{leaderboard.length === 0 ? 'No Submissions Yet' : 'No Matching Students Found'}</h3>
                                <p>
                                  {leaderboard.length === 0
                                    ? 'Students who submit this examination will appear here ranked from highest score.'
                                    : 'Try adjusting your search query.'}
                                </p>
                              </div>
                            ) : (
                              <div className="students-table-container">
                                <table className="custom-table">
                                  <thead>
                                    <tr>
                                      <th>Rank</th>
                                      <th>Student</th>
                                      <th>Roll No & Year</th>
                                      <th>Marks Scored</th>
                                      <th>Result</th>
                                      <th>Breakdown</th>
                                      <th>Submitted Via</th>
                                      <th style={{ textAlign: 'right' }}>Re-Test Control</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {filteredLeaderboard.map((row) => (
                                      <tr key={row.result_id} className={row.rank === 1 ? 'topper-highlight-row' : ''}>
                                        <td>
                                          <span className={`rank-badge rank-${row.rank <= 3 ? row.rank : 'other'}`}>
                                            {row.rank === 1 ? '🏆 #1 Topper' : `#${row.rank}`}
                                          </span>
                                        </td>
                                        <td>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                            <div className="student-mini-avatar">
                                              {row.photo ? (
                                                <img src={row.photo} alt={row.student_name} />
                                              ) : (
                                                <span>{(row.student_name || 'S').slice(0, 2).toUpperCase()}</span>
                                              )}
                                            </div>
                                            <div>
                                              <strong style={{ display: 'block', color: '#0f172a' }}>{row.student_name}</strong>
                                              <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{row.email}</span>
                                            </div>
                                          </div>
                                        </td>
                                        <td>
                                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                                            <span style={{ fontWeight: 700, color: '#0f172a' }}>{row.enrollment_no || 'N/A'}</span>
                                            <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{row.year_semester || 'N/A'}</span>
                                          </div>
                                        </td>
                                        <td>
                                          <strong style={{ fontSize: '0.96rem', color: '#0284c7' }}>
                                            {row.score} / {row.total_marks}
                                          </strong>
                                          <span style={{ display: 'block', fontSize: '0.74rem', color: '#64748b' }}>
                                            {row.percentage}%
                                          </span>
                                        </td>
                                        <td>
                                          <span className={`status-pill ${row.passed ? 'pass-pill' : 'fail-pill'}`}>
                                            {row.passed ? 'PASSED' : 'FAILED'}
                                          </span>
                                        </td>
                                        <td>
                                          <div className="result-breakdown-mini">
                                            <span className="rb-correct">✓ {row.correct_count}</span>
                                            <span className="rb-wrong">✕ {row.wrong_count}</span>
                                            <span className="rb-skip">○ {row.unanswered_count}</span>
                                          </div>
                                        </td>
                                        <td>
                                          <span className={`sub-reason-tag ${row.submission_reason === 'WINDOW_SWITCH' ? 'warn' : ''}`}>
                                            {row.submission_reason === 'WINDOW_SWITCH'
                                              ? 'Window Switch'
                                              : row.submission_reason === 'TIME_UP'
                                              ? 'Time Up'
                                              : 'Submitted'}
                                          </span>
                                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                                            {new Date(row.completed_at).toLocaleString()}
                                          </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                                            {row.retest_requested && (
                                              <span
                                                className="retest-requested-badge"
                                                title={row.retest_reason || 'Student requested a re-test'}
                                              >
                                                Re-Test Requested
                                              </span>
                                            )}
                                            <button
                                              type="button"
                                              disabled={resettingStudentId === row.student_id}
                                              onClick={() => handleResetStudentAttempt(ex.id, row.student_id)}
                                              className={`exam-card-btn ${row.retest_requested ? 'btn-approve-retest' : 'btn-exam-edit'}`}
                                              title="Reset this student's attempt so they can give the exam again"
                                            >
                                              <RefreshCw size={12} className={resettingStudentId === row.student_id ? 'spin' : ''} />
                                              <span>{row.retest_requested ? 'Approve Re-Test' : 'Allow Re-Test'}</span>
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )
                          ) : (
                            /* NOT ATTEMPTED / PENDING ELIGIBLE STUDENTS */
                            filteredNotAttempted.length === 0 ? (
                              <div className="empty-state-box">
                                <CheckCircle2 size={38} className="empty-icon" style={{ color: '#059669' }} />
                                <h3>{notAttempted.length === 0 ? 'All Eligible Students Have Submitted!' : 'No Matching Students Found'}</h3>
                                <p>
                                  {notAttempted.length === 0
                                    ? '100% of eligible students have completed this examination.'
                                    : 'Try adjusting your search query.'}
                                </p>
                              </div>
                            ) : (
                              <div className="students-table-container">
                                <table className="custom-table">
                                  <thead>
                                    <tr>
                                      <th>Student</th>
                                      <th>Roll No.</th>
                                      <th>Year</th>
                                      <th>Contact & Email</th>
                                      <th>Exam Status</th>
                                      <th style={{ textAlign: 'right' }}>Action</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {filteredNotAttempted.map((std) => (
                                      <tr key={std.student_id}>
                                        <td>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                            <div className="student-mini-avatar">
                                              {std.photo ? (
                                                <img src={std.photo} alt={std.student_name} />
                                              ) : (
                                                <span>{(std.student_name || 'S').slice(0, 2).toUpperCase()}</span>
                                              )}
                                            </div>
                                            <strong>{std.student_name}</strong>
                                          </div>
                                        </td>
                                        <td className="font-semibold">{std.enrollment_no || 'N/A'}</td>
                                        <td>
                                          <span className="student-year-badge">{std.year_semester || 'N/A'}</span>
                                        </td>
                                        <td>
                                          <div style={{ fontSize: '0.82rem', color: '#334155' }}>{std.email}</div>
                                          {std.phone_number && (
                                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{std.phone_number}</div>
                                          )}
                                        </td>
                                        <td>
                                          <span className="pending-exam-pill">Not Attempted</span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                          <button
                                            type="button"
                                            disabled={resettingStudentId === std.student_id}
                                            onClick={() => handleRemoveStudentFromExam(ex.id, std.student_id)}
                                            className="exam-card-btn btn-exam-delete"
                                            title="Remove student from this exam"
                                          >
                                            <Ban size={12} />
                                            <span>Remove from Exam</span>
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : (
                <div className="exams-management-section">
                  {examFormMsg.text && (
                    <div className={`notification-banner ${examFormMsg.type === 'error' ? 'alert-danger' : 'alert-success'}`}>
                      {examFormMsg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                      <span>{examFormMsg.text}</span>
                    </div>
                  )}

                  {/* Search, Year Filter & Refresh Toolbar */}
                  <div className="students-filters-toolbar college-filters-toolbar">
                    <div className="filter-search-year-row">
                      <div className="students-search-box dark-search-box">
                        <Search size={16} className="search-icon dark-search-icon" />
                        <input
                          type="text"
                          placeholder="Search exam by title, subject, type, or teacher..."
                          value={examSearchTerm}
                          onChange={(e) => setExamSearchTerm(e.target.value)}
                          className="students-search-input dark-search-input"
                        />
                        {examSearchTerm && (
                          <button
                            type="button"
                            onClick={() => setExamSearchTerm('')}
                            className="search-clear-btn"
                            title="Clear search"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <div className="filter-right-cluster">
                        <div className="year-select-filter-box">
                          <Filter size={14} className="filter-select-icon" />
                          <select
                            value={examYearFilter}
                            onChange={(e) => setExamYearFilter(e.target.value)}
                            className="filter-year-dropdown-select"
                            aria-label="Filter exams by year"
                          >
                            <option value="ALL">All Years</option>
                            <option value="1st Year">1st Year</option>
                            <option value="2nd Year">2nd Year</option>
                            <option value="3rd Year">3rd Year</option>
                            <option value="4th Year">4th Year</option>
                          </select>
                          <ChevronDown size={15} className="year-select-chevron" />
                        </div>

                        <button
                          type="button"
                          onClick={() => fetchAdminExams(true)}
                          className={`btn-refresh-students ${isRefreshingExams ? 'btn-refreshing' : ''}`}
                          title="Refresh exams list"
                          disabled={isRefreshingExams}
                        >
                          <RefreshCw size={16} className={isRefreshingExams ? 'spin' : ''} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const filteredExams = adminExams.filter((exam) => {
                      const q = examSearchTerm.trim().toLowerCase();
                      const matchSearch = !q ||
                        (exam.title || '').toLowerCase().includes(q) ||
                        (exam.subject || '').toLowerCase().includes(q) ||
                        (exam.exam_type || '').toLowerCase().includes(q) ||
                        (exam.created_by_name || '').toLowerCase().includes(q) ||
                        (exam.description || '').toLowerCase().includes(q);

                      const yearsArr = Array.isArray(exam.target_years) && exam.target_years.length > 0
                        ? exam.target_years.map((y) => y.toLowerCase())
                        : [];
                      const examYear = (exam.target_year || '').toLowerCase();
                      const matchYear =
                        examYearFilter === 'ALL' ||
                        (yearsArr.length > 0
                          ? yearsArr.some((y) => y.includes('all') || y.includes(examYearFilter.toLowerCase()))
                          : !examYear || examYear.includes('all') || examYear.includes(examYearFilter.toLowerCase()));

                      return matchSearch && matchYear;
                    });

                    if (filteredExams.length === 0) {
                      return (
                        <div className="empty-state-box">
                          <BookOpen size={40} className="empty-icon" />
                          <h3>{adminExams.length === 0 ? 'No Examinations Published Yet' : 'No Matching Examinations Found'}</h3>
                          <p>
                            {adminExams.length === 0
                              ? 'Create your first examination to make it available for students.'
                              : 'Try clearing your search or changing the year filter.'}
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="exams-grid">
                        {filteredExams.map((exam) => {
                          const qCount = exam.questions_count ?? (Array.isArray(exam.questions) ? exam.questions.length : 0);
                          const excludedCount = Array.isArray(exam.excluded_student_ids) ? exam.excluded_student_ids.length : 0;
                          return (
                            <div key={exam.id} className="exam-card card-admin-accent">
                              <div className="exam-card-top">
                                <div className="exam-card-badges-left">
                                  <span className="subject-pill admin-subject">{exam.subject}</span>
                                  {exam.exam_type && (
                                    <span className="exam-type-chip">{exam.exam_type}</span>
                                  )}
                                </div>
                                <div className="exam-card-badges-right">
                                  {exam.target_year && (
                                    <span className="exam-year-chip">{exam.target_year}</span>
                                  )}
                                  <span className={`active-status-badge ${exam.is_active === false ? 'status-inactive' : ''}`}>
                                    ● {exam.is_active === false ? 'Inactive' : 'Active'}
                                  </span>
                                </div>
                              </div>
                              <h3>{exam.title}</h3>
                              <p className="exam-description">{exam.description || 'Published examination.'}</p>
                              {formatExamSchedule(exam) && (
                                <div className="exam-schedule-pill">
                                  <Clock size={12} />
                                  <span>{formatExamSchedule(exam)}</span>
                                </div>
                              )}
                              <div className="exam-footer">
                                <div className="marks-info">
                                  <span>Duration: {exam.duration_minutes}m • Qs: {qCount} • Submitted: {exam.submitted_count ?? 0}</span>
                                  <span>
                                    Marks: {exam.total_marks} (Pass: {exam.passing_marks})
                                    {exam.negative_marking ? ` • -${exam.negative_marks_per_wrong}/wrong` : ''}
                                    {excludedCount > 0 ? ` • ${excludedCount} removed` : ''}
                                  </span>
                                </div>
                                <span className="created-by-tag">By {exam.created_by_name}</span>
                              </div>
                              {(exam.retest_requests_count || 0) > 0 && (
                                <div className="exam-card-retest-alert">
                                  <span>{exam.retest_requests_count} Re-Test Request(s) Pending</span>
                                </div>
                              )}
                              <div className="exam-card-actions-bar">
                                <div className="exam-card-actions-left">
                                  <button
                                    type="button"
                                    onClick={() => openExamResultsPage(exam)}
                                    className="exam-card-btn btn-exam-results"
                                    title="View results, topper leaderboard, and manage re-tests"
                                  >
                                    <Award size={13} />
                                    <span>Results</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleExamStatus(exam)}
                                    disabled={togglingExamId === exam.id}
                                    className={`exam-card-btn ${exam.is_active === false ? 'btn-exam-activate' : 'btn-exam-deactivate'}`}
                                    title={exam.is_active === false ? 'Activate exam' : 'Deactivate exam'}
                                  >
                                    {togglingExamId === exam.id ? (
                                      <RefreshCw size={13} className="spin" />
                                    ) : exam.is_active === false ? (
                                      <CheckCircle2 size={13} />
                                    ) : (
                                      <Ban size={13} />
                                    )}
                                    <span>{exam.is_active === false ? 'Activate' : 'Deactivate'}</span>
                                  </button>
                                </div>
                                <div className="exam-card-actions-right">
                                  <button
                                    type="button"
                                    onClick={() => openEditExamPage(exam)}
                                    className="exam-card-btn btn-exam-edit"
                                    title="Edit exam"
                                  >
                                    <Edit3 size={13} />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setExamToDelete(exam)}
                                    className="exam-card-btn btn-exam-delete"
                                    title="Delete exam"
                                  >
                                    <Trash2 size={13} />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
                )
              )}

              {/* ADMIN TAB 2: 4-Step Create / Edit Exam Wizard */}
              {adminTab === 'create_exam' && (
                <div className="create-exam-fullpage">
                  {editingExamId && (
                    <div className="fullpage-top-nav">
                      <button
                        type="button"
                        onClick={() => {
                          resetExamForm();
                          setExamFormMsg({ type: '', text: '' });
                          navigateTo('/admin/exams');
                          setAdminTab('exams');
                        }}
                        className="btn-back-to-list"
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>
                    </div>
                  )}

                  {/* 4-Step Wizard Progress Header */}
                  <div className="exam-wizard-stepper">
                    {[
                      { num: 1, title: 'Exam Details', sub: 'Type, Subject & Teacher' },
                      { num: 2, title: 'Instructions', sub: 'Guidelines & Rules' },
                      { num: 3, title: 'Questions', sub: `${newExamForm.questions.length} Qs • ${getQuestionsTotalMarks()} Marks` },
                      { num: 4, title: 'Marks & Students', sub: 'Passing & Year Access' },
                    ].map((step) => {
                      const isDone = createExamStep > step.num;
                      const isCurrent = createExamStep === step.num;
                      const canJump = step.num < createExamStep || editingExamId;
                      return (
                        <button
                          key={step.num}
                          type="button"
                          onClick={() => {
                            if (canJump) {
                              setExamFormMsg({ type: '', text: '' });
                              setCreateExamStep(step.num);
                            }
                          }}
                          className={`wizard-step-item ${isCurrent ? 'step-current' : ''} ${isDone ? 'step-done' : ''}`}
                          style={{ cursor: canJump ? 'pointer' : 'default' }}
                        >
                          <span className="wizard-step-badge">
                            {isDone ? <Check size={14} /> : step.num}
                          </span>
                          <div className="wizard-step-text">
                            <span className="wizard-step-title">{step.title}</span>
                            <span className="wizard-step-sub">{step.sub}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {examFormMsg.text && (
                    <div className={`notification-banner ${examFormMsg.type === 'error' ? 'alert-danger' : 'alert-success'}`}>
                      {examFormMsg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                      <span>{examFormMsg.text}</span>
                    </div>
                  )}

                  <form onSubmit={handleCreateExam} className="create-exam-fullpage-form">
                    {/* STEP 1: Exam Type, Title, Subject, Teacher & Duration */}
                    {createExamStep === 1 && (
                      <div className="admission-form-card">
                        <div className="admission-card-header">
                          <div className="card-header-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                            <BookOpen size={20} />
                          </div>
                          <div>
                            <h3>{editingExamId ? 'Step 1: Edit Exam Details' : 'Step 1: Exam Type, Subject & Teacher'}</h3>
                            <p>Select exam type, enter subject name, teacher/author name, and exam duration.</p>
                          </div>
                        </div>

                        <div className="admission-card-body">
                          <div className="form-grid-2">
                            <div className="form-group">
                              <label>Exam Type <span className="req-star">*</span></label>
                              <select
                                value={newExamForm.exam_type}
                                onChange={(e) => setNewExamForm({ ...newExamForm, exam_type: e.target.value })}
                                className="form-select-control"
                                required
                              >
                                {EXAM_TYPE_OPTIONS.map((t) => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Subject Name <span className="req-star">*</span></label>
                              <input
                                type="text"
                                value={newExamForm.subject}
                                onChange={(e) => setNewExamForm({ ...newExamForm, subject: e.target.value })}
                                placeholder="e.g. Math, Physics, Computer Science"
                                required
                              />
                            </div>
                          </div>

                          <div className="form-grid-2">
                            <div className="form-group">
                              <label>Exam Title <span className="req-star">*</span></label>
                              <input
                                type="text"
                                value={newExamForm.title}
                                onChange={(e) => setNewExamForm({ ...newExamForm, title: e.target.value })}
                                placeholder="e.g. Mid-Term Mathematics Examination"
                                required
                              />
                            </div>
                            <div className="form-group">
                              <label>Teacher / Created By <span className="req-star">*</span></label>
                              <input
                                type="text"
                                value={newExamForm.author_name}
                                onChange={(e) => setNewExamForm({ ...newExamForm, author_name: e.target.value })}
                                placeholder="e.g. Lokesh Kumawat"
                                required
                              />
                            </div>
                          </div>

                          <div className="form-grid-2">
                            <div className="form-group">
                              <label>Duration (Minutes) <span className="req-star">*</span></label>
                              <input
                                type="number"
                                min={1}
                                value={newExamForm.duration_minutes}
                                onChange={(e) => setNewExamForm({ ...newExamForm, duration_minutes: parseInt(e.target.value, 10) || 0 })}
                                required
                              />
                            </div>
                            <div className="form-group">
                              <label>Short Summary (Shown on Exam Card)</label>
                              <input
                                type="text"
                                value={newExamForm.description}
                                onChange={(e) => setNewExamForm({ ...newExamForm, description: e.target.value })}
                                placeholder="e.g. Algebra, Calculus & Coordinate Geometry syllabus"
                              />
                            </div>
                          </div>

                          {/* Schedule Date, Start Time & End Time */}
                          <div className="exam-schedule-config-box">
                            <div className="schedule-config-header">
                              <div>
                                <strong>Exam Schedule (Date & Time Window)</strong>
                                <span>Optional — leave blank if students can start anytime, or set exact date & time window.</span>
                              </div>
                              {(newExamForm.exam_date || newExamForm.start_time || newExamForm.end_time) && (
                                <button
                                  type="button"
                                  className="preset-chip-btn preset-clear"
                                  onClick={() => setNewExamForm({ ...newExamForm, exam_date: '', start_time: '', end_time: '' })}
                                >
                                  Clear (Open Anytime)
                                </button>
                              )}
                            </div>

                            <div className="form-grid-3">
                              <div className="form-group">
                                <label>Exam Date</label>
                                <input
                                  type="date"
                                  value={newExamForm.exam_date}
                                  onChange={(e) => setNewExamForm({ ...newExamForm, exam_date: e.target.value })}
                                />
                              </div>
                              <div className="form-group">
                                <label>Start Time (From)</label>
                                <input
                                  type="time"
                                  value={newExamForm.start_time}
                                  onChange={(e) => setNewExamForm({ ...newExamForm, start_time: e.target.value })}
                                />
                              </div>
                              <div className="form-group">
                                <label>End Time (To)</label>
                                <input
                                  type="time"
                                  value={newExamForm.end_time}
                                  onChange={(e) => setNewExamForm({ ...newExamForm, end_time: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: Exam Instructions & Negative Marking Rules */}
                    {createExamStep === 2 && (
                      <div className="admission-form-card">
                        <div className="admission-card-header">
                          <div className="card-header-icon" style={{ background: '#ede9fe', color: '#6d28d9' }}>
                            <FileText size={20} />
                          </div>
                          <div>
                            <h3>Step 2: Exam Instructions & Marking Rules</h3>
                            <p>Configure negative marking and instructions that students will read before starting the exam.</p>
                          </div>
                        </div>

                        <div className="admission-card-body">
                          {/* Negative Marking Direct Toggle right in Step 2 */}
                          <div className="step2-marking-sync-box">
                            <div className="form-grid-2">
                              <div className="form-group">
                                <label>Negative Marking Rule <span className="req-star">*</span></label>
                                <select
                                  value={newExamForm.negative_marking ? 'yes' : 'no'}
                                  onChange={(e) => {
                                    const enabled = e.target.value === 'yes';
                                    setNewExamForm((prev) => {
                                      const penalty = prev.negative_marks_per_wrong || 0.25;
                                      let nextInstr = prev.instructions || '';
                                      const cleanedLines = nextInstr
                                        .split('\n')
                                        .filter((line) => !line.toLowerCase().includes('negative marking:'))
                                        .join('\n')
                                        .trim();
                                      if (enabled) {
                                        nextInstr = `${cleanedLines ? `${cleanedLines}\n` : ''}• Negative Marking: ${penalty} marks will be deducted for each wrong answer.`;
                                      } else {
                                        nextInstr = cleanedLines;
                                      }
                                      return {
                                        ...prev,
                                        negative_marking: enabled,
                                        negative_marks_per_wrong: penalty,
                                        instructions: nextInstr,
                                      };
                                    });
                                  }}
                                  className="form-select-control"
                                >
                                  <option value="no">No Negative Marking (0 deduction)</option>
                                  <option value="yes">Yes — Negative Marking Enabled</option>
                                </select>
                              </div>

                              {newExamForm.negative_marking && (
                                <div className="form-group">
                                  <label>Marks Deducted Per Wrong Answer</label>
                                  <input
                                    type="number"
                                    step="0.25"
                                    min="0.25"
                                    value={newExamForm.negative_marks_per_wrong}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0.25;
                                      setNewExamForm((prev) => {
                                        const cleanedLines = (prev.instructions || '')
                                          .split('\n')
                                          .filter((line) => !line.toLowerCase().includes('negative marking:'))
                                          .join('\n')
                                          .trim();
                                        return {
                                          ...prev,
                                          negative_marks_per_wrong: val,
                                          instructions: `${cleanedLines ? `${cleanedLines}\n` : ''}• Negative Marking: ${val} marks will be deducted for each wrong answer.`,
                                        };
                                      });
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="instructions-presets-row">
                            <span className="presets-label">Quick Presets:</span>
                            <button
                              type="button"
                              className="preset-chip-btn"
                              onClick={() => setNewExamForm({ ...newExamForm, instructions: DEFAULT_EXAM_INSTRUCTIONS })}
                            >
                              + Standard Proctored Rules
                            </button>
                            <button
                              type="button"
                              className="preset-chip-btn"
                              onClick={() =>
                                setNewExamForm((prev) => {
                                  const penalty = prev.negative_marks_per_wrong || 0.25;
                                  const cleanedLines = (prev.instructions || '')
                                    .split('\n')
                                    .filter((line) => !line.toLowerCase().includes('negative marking:'))
                                    .join('\n')
                                    .trim();
                                  return {
                                    ...prev,
                                    negative_marking: true,
                                    negative_marks_per_wrong: penalty,
                                    instructions: `${cleanedLines ? `${cleanedLines}\n` : ''}• Negative Marking: ${penalty} marks will be deducted for each wrong answer.`,
                                  };
                                })
                              }
                            >
                              + Enable Negative Marking ({newExamForm.negative_marks_per_wrong || 0.25})
                            </button>
                            <button
                              type="button"
                              className="preset-chip-btn preset-clear"
                              onClick={() => setNewExamForm({ ...newExamForm, instructions: '' })}
                            >
                              Clear
                            </button>
                          </div>

                          <div className="form-group">
                            <label>Exam Instructions for Students</label>
                            <textarea
                              rows={8}
                              value={newExamForm.instructions}
                              onChange={(e) => setNewExamForm({ ...newExamForm, instructions: e.target.value })}
                              placeholder="Enter step-by-step instructions, prohibited items, marking scheme, and submission rules..."
                              className="custom-textarea"
                              style={{ minHeight: '190px', lineHeight: 1.6 }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Questions Builder (Type, Options, Correct Answer, Marks) */}
                    {createExamStep === 3 && (
                      <div className="admission-form-card">
                        <div className="admission-card-header questions-builder-header">
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                            <div className="card-header-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                              <ClipboardList size={20} />
                            </div>
                            <div>
                              <h3>Step 3: Add Questions, Options, Correct Answers & Marks</h3>
                              <p>Build your exam paper question by question. Total marks calculate automatically.</p>
                            </div>
                          </div>

                          <div className="questions-summary-pills">
                            <span className="q-summary-pill">
                              Questions: <strong>{newExamForm.questions.length}</strong>
                            </span>
                            <span className="q-summary-pill pill-marks">
                              Total Marks: <strong>{getQuestionsTotalMarks()}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="admission-card-body">
                          {/* Default Marks & Quick Add Bar */}
                          <div className="questions-toolbar-strip">
                            <div className="default-marks-control">
                              <label>Default Marks / Q:</label>
                              <input
                                type="number"
                                min={1}
                                value={defaultQuestionMarks}
                                onChange={(e) => setDefaultQuestionMarks(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="default-marks-input"
                              />
                              <button
                                type="button"
                                onClick={applyDefaultMarksToAll}
                                className="btn-apply-marks"
                                title="Set these marks on all existing questions"
                              >
                                Apply to All
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={addQuestion}
                              className="btn-add-question-top"
                            >
                              <PlusCircle size={15} />
                              <span>+ Add Question</span>
                            </button>
                          </div>

                          {/* Questions List */}
                          <div className="questions-list-container">
                            {newExamForm.questions.map((q, qIdx) => (
                              <div key={q.tempId || qIdx} className="question-editor-card">
                                <div className="question-editor-top">
                                  <div className="question-num-type-group">
                                    <span className="question-number-badge">Q{qIdx + 1}</span>
                                    <select
                                      value={q.question_type}
                                      onChange={(e) => updateQuestionField(qIdx, 'question_type', e.target.value)}
                                      className="question-type-select"
                                    >
                                      <option value="MCQ">Multiple Choice (MCQ)</option>
                                      <option value="TRUE_FALSE">True / False</option>
                                      <option value="SHORT_ANSWER">Short Answer</option>
                                    </select>
                                    <div className="question-marks-box">
                                      <span>Marks:</span>
                                      <input
                                        type="number"
                                        min={1}
                                        value={q.marks}
                                        onChange={(e) => updateQuestionField(qIdx, 'marks', Math.max(1, parseInt(e.target.value, 10) || 1))}
                                      />
                                    </div>
                                  </div>

                                  <div className="question-card-controls">
                                    <button
                                      type="button"
                                      onClick={() => moveQuestion(qIdx, -1)}
                                      disabled={qIdx === 0}
                                      className="q-icon-btn"
                                      title="Move Up"
                                    >
                                      <ArrowUp size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveQuestion(qIdx, 1)}
                                      disabled={qIdx === newExamForm.questions.length - 1}
                                      className="q-icon-btn"
                                      title="Move Down"
                                    >
                                      <ArrowDown size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => duplicateQuestion(qIdx)}
                                      className="q-icon-btn"
                                      title="Duplicate Question"
                                    >
                                      <Copy size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeQuestion(qIdx)}
                                      disabled={newExamForm.questions.length <= 1}
                                      className="q-icon-btn q-icon-delete"
                                      title="Remove Question"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>

                                {/* Question Prompt */}
                                <div className="form-group">
                                  <textarea
                                    rows={2}
                                    value={q.question_text}
                                    onChange={(e) => updateQuestionField(qIdx, 'question_text', e.target.value)}
                                    placeholder={`Enter Question ${qIdx + 1} text...`}
                                    className="custom-textarea question-prompt-input"
                                  />
                                </div>

                                {/* MCQ Options + Correct Answer Selector */}
                                {q.question_type === 'MCQ' && (
                                  <div className="question-options-section">
                                    <div className="options-label-row">
                                      <span>Options (Select the correct answer)</span>
                                      {(q.options || []).length < 6 && (
                                        <button
                                          type="button"
                                          onClick={() => addQuestionOption(qIdx)}
                                          className="btn-add-option-inline"
                                        >
                                          + Add Option
                                        </button>
                                      )}
                                    </div>
                                    <div className="question-options-grid">
                                      {(q.options || []).map((opt, optIdx) => {
                                        const isCorrect = String(q.correct_answer) === String(optIdx);
                                        const optLetter = String.fromCharCode(65 + optIdx);
                                        return (
                                          <div key={optIdx} className={`option-input-row ${isCorrect ? 'option-is-correct' : ''}`}>
                                            <button
                                              type="button"
                                              onClick={() => updateQuestionField(qIdx, 'correct_answer', String(optIdx))}
                                              className={`option-correct-toggle ${isCorrect ? 'checked' : ''}`}
                                              title={`Mark Option ${optLetter} as correct answer`}
                                            >
                                              {isCorrect ? <Check size={13} /> : optLetter}
                                            </button>
                                            <input
                                              type="text"
                                              value={opt}
                                              onChange={(e) => updateQuestionOption(qIdx, optIdx, e.target.value)}
                                              placeholder={`Option ${optLetter}`}
                                              className="option-text-field"
                                            />
                                            {(q.options || []).length > 2 && (
                                              <button
                                                type="button"
                                                onClick={() => removeQuestionOption(qIdx, optIdx)}
                                                className="option-remove-btn"
                                                title="Remove option"
                                              >
                                                <X size={13} />
                                              </button>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {/* True / False Selector */}
                                {q.question_type === 'TRUE_FALSE' && (
                                  <div className="question-options-section">
                                    <div className="options-label-row">
                                      <span>Select Correct Answer</span>
                                    </div>
                                    <div className="tf-options-row">
                                      {['True', 'False'].map((tfVal) => {
                                        const active = String(q.correct_answer) === tfVal;
                                        return (
                                          <button
                                            key={tfVal}
                                            type="button"
                                            onClick={() => updateQuestionField(qIdx, 'correct_answer', tfVal)}
                                            className={`tf-choice-btn ${active ? 'tf-selected' : ''}`}
                                          >
                                            {active && <CheckCircle2 size={15} />}
                                            <span>{tfVal}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {/* Short Answer Key */}
                                {q.question_type === 'SHORT_ANSWER' && (
                                  <div className="question-options-section">
                                    <div className="options-label-row">
                                      <span>Expected / Correct Answer Key</span>
                                    </div>
                                    <input
                                      type="text"
                                      value={q.correct_answer}
                                      onChange={(e) => updateQuestionField(qIdx, 'correct_answer', e.target.value)}
                                      placeholder="Enter expected answer or grading keywords..."
                                      className="short-answer-input"
                                    />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={addQuestion}
                            className="btn-add-question-bottom"
                          >
                            <PlusCircle size={17} />
                            <span>Add Question {newExamForm.questions.length + 1}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: Total Marks, Passing Marks, Multi-Year Selection & Student Exam Access */}
                    {createExamStep === 4 && (() => {
                      const questionsMarksSum = getQuestionsTotalMarks();
                      const targetedStudents = getTargetedStudentsList(newExamForm.target_years);
                      const filteredTargetedStudents = targetedStudents.filter((std) => {
                        if (!examStudentSearch.trim()) return true;
                        const q = examStudentSearch.toLowerCase();
                        const fullName = `${std.first_name || ''} ${std.last_name || ''}`.toLowerCase();
                        return (
                          fullName.includes(q) ||
                          (std.username || '').toLowerCase().includes(q) ||
                          (std.enrollment_no || '').toLowerCase().includes(q) ||
                          (std.email || '').toLowerCase().includes(q)
                        );
                      });
                      const excludedIds = newExamForm.excluded_student_ids || [];
                      const excludedInScopeCount = targetedStudents.filter((s) => excludedIds.includes(s.id)).length;
                      const eligibleCount = targetedStudents.length - excludedInScopeCount;
                      const passingPercent = newExamForm.total_marks > 0
                        ? Math.round(((Number(newExamForm.passing_marks) || 0) / Number(newExamForm.total_marks)) * 100)
                        : 0;

                      return (
                        <div className="step4-stack">
                          {/* Paper Marks & Passing Marks Card */}
                          <div className="admission-form-card">
                            <div className="admission-card-header">
                              <div className="card-header-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                                <Award size={20} />
                              </div>
                              <div>
                                <h3>Step 4: Paper Marks, Passing Criteria & Target Students</h3>
                                <p>Verify total paper marks from your {newExamForm.questions.length} question(s), set passing marks, choose years, and control individual student access.</p>
                              </div>
                            </div>

                            <div className="admission-card-body">
                              {/* Paper Overview Summary Strip */}
                              <div className="paper-summary-banner">
                                <div className="paper-stat-box">
                                  <span className="stat-label">Exam</span>
                                  <span className="stat-val">{newExamForm.title} ({newExamForm.subject})</span>
                                </div>
                                <div className="paper-stat-box">
                                  <span className="stat-label">Type & Teacher</span>
                                  <span className="stat-val">{newExamForm.exam_type} • By {newExamForm.author_name}</span>
                                </div>
                                <div className="paper-stat-box">
                                  <span className="stat-label">Questions Added</span>
                                  <span className="stat-val">{newExamForm.questions.length} Questions ({questionsMarksSum} Marks)</span>
                                </div>
                              </div>

                              <div className="form-grid-3">
                                <div className="form-group">
                                  <label>
                                    Total Paper Marks <span className="req-star">*</span>
                                    {questionsMarksSum > 0 && Number(newExamForm.total_marks) !== questionsMarksSum && (
                                      <button
                                        type="button"
                                        onClick={() => setNewExamForm({ ...newExamForm, total_marks: questionsMarksSum })}
                                        className="btn-sync-marks-inline"
                                      >
                                        Sync ({questionsMarksSum})
                                      </button>
                                    )}
                                  </label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={newExamForm.total_marks}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, total_marks: parseInt(e.target.value, 10) || 0 })}
                                    required
                                  />
                                </div>
                                <div className="form-group">
                                  <label>
                                    Passing Marks <span className="req-star">*</span>
                                    <span className="passing-pct-chip">({passingPercent}%)</span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={newExamForm.total_marks || undefined}
                                    value={newExamForm.passing_marks}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, passing_marks: parseInt(e.target.value, 10) || 0 })}
                                    required
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Exam Status</label>
                                  <select
                                    value={newExamForm.is_active ? 'active' : 'inactive'}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, is_active: e.target.value === 'active' })}
                                    className="form-select-control"
                                  >
                                    <option value="active">Active (Published)</option>
                                    <option value="inactive">Inactive (Draft)</option>
                                  </select>
                                </div>
                              </div>

                              {/* Negative Marking & Proctoring Rules */}
                              <div className="proctoring-rules-grid">
                                <div className="form-group">
                                  <label>Negative Marking</label>
                                  <select
                                    value={newExamForm.negative_marking ? 'yes' : 'no'}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, negative_marking: e.target.value === 'yes' })}
                                    className="form-select-control"
                                  >
                                    <option value="no">No Negative Marking (0 deduction)</option>
                                    <option value="yes">Yes — Deduct marks per wrong answer</option>
                                  </select>
                                </div>

                                {newExamForm.negative_marking && (
                                  <div className="form-group">
                                    <label>Marks Deducted Per Wrong Answer</label>
                                    <input
                                      type="number"
                                      step="0.25"
                                      min="0.25"
                                      value={newExamForm.negative_marks_per_wrong}
                                      onChange={(e) => setNewExamForm({ ...newExamForm, negative_marks_per_wrong: parseFloat(e.target.value) || 0.25 })}
                                    />
                                  </div>
                                )}

                                <div className="form-group">
                                  <label>Window / Tab Switch Rule</label>
                                  <select
                                    value={newExamForm.auto_submit_on_tab_switch ? 'auto' : 'off'}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, auto_submit_on_tab_switch: e.target.value === 'auto' })}
                                    className="form-select-control"
                                  >
                                    <option value="auto">Auto-Submit on Window/Tab Switch</option>
                                    <option value="off">Allow Tab Switching</option>
                                  </select>
                                </div>

                                <div className="form-group">
                                  <label>Re-Attempt Policy</label>
                                  <select
                                    value={newExamForm.allow_reattempt ? 'multi' : 'single'}
                                    onChange={(e) => setNewExamForm({ ...newExamForm, allow_reattempt: e.target.value === 'multi' })}
                                    className="form-select-control"
                                  >
                                    <option value="single">Single Attempt Only (Cannot Restart)</option>
                                    <option value="multi">Allow Multiple Attempts (Practice)</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Multi-Year Selection & Specific Student Access Control */}
                          <div className="admission-form-card">
                            <div className="admission-card-header">
                              <div className="card-header-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                                <Users size={20} />
                              </div>
                              <div>
                                <h3>Select Target Year(s) or Specific Student(s)</h3>
                                <p>Select All Years, specific multiple years (e.g. 1st + 2nd Year), or hand-pick single/individual students.</p>
                              </div>
                            </div>

                            <div className="admission-card-body">
                              {/* Selection Mode Switcher */}
                              <div className="selection-mode-tabs">
                                <button
                                  type="button"
                                  onClick={() => setNewExamForm({ ...newExamForm, selection_mode: 'BY_YEAR' })}
                                  className={`sel-mode-btn ${newExamForm.selection_mode !== 'SPECIFIC_STUDENTS' ? 'active' : ''}`}
                                >
                                  <Users size={15} />
                                  <span>By Academic Year(s) (With Student Exclude)</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setNewExamForm({ ...newExamForm, selection_mode: 'SPECIFIC_STUDENTS' })}
                                  className={`sel-mode-btn ${newExamForm.selection_mode === 'SPECIFIC_STUDENTS' ? 'active' : ''}`}
                                >
                                  <CheckCircle2 size={15} />
                                  <span>Select Specific / Single Student(s)</span>
                                </button>
                              </div>

                              {/* Multi-Year Pills (shown in BY_YEAR mode) OR Year Filter Pills (in SPECIFIC_STUDENTS mode) */}
                              {newExamForm.selection_mode !== 'SPECIFIC_STUDENTS' ? (
                                <div className="multi-year-selector-block">
                                  <label className="multi-year-label">Target Academic Year(s) (1st Year to 4th Year — Multi-Select):</label>
                                  <div className="multi-year-pills-row">
                                    <button
                                      type="button"
                                      onClick={() => toggleTargetYear('All Years')}
                                      className={`year-multi-pill ${(newExamForm.target_years || []).includes('All Years') ? 'selected' : ''}`}
                                    >
                                      {(newExamForm.target_years || []).includes('All Years') && <Check size={14} />}
                                      <span>All Years ({adminStudents.length})</span>
                                    </button>

                                    {TARGET_YEAR_CHOICES.map((yearLabel) => {
                                      const isAll = (newExamForm.target_years || []).includes('All Years');
                                      const isSelected = !isAll && (newExamForm.target_years || []).includes(yearLabel);
                                      const countForYear = adminStudents.filter((s) =>
                                        (s.year_semester || '').toLowerCase().includes(yearLabel.toLowerCase())
                                      ).length;
                                      return (
                                        <button
                                          key={yearLabel}
                                          type="button"
                                          onClick={() => toggleTargetYear(yearLabel)}
                                          className={`year-multi-pill ${isSelected ? 'selected' : ''}`}
                                        >
                                          {isSelected && <Check size={14} />}
                                          <span>{yearLabel} ({countForYear})</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : (
                                <div className="multi-year-selector-block">
                                  <label className="multi-year-label">Filter Students by Year (1st Year to 4th Year):</label>
                                  <div className="multi-year-pills-row">
                                    {['ALL', ...TARGET_YEAR_CHOICES].map((yr) => (
                                      <button
                                        key={yr}
                                        type="button"
                                        onClick={() => setSpecificModeYearFilter(yr)}
                                        className={`year-multi-pill ${specificModeYearFilter === yr ? 'selected' : ''}`}
                                      >
                                        <span>{yr === 'ALL' ? `All Years (${adminStudents.length})` : yr}</span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Student Access List */}
                              {(() => {
                                const isSpecificMode = newExamForm.selection_mode === 'SPECIFIC_STUDENTS';
                                const specificIds = newExamForm.eligible_student_ids || [];
                                const activeCount = isSpecificMode
                                  ? specificIds.length
                                  : eligibleCount;

                                return (
                                  <div className="exam-students-access-box">
                                    <div className="exam-students-access-header">
                                      <div className="access-summary-text">
                                        <strong>
                                          {isSpecificMode ? 'Selected Students:' : 'Student Eligibility:'}
                                        </strong>{' '}
                                        {activeCount} of {targetedStudents.length} active
                                        {!isSpecificMode && excludedInScopeCount > 0 && (
                                          <span className="excluded-count-badge">{excludedInScopeCount} Deactivated</span>
                                        )}
                                      </div>

                                      <div className="access-controls-right">
                                        <div className="access-search-mini">
                                          <Search size={14} />
                                          <input
                                            type="text"
                                            value={examStudentSearch}
                                            onChange={(e) => setExamStudentSearch(e.target.value)}
                                            placeholder="Search student..."
                                          />
                                        </div>
                                        <button
                                          type="button"
                                          className="btn-bulk-access"
                                          onClick={() => {
                                            if (isSpecificMode) {
                                              setNewExamForm((prev) => ({
                                                ...prev,
                                                eligible_student_ids: Array.from(
                                                  new Set([...(prev.eligible_student_ids || []), ...filteredTargetedStudents.map((s) => s.id)])
                                                ),
                                              }));
                                            } else {
                                              setNewExamForm((prev) => ({
                                                ...prev,
                                                excluded_student_ids: prev.excluded_student_ids.filter(
                                                  (id) => !targetedStudents.some((s) => s.id === id)
                                                ),
                                              }));
                                            }
                                          }}
                                        >
                                          Enable All
                                        </button>
                                        <button
                                          type="button"
                                          className="btn-bulk-deactivate"
                                          onClick={() => {
                                            if (isSpecificMode) {
                                              setNewExamForm((prev) => ({
                                                ...prev,
                                                eligible_student_ids: [],
                                              }));
                                            } else {
                                              setNewExamForm((prev) => ({
                                                ...prev,
                                                excluded_student_ids: Array.from(
                                                  new Set([...(prev.excluded_student_ids || []), ...targetedStudents.map((s) => s.id)])
                                                ),
                                              }));
                                            }
                                          }}
                                        >
                                          Deactivate All
                                        </button>
                                      </div>
                                    </div>

                                    {filteredTargetedStudents.length === 0 ? (
                                      <div className="exam-students-empty">
                                        No students found for the selected criteria.
                                      </div>
                                    ) : (
                                      <div className="exam-students-checklist">
                                        {filteredTargetedStudents.map((std) => {
                                          const isAllowed = isSpecificMode
                                            ? specificIds.includes(std.id)
                                            : !excludedIds.includes(std.id);
                                          const fullName = std.first_name || std.last_name
                                            ? `${std.first_name || ''} ${std.last_name || ''}`.trim()
                                            : std.username;
                                          return (
                                            <div key={std.id} className={`exam-student-row ${!isAllowed ? 'student-row-excluded' : ''}`}>
                                              <div className="exam-student-row-left">
                                                <div className="student-mini-avatar">
                                                  {std.photo ? (
                                                    <img src={std.photo} alt={fullName} />
                                                  ) : (
                                                    <span>{getUserInitials(std)}</span>
                                                  )}
                                                </div>
                                                <div className="exam-student-info">
                                                  <div className="exam-student-name-line">
                                                    <strong>{fullName}</strong>
                                                    {std.is_active === false && (
                                                      <span className="portal-inactive-note">Portal Deactivated</span>
                                                    )}
                                                  </div>
                                                  <span className="exam-student-meta">
                                                    Roll: {std.enrollment_no || 'N/A'} • {std.year_semester || 'N/A'} • {std.email}
                                                  </span>
                                                </div>
                                              </div>

                                              <button
                                                type="button"
                                                onClick={() =>
                                                  isSpecificMode
                                                    ? toggleSpecificStudentEligibility(std.id)
                                                    : toggleStudentExamExclusion(std.id)
                                                }
                                                className={`student-exam-toggle-btn ${isAllowed ? 'is-allowed' : 'is-excluded'}`}
                                              >
                                                {isAllowed ? (
                                                  <>
                                                    <CheckCircle2 size={13} />
                                                    <span>{isSpecificMode ? 'Selected (Click to Remove)' : 'Eligible (Click to Remove)'}</span>
                                                  </>
                                                ) : (
                                                  <>
                                                    <Ban size={13} />
                                                    <span>{isSpecificMode ? 'Add Student' : 'Removed from Exam'}</span>
                                                  </>
                                                )}
                                              </button>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Wizard Navigation & Submit Actions Bar */}
                    <div className="admission-form-actions-bar wizard-actions-bar">
                      <button
                        type="button"
                        onClick={() => {
                          setExamFormMsg({ type: '', text: '' });
                          if (createExamStep > 1) {
                            setCreateExamStep((s) => s - 1);
                          } else if (editingExamId) {
                            resetExamForm();
                            navigateTo('/admin/exams');
                            setAdminTab('exams');
                          } else {
                            resetExamForm();
                          }
                        }}
                        className="btn-admission-cancel"
                      >
                        <ArrowLeft size={15} />
                        <span>
                          {createExamStep > 1
                            ? 'Back'
                            : editingExamId
                            ? 'Cancel'
                            : 'Reset'}
                        </span>
                      </button>

                      {createExamStep < 4 ? (
                        <button
                          type="button"
                          onClick={handleNextExamStep}
                          className="portal-submit-btn btn-grad-admin btn-admission-submit"
                        >
                          <span>
                            {createExamStep === 1
                              ? 'Next: Instructions'
                              : createExamStep === 2
                              ? 'Next: Add Questions'
                              : 'Next: Marks & Students'}
                          </span>
                          <ArrowRight size={16} />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={isCreatingExam}
                          className="portal-submit-btn btn-grad-admin btn-admission-submit"
                        >
                          {isCreatingExam ? (
                            <>
                              <RefreshCw size={16} className="spin" />
                              <span>{editingExamId ? 'Saving...' : 'Publishing...'}</span>
                            </>
                          ) : (
                            <>
                              {editingExamId ? <CheckCircle2 size={16} /> : <PlusCircle size={16} />}
                              <span>{editingExamId ? 'Save Exam Changes' : 'Publish Exam'}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* ADMIN TAB: Registered Students */}
              {adminTab === 'students' && (
                showAddStudentModal ? (
                  /* FULL PAGE STUDENT ADMISSION / EDIT FORM */
                  <div className="student-admission-fullpage">
                    {/* Top Back Navigation Bar with Profile Picture on the Right */}
                    <div className="admission-top-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          navigateTo('/admin/students');
                          setShowAddStudentModal(false);
                          setEditingStudentId(null);
                        }}
                        className="btn-back-nav"
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      {/* Profile Pic with Edit Badge & Options (Shifted to Right Side) */}
                      <div className="admission-photo-top-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <span className="field-sublabel admission-profile-picture-label" style={{ margin: 0, fontWeight: 600, color: '#475569', fontSize: '0.88rem' }}>Profile Picture</span>
                        <div className="admission-dp-wrapper">
                          <div
                            className="admission-dp-circle"
                            onClick={() => setShowPhotoOptions(!showPhotoOptions)}
                            title="Click to change profile picture"
                            style={{ width: '68px', height: '68px' }}
                          >
                            {newStudentForm.photo ? (
                              <img src={newStudentForm.photo} alt="Student Profile Preview" />
                            ) : (
                              <div className="admission-dp-placeholder" style={{ fontSize: '0.72rem' }}>
                                <Camera size={20} />
                                <span>No Photo</span>
                              </div>
                            )}
                          </div>

                          {/* Edit Icon Badge */}
                          <button
                            type="button"
                            className="admission-dp-edit-badge"
                            onClick={() => setShowPhotoOptions(!showPhotoOptions)}
                            title="Edit Profile Photo"
                            aria-label="Edit Profile Photo"
                            style={{ width: '26px', height: '26px', right: '-2px', bottom: '-2px' }}
                          >
                            <Edit3 size={13} />
                          </button>

                          {/* Dropdown Options: Camera & Upload Pic */}
                          {showPhotoOptions && (
                            <div className="admission-photo-dropdown" style={{ right: 0, left: 'auto', zIndex: 100 }}>
                              <button
                                type="button"
                                className="photo-option-item"
                                onClick={() => {
                                  setShowPhotoOptions(false);
                                  startCamera();
                                }}
                              >
                                <Camera size={16} />
                                <span>Camera</span>
                              </button>

                              <button
                                type="button"
                                className="photo-option-item"
                                onClick={() => {
                                  setShowPhotoOptions(false);
                                  photoFileInputRef.current?.click();
                                }}
                              >
                                <Upload size={16} />
                                <span>Upload Pic</span>
                              </button>

                              {newStudentForm.photo && (
                                <button
                                  type="button"
                                  className="photo-option-item text-danger"
                                  onClick={() => {
                                    setShowPhotoOptions(false);
                                    setNewStudentForm({ ...newStudentForm, photo: '' });
                                  }}
                                >
                                  <Trash2 size={16} />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Hidden file input for Upload Pic */}
                          <input
                            type="file"
                            ref={photoFileInputRef}
                            accept="image/*"
                            onChange={handlePhotoSelect}
                            style={{ display: 'none' }}
                          />
                        </div>
                      </div>
                    </div>


                    {studentManagementMsg.text && (
                      <div className={`notification-banner ${studentManagementMsg.type === 'error' ? 'alert-danger' : 'alert-success'}`} style={{ marginBottom: '1.25rem' }}>
                        {studentManagementMsg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                        <span>{studentManagementMsg.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleAddOrUpdateStudent} className="admission-fullpage-form">
                      <div className="admission-form-card">

                        <div className="admission-card-body">
                          {/* Form Inputs Grid: Name, Roll No, Email, Contact, Select Year, Password */}
                          <div className="form-grid-2">
                            {/* 1. Name */}
                            <div className="form-group">
                              <label>Name <span className="req-star">*</span></label>
                              <input
                                type="text"
                                value={newStudentForm.first_name}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const parts = val.trim().split(' ');
                                  setNewStudentForm({
                                    ...newStudentForm,
                                    first_name: val,
                                    last_name: parts.length > 1 ? parts.slice(1).join(' ') : '',
                                  });
                                }}
                                placeholder="Enter your name"
                                required
                              />
                            </div>

                            {/* 2. Roll Number */}
                            <div className="form-group">
                              <label>Roll Number <span className="req-star">*</span></label>
                              <input
                                type="text"
                                value={newStudentForm.enrollment_no}
                                onChange={(e) => setNewStudentForm({ ...newStudentForm, enrollment_no: e.target.value })}
                                placeholder="Enter your roll number"
                                required
                              />
                            </div>

                            {/* 3. Select Year */}
                            <div className="form-group">
                              <label>Select Year <span className="req-star">*</span></label>
                              <select
                                value={newStudentForm.year_semester}
                                onChange={(e) => setNewStudentForm({ ...newStudentForm, year_semester: e.target.value })}
                                required
                              >
                                <option value="" disabled>Select a Year</option>
                                <option value="1st Year">1st Year</option>
                                <option value="2nd Year">2nd Year</option>
                                <option value="3rd Year">3rd Year</option>
                                <option value="4th Year">4th Year</option>
                              </select>
                            </div>

                            {/* 4. Contact */}
                            <div className="form-group">
                              <label>Contact <span className="req-star">*</span></label>
                              <input
                                type="tel"
                                value={newStudentForm.phone_number}
                                onChange={(e) => setNewStudentForm({ ...newStudentForm, phone_number: e.target.value })}
                                placeholder="Please enter your contact"
                                required
                              />
                            </div>

                            {/* 5. Email */}
                            <div className="form-group">
                              <label>Email <span className="req-star">*</span></label>
                              <input
                                type="email"
                                value={newStudentForm.email}
                                onChange={(e) => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                                placeholder="Enter your email"
                                required
                              />
                            </div>

                            {/* 6. Password */}
                            <div className="form-group">
                              <label>
                                Password {editingStudentId ? '(Leave blank to keep unchanged)' : <span className="req-star">*</span>}
                              </label>
                              <div className="password-input-wrapper">
                                <input
                                  type={showNewStudentPassword ? 'text' : 'password'}
                                  value={newStudentForm.password}
                                  onChange={(e) => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                                  placeholder={editingStudentId ? 'Leave blank to preserve current' : 'Enter your password'}
                                  required={!editingStudentId}
                                  minLength={editingStudentId ? 0 : 6}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowNewStudentPassword(!showNewStudentPassword)}
                                  className="password-toggle-btn"
                                  tabIndex="-1"
                                >
                                  {showNewStudentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions Bar: Cancel & Submit */}
                      <div className="admission-form-actions-bar">
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('/admin/students');
                            setShowAddStudentModal(false);
                            setEditingStudentId(null);
                          }}
                          className="btn-admission-cancel"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isAddingStudent}
                          className="portal-submit-btn btn-grad-admin btn-admission-submit"
                        >
                          {isAddingStudent ? (
                            <>
                              <RefreshCw size={16} className="spin" />
                              <span>{editingStudentId ? 'Saving...' : 'Submitting...'}</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={16} />
                              <span>Submit</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : viewingStudent ? (
                  /* FULL PAGE STUDENT PROFILE VIEW */
                  <div className="student-profile-fullpage">
                    {/* Top Navigation Bar */}
                    <div className="fullpage-top-nav">
                      <div className="fullpage-nav-left">
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('/admin/students');
                            setViewingStudent(null);
                          }}
                          className="btn-back-to-list"
                        >
                          <ArrowLeft size={16} />
                          <span>Back</span>
                        </button>
                      </div>
                    </div>

                    {/* Hero Banner Card */}
                    <div className="student-fullpage-hero">
                      <div className="hero-avatar-wrapper">
                        {viewingStudent.photo ? (
                          <img src={viewingStudent.photo} alt={viewingStudent.username} className="hero-avatar-img" />
                        ) : (
                          <div className="hero-avatar-placeholder">
                            {getUserInitials(viewingStudent)}
                          </div>
                        )}
                      </div>

                      <div className="hero-details-wrapper">
                        <div className="hero-title-row">
                          <h2>
                            {viewingStudent.first_name || viewingStudent.last_name
                              ? `${viewingStudent.first_name || ''} ${viewingStudent.last_name || ''}`.trim()
                              : viewingStudent.username}
                          </h2>
                          <span className="role-student-pill">STUDENT</span>
                          {viewingStudent.is_active === false ? (
                            <span className="inactive-badge" style={{ background: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5' }}>Deactivated</span>
                          ) : (
                            <span className="active-badge">Active</span>
                          )}
                        </div>

                        <div className="hero-badges-strip">
                          <span className="student-enrollment-badge" style={{ background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd', fontWeight: 700 }}>
                            ID: {getStudentPortalId(viewingStudent, adminStudents)}
                          </span>
                          <span className="student-enrollment-badge">Roll: {viewingStudent.enrollment_no || 'Not Assigned'}</span>
                          <span className="student-year-badge">{viewingStudent.year_semester || '1st Year'}</span>
                          {viewingStudent.phone_number && (
                            <span className="student-section-badge">📞 {viewingStudent.phone_number}</span>
                          )}
                        </div>
                      </div>

                      {/* Right-aligned Hero Actions */}
                      <div className="hero-actions-right">
                        {/* Status Toggle Button (Deactivate / Activate) */}
                        <button
                          type="button"
                          onClick={() => handleToggleStudentStatus(viewingStudent)}
                          disabled={isTogglingStatus}
                          className="btn-fullpage-action"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            padding: '0.55rem 0.95rem',
                            borderRadius: '8px',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            border: '1px solid',
                            background: viewingStudent.is_active === false ? '#ecfdf5' : '#fff1f2',
                            color: viewingStudent.is_active === false ? '#059669' : '#e11d48',
                            borderColor: viewingStudent.is_active === false ? '#a7f3d0' : '#fecdd3',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                          }}
                          title={viewingStudent.is_active === false ? 'Click to Activate student account' : 'Click to Deactivate student account'}
                        >
                          {isTogglingStatus ? (
                            <RefreshCw size={14} className="spin" />
                          ) : viewingStudent.is_active === false ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <Ban size={15} />
                          )}
                          <span>{viewingStudent.is_active === false ? 'Activate' : 'Deactivate'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditStudentModal(viewingStudent)}
                          className="btn-action-edit btn-fullpage-action"
                          title="Edit student profile"
                        >
                          <Edit3 size={15} />
                          <span>Edit Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentToDelete(viewingStudent)}
                          className="btn-action-delete btn-fullpage-action"
                          title="Remove student profile"
                        >
                          <Trash2 size={15} />
                          <span>Remove Student</span>
                        </button>
                      </div>
                    </div>

                    {/* Main 2-Column Content Grid */}
                    <div className="fullpage-content-grid">
                      {/* Left Card: Academic Profile */}
                      <div className="fullpage-card">
                        <div className="fullpage-card-header">
                          <div className="card-header-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                            <GraduationCap size={20} />
                          </div>
                          <div>
                            <h3>Academic Information</h3>
                            <p>Enrolled academic year and roll number</p>
                          </div>
                        </div>

                        <div className="fullpage-data-list">
                          <div className="fullpage-data-item">
                            <span className="data-item-label">Academic Year</span>
                            <span className="data-item-value">
                              <span className="student-year-badge" style={{ fontSize: '0.85rem' }}>{viewingStudent.year_semester || '1st Year'}</span>
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Roll Number</span>
                            <span className="data-item-value">
                              <span className="student-enrollment-badge" style={{ fontSize: '0.88rem' }}>{viewingStudent.enrollment_no || 'Not Assigned'}</span>
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Portal Student ID</span>
                            <span className="data-item-value font-mono font-bold" style={{ color: '#0284c7' }}>
                              {getStudentPortalId(viewingStudent, adminStudents)}
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Account Status</span>
                            <span className="data-item-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                              {viewingStudent.is_active === false ? (
                                <span className="inactive-badge" style={{ background: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>Deactivated</span>
                              ) : (
                                <span className="active-badge" style={{ display: 'inline-flex' }}>Active</span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleStudentStatus(viewingStudent)}
                                disabled={isTogglingStatus}
                                style={{
                                  border: '1px solid #cbd5e1',
                                  background: '#ffffff',
                                  color: viewingStudent.is_active === false ? '#059669' : '#dc2626',
                                  padding: '0.2rem 0.6rem',
                                  borderRadius: '6px',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem'
                                }}
                                title={viewingStudent.is_active === false ? 'Click to Activate account' : 'Click to Deactivate account'}
                              >
                                {viewingStudent.is_active === false ? 'Activate' : 'Deactivate'}
                              </button>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Card: Personal & Account Records */}
                      <div className="fullpage-card">
                        <div className="fullpage-card-header">
                          <div className="card-header-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                            <UserIcon size={20} />
                          </div>
                          <div>
                            <h3>Student Information</h3>
                            <p>Communication details and registration records</p>
                          </div>
                        </div>

                        <div className="fullpage-data-list">
                          <div className="fullpage-data-item">
                            <span className="data-item-label">Name</span>
                            <span className="data-item-value font-semibold">
                              {viewingStudent.first_name || viewingStudent.last_name
                                ? `${viewingStudent.first_name || ''} ${viewingStudent.last_name || ''}`.trim()
                                : viewingStudent.username}
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Email</span>
                            <span className="data-item-value" style={{ wordBreak: 'break-all' }}>
                              <a href={`mailto:${viewingStudent.email}`} style={{ color: '#0284c7', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                                <Mail size={14} />
                                <span>{viewingStudent.email}</span>
                              </a>
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Contact / Phone</span>
                            <span className="data-item-value">
                              {viewingStudent.phone_number ? (
                                <a href={`tel:${viewingStudent.phone_number}`} style={{ color: '#0f172a', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                                  <Phone size={14} style={{ color: '#16a34a' }} />
                                  <span>{viewingStudent.phone_number}</span>
                                </a>
                              ) : (
                                <span style={{ color: '#94a3b8' }}>Not Provided</span>
                              )}
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Password</span>
                            <span className="data-item-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span
                                className="font-mono"
                                style={{
                                  background: '#f8fafc',
                                  padding: '0.2rem 0.55rem',
                                  borderRadius: '6px',
                                  border: '1px solid #e2e8f0',
                                  fontSize: '0.88rem',
                                  letterSpacing: showViewingPassword ? '0.02em' : '0.15em',
                                  color: '#0f172a',
                                  fontWeight: 600,
                                }}
                              >
                                {showViewingPassword ? (viewingStudent.plain_password || '••••••••') : '••••••••'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setShowViewingPassword((prev) => !prev)}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                  padding: '4px',
                                  color: '#64748b',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderRadius: '4px',
                                }}
                                title={showViewingPassword ? 'Hide password' : 'Show password'}
                              >
                                {showViewingPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </span>
                          </div>

                          <div className="fullpage-data-item">
                            <span className="data-item-label">Registration Date</span>
                            <span className="data-item-value">
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#475569' }}>
                                <Clock size={14} />
                                <span>{viewingStudent.date_joined ? new Date(viewingStudent.date_joined).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</span>
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 3rd Card: Parents & Guardians (only if present) */}
                      {(viewingStudent.father_name || viewingStudent.mother_name) && (
                        <div className="fullpage-card">
                          <div className="fullpage-card-header">
                            <div className="card-header-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                              <Users size={20} />
                            </div>
                            <div>
                              <h3>Parents / Guardians Information</h3>
                              <p>Official family contact and emergency communication records</p>
                            </div>
                          </div>

                          <div className="fullpage-data-list">
                            {viewingStudent.father_name && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Father's Name</span>
                                <span className="data-item-value font-semibold">{viewingStudent.father_name}</span>
                              </div>
                            )}
                            {viewingStudent.father_email && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Father's Email</span>
                                <span className="data-item-value">
                                  <a href={`mailto:${viewingStudent.father_email}`} style={{ color: '#0284c7', textDecoration: 'none' }}>
                                    {viewingStudent.father_email}
                                  </a>
                                </span>
                              </div>
                            )}
                            {viewingStudent.father_phone && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Father's Phone</span>
                                <span className="data-item-value font-semibold">{viewingStudent.father_phone}</span>
                              </div>
                            )}
                            {viewingStudent.mother_name && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Mother's Name</span>
                                <span className="data-item-value font-semibold">{viewingStudent.mother_name}</span>
                              </div>
                            )}
                            {viewingStudent.mother_email && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Mother's Email</span>
                                <span className="data-item-value">
                                  <a href={`mailto:${viewingStudent.mother_email}`} style={{ color: '#0284c7', textDecoration: 'none' }}>
                                    {viewingStudent.mother_email}
                                  </a>
                                </span>
                              </div>
                            )}
                            {viewingStudent.mother_phone && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Mother's Phone</span>
                                <span className="data-item-value font-semibold">{viewingStudent.mother_phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 4th Card: Documents (only if present) */}
                      {(viewingStudent.doc_10th_marksheet || viewingStudent.doc_12th_marksheet || viewingStudent.doc_aadhar_card || viewingStudent.doc_tc_migration || viewingStudent.doc_signature) && (
                        <div className="fullpage-card">
                          <div className="fullpage-card-header">
                            <div className="card-header-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                              <FileText size={20} />
                            </div>
                            <div>
                              <h3>Uploaded Documents</h3>
                              <p>Official records, marksheets, identity certificates, and signatures</p>
                            </div>
                          </div>

                          <div className="fullpage-data-list">
                            {viewingStudent.doc_10th_marksheet && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">10th Marksheet</span>
                                <span className="data-item-value">
                                  <button
                                    type="button"
                                    onClick={() => handleViewDocument(viewingStudent.doc_10th_marksheet, `${viewingStudent.first_name || 'Student'} - 10th Marksheet`)}
                                    className="btn-doc-view"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                                  >
                                    <Eye size={13} />
                                    <span>View 10th Marksheet</span>
                                  </button>
                                </span>
                              </div>
                            )}
                            {viewingStudent.doc_12th_marksheet && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">12th Marksheet</span>
                                <span className="data-item-value">
                                  <button
                                    type="button"
                                    onClick={() => handleViewDocument(viewingStudent.doc_12th_marksheet, `${viewingStudent.first_name || 'Student'} - 12th Marksheet`)}
                                    className="btn-doc-view"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                                  >
                                    <Eye size={13} />
                                    <span>View 12th Marksheet</span>
                                  </button>
                                </span>
                              </div>
                            )}
                            {viewingStudent.doc_aadhar_card && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Aadhar Card</span>
                                <span className="data-item-value">
                                  <button
                                    type="button"
                                    onClick={() => handleViewDocument(viewingStudent.doc_aadhar_card, `${viewingStudent.first_name || 'Student'} - Aadhar Card`)}
                                    className="btn-doc-view"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                                  >
                                    <Eye size={13} />
                                    <span>View Aadhar Card</span>
                                  </button>
                                </span>
                              </div>
                            )}
                            {viewingStudent.doc_tc_migration && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">TC / Migration</span>
                                <span className="data-item-value">
                                  <button
                                    type="button"
                                    onClick={() => handleViewDocument(viewingStudent.doc_tc_migration, `${viewingStudent.first_name || 'Student'} - TC / Migration`)}
                                    className="btn-doc-view"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                                  >
                                    <Eye size={13} />
                                    <span>View TC</span>
                                  </button>
                                </span>
                              </div>
                            )}
                            {viewingStudent.doc_signature && (
                              <div className="fullpage-data-item">
                                <span className="data-item-label">Signature</span>
                                <span className="data-item-value">
                                  <button
                                    type="button"
                                    onClick={() => handleViewDocument(viewingStudent.doc_signature, `${viewingStudent.first_name || 'Student'} - Signature`)}
                                    className="btn-doc-view"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                                  >
                                    <Eye size={13} />
                                    <span>View Signature</span>
                                  </button>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Active Exams for this Student Card */}
                    <div className="fullpage-card" style={{ marginTop: '1.25rem' }}>
                      <div className="fullpage-card-header">
                        <div className="card-header-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                          <Award size={20} />
                        </div>
                        <div>
                          <h3>Active Examinations Eligible for this Student</h3>
                          <p>Standardized assessments targeted for {viewingStudent.year_semester || 'All Years'}</p>
                        </div>
                      </div>

                      <div className="fullpage-exams-preview">
                        {(() => {
                          const studentYear = (viewingStudent.year_semester || '').toLowerCase();
                          const studentYearBase = studentYear.split('(')[0].trim();

                          const matchedExams = adminExams.filter((exam) => {
                            if (exam.is_active === false) return false;
                            if (Array.isArray(exam.excluded_student_ids) && exam.excluded_student_ids.includes(viewingStudent.id)) {
                              return false;
                            }
                            if (exam.selection_mode === 'SPECIFIC_STUDENTS') {
                              return Array.isArray(exam.eligible_student_ids) && exam.eligible_student_ids.includes(viewingStudent.id);
                            }
                            const yearsArr = Array.isArray(exam.target_years) && exam.target_years.length > 0
                              ? exam.target_years.map((y) => y.toLowerCase())
                              : [];
                            if (yearsArr.length > 0) {
                              if (yearsArr.some((y) => y.includes('all'))) return true;
                              if (!studentYearBase) return true;
                              return yearsArr.some((y) => y.includes(studentYearBase) || studentYearBase.includes(y.split('(')[0].trim()));
                            }
                            const targetYear = (exam.target_year || '').trim().toLowerCase();
                            if (!targetYear || targetYear === 'all' || targetYear === 'all years' || targetYear === 'all semesters') {
                              return true;
                            }
                            if (!studentYearBase) return true;
                            return targetYear.includes(studentYearBase) || studentYearBase.includes(targetYear.split('(')[0].trim());
                          });

                          if (matchedExams.length === 0) {
                            return (
                              <div style={{ padding: '1.75rem', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
                                No specific active examinations currently published for {viewingStudent.year_semester || 'this student'}.
                              </div>
                            );
                          }

                          return (
                            <div className="fullpage-exams-grid">
                              {matchedExams.map((exam) => (
                                <div key={exam.id} className="exam-card card-admin-accent" style={{ background: '#ffffff', margin: 0 }}>
                                  <div className="exam-card-top">
                                    <span className="subject-pill admin-subject">{exam.subject}</span>
                                    <span className="active-status-badge">● Active</span>
                                  </div>
                                  <h4>{exam.title}</h4>
                                  <p className="exam-description" style={{ fontSize: '0.85rem' }}>{exam.description || 'Standardized college examination'}</p>
                                  <div className="exam-footer">
                                    <div className="marks-info">
                                      <span>Duration: {exam.duration_minutes}m</span>
                                      <span>Marks: {exam.total_marks}</span>
                                    </div>
                                    <span className="created-by-tag">By {exam.created_by_name}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Footer Actions Bar */}
                    <div className="fullpage-footer-bar" style={{ justifyContent: 'flex-end' }}>
                      <div className="fullpage-footer-actions" style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                          type="button"
                          onClick={() => openEditStudentModal(viewingStudent)}
                          className="btn-action-edit"
                          style={{ padding: '0.65rem 1.25rem', fontSize: '0.9rem' }}
                        >
                          <Edit3 size={16} />
                          <span>Edit Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentToDelete(viewingStudent)}
                          className="btn-action-delete"
                          style={{ padding: '0.65rem 1.25rem', fontSize: '0.9rem' }}
                        >
                          <Trash2 size={16} />
                          <span>Remove Student</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="students-management-section">
                    {/* College Search, Year Filter Toolbar */}
                    <div className="students-filters-toolbar college-filters-toolbar">
                      <div className="filter-search-year-row">
                        {/* Left: Wider, Darker Search Box */}
                        <div className="students-search-box dark-search-box">
                          <Search size={16} className="search-icon dark-search-icon" />
                          <input
                            type="text"
                            placeholder="Search student by name, roll no, email, branch..."
                            value={studentSearchTerm}
                            onChange={(e) => setStudentSearchTerm(e.target.value)}
                            className="students-search-input dark-search-input"
                          />
                          {studentSearchTerm && (
                            <button
                              type="button"
                              onClick={() => setStudentSearchTerm('')}
                              className="search-clear-btn"
                              title="Clear search"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>

                        {/* Right: Year Select Dropdown & Dynamic Refresh Button */}
                        <div className="filter-right-cluster">
                          <div className="year-select-filter-box">
                            <Filter size={14} className="filter-select-icon" />
                            <select
                              value={selectedYearFilter}
                              onChange={(e) => {
                                setSelectedYearFilter(e.target.value);
                                setSelectedSectionFilter('ALL');
                                setIsAddingSectionInline(false);
                              }}
                              className="filter-year-dropdown-select"
                              aria-label="Filter by Academic Year"
                            >
                              <option value="ALL">All Years</option>
                              <option value="1st Year">1st Year</option>
                              <option value="2nd Year">2nd Year</option>
                              <option value="3rd Year">3rd Year</option>
                              <option value="4th Year">4th Year</option>
                            </select>
                            <ChevronDown size={15} className="year-select-chevron" />
                          </div>

                          <button
                            type="button"
                            onClick={() => fetchAdminStudents(true)}
                            className={`btn-refresh-students ${isRefreshingStudents ? 'btn-refreshing' : ''}`}
                            title="Refresh student list from database"
                            aria-label="Refresh student list"
                            disabled={isRefreshingStudents}
                          >
                            <RefreshCw size={17} className={isRefreshingStudents ? 'spin' : ''} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Feedback Alert Banner */}
                    {studentManagementMsg.text && (
                      <div className={`auth-alert ${studentManagementMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                        {studentManagementMsg.type === 'error' ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
                        <span>{studentManagementMsg.text}</span>
                      </div>
                    )}

                    {/* Table Container */}
                    <div className="students-table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Roll No.</th>
                            <th>Year</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const filtered = adminStudents.filter((std) => {
                              if (studentSearchTerm.trim()) {
                                const term = studentSearchTerm.toLowerCase();
                                const matchText =
                                  (std.username && std.username.toLowerCase().includes(term)) ||
                                  (std.email && std.email.toLowerCase().includes(term)) ||
                                  (std.phone_number && std.phone_number.toLowerCase().includes(term)) ||
                                  (std.first_name && std.first_name.toLowerCase().includes(term)) ||
                                  (std.last_name && std.last_name.toLowerCase().includes(term)) ||
                                  (std.enrollment_no && std.enrollment_no.toLowerCase().includes(term)) ||
                                  (std.course && std.course.toLowerCase().includes(term)) ||
                                  (std.branch && std.branch.toLowerCase().includes(term)) ||
                                  (std.year_semester && std.year_semester.toLowerCase().includes(term)) ||
                                  (std.student_class && std.student_class.toLowerCase().includes(term)) ||
                                  (std.section && std.section.toLowerCase().includes(term));
                                if (!matchText) return false;
                              }
                              if (selectedYearFilter !== 'ALL') {
                                const prefix = selectedYearFilter.split(' ')[0].toLowerCase();
                                const stdYear = (std.year_semester || '').toLowerCase();
                                const stdClass = (std.student_class || '').toLowerCase();
                                if (!stdYear.includes(prefix) && !stdClass.includes(prefix)) {
                                  return false;
                                }
                              }
                              return true;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                                    No registered college students found {selectedYearFilter === 'ALL' ? 'for the search query' : `in ${selectedYearFilter}`}.
                                  </td>
                                </tr>
                              );
                            }

                            const sortedFiltered = [...filtered].sort((a, b) => {
                              const nameA = (a.first_name || a.last_name ? `${a.first_name || ''} ${a.last_name || ''}`.trim() : a.username || '').toLowerCase();
                              const nameB = (b.first_name || b.last_name ? `${b.first_name || ''} ${b.last_name || ''}`.trim() : b.username || '').toLowerCase();
                              return nameA.localeCompare(nameB);
                            });

                            return sortedFiltered.map((std) => {
                              const initials = getUserInitials(std);
                              const portalId = getStudentPortalId(std, adminStudents);

                              return (
                                <tr key={std.id}>
                                  <td className="font-mono font-semibold" style={{ color: '#0284c7' }}>{portalId}</td>
                                  <td>
                                    <div className="student-user-cell">
                                      <div className="student-table-avatar">
                                        {std.photo ? (
                                          <img src={std.photo} alt={std.username} className="student-table-avatar-img" />
                                        ) : (
                                          <span>{initials}</span>
                                        )}
                                      </div>
                                      <div className="student-info-col">
                                        <strong style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
                                          {std.first_name || std.last_name ? `${std.first_name || ''} ${std.last_name || ''}`.trim() : std.username}
                                        </strong>
                                      </div>
                                    </div>
                                  </td>
                                  <td>
                                    <span className="student-enrollment-badge">
                                      {std.enrollment_no || '—'}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="class-section-badge-group">
                                      <span className="student-year-badge">{std.year_semester || '1st Year'}</span>
                                      {std.section && <span className="student-section-badge">{std.section}</span>}
                                    </div>
                                  </td>
                                  <td>
                                    {std.phone_number ? (
                                      <span style={{ fontWeight: 600, color: '#334155' }}>📞 {std.phone_number}</span>
                                    ) : (
                                      <span style={{ color: '#94a3b8' }}>—</span>
                                    )}
                                  </td>
                                  <td style={{ color: '#334155', fontWeight: 500 }}>{std.email}</td>
                                  <td>
                                    {std.is_active === false ? (
                                      <button
                                        type="button"
                                        onClick={() => handleToggleStudentStatus(std)}
                                        disabled={isTogglingStatus}
                                        style={{
                                          background: '#fee2e2',
                                          color: '#dc2626',
                                          border: '1px solid #fca5a5',
                                          padding: '0.25rem 0.65rem',
                                          borderRadius: '6px',
                                          fontSize: '0.78rem',
                                          fontWeight: 700,
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '0.35rem',
                                          transition: 'all 0.15s ease'
                                        }}
                                        title="Click to Activate student account"
                                      >
                                        <Ban size={12} />
                                        <span>Deactivated</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleToggleStudentStatus(std)}
                                        disabled={isTogglingStatus}
                                        style={{
                                          background: '#ecfdf5',
                                          color: '#059669',
                                          border: '1px solid #a7f3d0',
                                          padding: '0.25rem 0.65rem',
                                          borderRadius: '6px',
                                          fontSize: '0.78rem',
                                          fontWeight: 700,
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '0.35rem',
                                          transition: 'all 0.15s ease'
                                        }}
                                        title="Click to Deactivate student account"
                                      >
                                        <CheckCircle2 size={12} />
                                        <span>Active</span>
                                      </button>
                                    )}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', justifyContent: 'flex-end' }}>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigateTo(`/admin/students/${std.id}`);
                                          setViewingStudent(std);
                                          fetchSingleStudent(std.id);
                                        }}
                                        className="btn-action-view-more"
                                        title={`View details of ${std.username}`}
                                      >
                                        <Eye size={13} />
                                        <span>View More</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setStudentToDelete(std)}
                                        className="btn-action-delete"
                                        style={{ padding: '0.35rem 0.55rem' }}
                                        title={`Permanently remove ${std.email}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              )}

              {/* ADMIN TAB 4: Security */}
              {adminTab === 'security' && (
                <div className="security-panel-box">
                  <div className="panel-title">
                    <ShieldCheck size={20} className="text-indigo" />
                    <h3>Active Administrator JWT Token</h3>
                  </div>
                  <p className="panel-desc">
                    This cryptographic JWT Bearer token contains `role: ADMIN` and `is_staff: true` claims.
                  </p>
                  <div className="raw-token-box">
                    <code>{session.access}</code>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ADMIN LOGIN CARD (When opening http://localhost:5173/admin) */
            <div className="auth-card-container admin-auth-container">
              <div className="portal-white-card card-border-admin">
                <div className="portal-card-header">
                  <h2>Admin Login</h2>
                  <p className="portal-subtitle">
                    Enter your credentials to continue.
                  </p>
                </div>

                {/* Error & Success Banners */}
                {errorMessage && (
                  <div className="auth-alert alert-error">
                    <AlertTriangle size={17} />
                    <span>{errorMessage}</span>
                  </div>
                )}
                {successMessage && (
                  <div className="auth-alert alert-success">
                    <CheckCircle2 size={17} />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Admin Login Form */}
                <form onSubmit={handleAdminLogin} className="portal-form">
                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-icon-wrapper">
                      <Mail size={16} className="field-icon" />
                      <input
                        type="text"
                        name="username"
                        value={adminForm.username}
                        onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <div className="input-icon-wrapper">
                      <Lock size={16} className="field-icon" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={adminForm.password}
                        onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="password-toggle-btn"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="login-options-row">
                    <label className="keep-signed-in-label">
                      <input
                        type="checkbox"
                        checked={keepMeLoggedIn}
                        onChange={(e) => setKeepMeLoggedIn(e.target.checked)}
                        className="custom-checkbox"
                      />
                      <span>Keep me signed in</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => openForgotModalWithEmail(adminForm.username || '')}
                      className="forgot-password-link"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="portal-submit-btn btn-grad-student"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw size={18} className="spin" />
                        <span>Verifying Admin...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Admin Portal</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )
        ) : (
          /* ======================================================== */
          /* SCENARIO B: ROUTE IS / (STUDENT PORTAL)                  */
          /* ======================================================== */
          (!session || session?.user?.role !== 'STUDENT') ? (
            /* STUDENT LOGIN */
            <div className="auth-card-container student-auth-container">
              <div className="portal-white-card">
                <div className="portal-card-header">
                  <h2>Student Login</h2>
                  <p className="portal-subtitle">
                    Enter your credentials to access your examination portal.
                  </p>
                </div>

                {errorMessage && (
                  <div className="auth-alert alert-error">
                    <AlertTriangle size={17} />
                    <span>{errorMessage}</span>
                  </div>
                )}
                {successMessage && (
                  <div className="auth-alert alert-success">
                    <CheckCircle2 size={17} />
                    <span>{successMessage}</span>
                  </div>
                )}

                <form onSubmit={handleStudentLogin} className="portal-form">
                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-icon-wrapper">
                      <Mail size={16} className="field-icon" />
                      <input
                        type="email"
                        name="email"
                        value={studentForm.email}
                        onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <div className="input-icon-wrapper">
                      <Lock size={16} className="field-icon" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={studentForm.password}
                        onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="password-toggle-btn"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="login-options-row">
                    <label className="keep-signed-in-label">
                      <input
                        type="checkbox"
                        checked={keepMeLoggedIn}
                        onChange={(e) => setKeepMeLoggedIn(e.target.checked)}
                        className="custom-checkbox"
                      />
                      <span>Keep me signed in</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => openForgotModalWithEmail(studentForm.email || '')}
                      className="forgot-password-link"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="portal-submit-btn btn-grad-student"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw size={18} className="spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Student Portal</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* STUDENT DASHBOARD (FACE PREP / POORNIMA UNIVERSITY PORTAL) */
            <div className="faceprep-student-layout">
              {/* Left Sidebar */}
              <aside className="faceprep-student-sidebar">
                <div className="faceprep-sidebar-top-card">
                  {/* Assessments Nav Group */}
                  <div className="faceprep-nav-group">
                    <div
                      className="faceprep-nav-header"
                      onClick={() => setIsAssessmentsOpen((prev) => !prev)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setIsAssessmentsOpen((prev) => !prev);
                        }
                      }}
                      title={isAssessmentsOpen ? 'Click to hide options' : 'Click to show options'}
                    >
                      <ChevronDown
                        size={16}
                        className={`text-coral faceprep-chevron-icon ${isAssessmentsOpen ? 'open' : 'closed'}`}
                      />
                      <ClipboardList size={17} className="text-coral" />
                      <span>Assessments</span>
                    </div>

                    {isAssessmentsOpen && (
                      <div className="faceprep-subnav-list">
                        <button
                          onClick={() => setStudentSubTab('active')}
                          className={`faceprep-subnav-btn ${studentSubTab === 'active' ? 'subnav-active' : ''}`}
                        >
                          <span>Active</span>
                        </button>
                        <button
                          onClick={() => setStudentSubTab('completed')}
                          className={`faceprep-subnav-btn ${studentSubTab === 'completed' ? 'subnav-active' : ''}`}
                        >
                          <span>Completed</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Sidebar Action Cards */}
                <div className="faceprep-sidebar-bottom-actions">
                  <button onClick={() => setShowProfileModal(true)} className="faceprep-action-btn btn-profile">
                    <UserIcon size={17} className="text-coral" />
                    <span>Profile</span>
                  </button>
                  <button onClick={handleLogout} className="faceprep-action-btn btn-logout">
                    <LogOut size={17} className="text-coral" />
                    <span>Logout</span>
                  </button>
                </div>
              </aside>

              {/* Right Main Content */}
              <section className="faceprep-main-area">
                <div className="faceprep-content-top-row">
                  <h2>{studentSubTab === 'active' ? 'My Assessments' : 'Completed Assessments'}</h2>
                  <button
                    onClick={fetchStudentDashboard}
                    disabled={isRefreshingStudent}
                    className="faceprep-refresh-btn"
                    title="Refresh Assessments"
                    aria-label="Refresh Assessments"
                  >
                    <RefreshCw size={17} className={isRefreshingStudent ? 'spin' : ''} />
                  </button>
                </div>

                {/* Error Banner from Exam Start */}
                {examRunnerError && (
                  <div className="notification-banner alert-danger" style={{ marginBottom: '0.9rem' }}>
                    <AlertTriangle size={18} />
                    <span style={{ flex: 1 }}>{examRunnerError}</span>
                    <button
                      type="button"
                      onClick={() => setExamRunnerError('')}
                      style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: '2px' }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                {/* Search assessments input */}
                <div className="faceprep-search-wrapper">
                  <input
                    type="text"
                    placeholder="Search assessments..."
                    value={assessmentSearchQuery}
                    onChange={(e) => setAssessmentSearchQuery(e.target.value)}
                    className="faceprep-search-input"
                  />
                </div>

                {/* Active Assessments Tab */}
                {studentSubTab === 'active' && (
                  (studentData?.available_exams || []).filter((exam) => {
                    if (!assessmentSearchQuery.trim()) return true;
                    const q = assessmentSearchQuery.toLowerCase();
                    return (
                      (exam.title && exam.title.toLowerCase().includes(q)) ||
                      (exam.subject && exam.subject.toLowerCase().includes(q)) ||
                      (exam.description && exam.description.toLowerCase().includes(q))
                    );
                  }).length === 0 ? (
                    <div className="faceprep-empty-dashed-box">
                      <p>No active assessments available</p>
                    </div>
                  ) : (
                    <div className="faceprep-assessments-grid">
                      {(studentData?.available_exams || [])
                        .filter((exam) => {
                          if (!assessmentSearchQuery.trim()) return true;
                          const q = assessmentSearchQuery.toLowerCase();
                          return (
                            (exam.title && exam.title.toLowerCase().includes(q)) ||
                            (exam.subject && exam.subject.toLowerCase().includes(q)) ||
                            (exam.description && exam.description.toLowerCase().includes(q))
                          );
                        })
                        .map((exam) => {
                          const isLockedCompleted = Boolean(exam.already_attempted && !exam.allow_reattempt);
                          return (
                            <div key={exam.id} className="faceprep-exam-card">
                              <div className="faceprep-exam-card-header">
                                <div className="exam-card-badges-left">
                                  <span className="faceprep-subject-pill">{exam.subject}</span>
                                  {exam.exam_type && (
                                    <span className="exam-type-chip">{exam.exam_type}</span>
                                  )}
                                </div>
                                <span className="faceprep-active-status">
                                  {isLockedCompleted ? '✓ Submitted' : '● Active'}
                                </span>
                              </div>
                              <h3>{exam.title}</h3>
                              <p className="faceprep-exam-desc">{exam.description || 'Standard proctored evaluation.'}</p>
                              {formatExamSchedule(exam) && (
                                <div className="exam-schedule-pill">
                                  <Clock size={12} />
                                  <span>{formatExamSchedule(exam)}</span>
                                </div>
                              )}
                              <div className="faceprep-exam-card-footer">
                                <div className="faceprep-card-marks-info">
                                  <span>Duration: {exam.duration_minutes}m • Qs: {exam.questions_count ?? 0}</span>
                                  <span>
                                    Marks: {exam.total_marks} • {exam.negative_marking ? `-${exam.negative_marks_per_wrong}/wrong` : 'No -ve'}
                                  </span>
                                  {exam.created_by_name && (
                                    <span className="student-card-author">By {exam.created_by_name}</span>
                                  )}
                                </div>
                                {isLockedCompleted ? (
                                  <button
                                    type="button"
                                    className="faceprep-start-btn btn-locked-completed"
                                    onClick={() => handleOpenExamInstructions(exam)}
                                  >
                                    <CheckCircle2 size={14} />
                                    <span>View Score ({exam.last_result?.score ?? 0}/{exam.total_marks})</span>
                                  </button>
                                ) : exam.schedule_status === 'UPCOMING' ? (
                                  <button
                                    type="button"
                                    className="faceprep-start-btn btn-schedule-locked"
                                    onClick={() => handleOpenExamInstructions(exam)}
                                  >
                                    <Clock size={14} />
                                    <span>Scheduled</span>
                                  </button>
                                ) : exam.schedule_status === 'ENDED' ? (
                                  <button
                                    type="button"
                                    className="faceprep-start-btn btn-schedule-ended"
                                    onClick={() => handleOpenExamInstructions(exam)}
                                  >
                                    <Ban size={14} />
                                    <span>Window Closed</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={examStartLoadingId === exam.id}
                                    className="faceprep-start-btn"
                                    onClick={() => handleOpenExamInstructions(exam)}
                                  >
                                    <span>{examStartLoadingId === exam.id ? 'Loading...' : 'Start Exam'}</span>
                                    <ArrowRight size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )
                )}

                {/* Completed Assessments Tab */}
                {studentSubTab === 'completed' && (
                  (studentData?.past_results || []).filter((res) => {
                    if (!assessmentSearchQuery.trim()) return true;
                    const q = assessmentSearchQuery.toLowerCase();
                    return (
                      (res.exam_title && res.exam_title.toLowerCase().includes(q)) ||
                      (res.exam_subject && res.exam_subject.toLowerCase().includes(q))
                    );
                  }).length === 0 ? (
                    <div className="faceprep-empty-dashed-box">
                      <p>No completed assessments available</p>
                    </div>
                  ) : (
                    <div className="faceprep-assessments-grid">
                      {(studentData?.past_results || [])
                        .filter((res) => {
                          if (!assessmentSearchQuery.trim()) return true;
                          const q = assessmentSearchQuery.toLowerCase();
                          return (
                            (res.exam_title && res.exam_title.toLowerCase().includes(q)) ||
                            (res.exam_subject && res.exam_subject.toLowerCase().includes(q))
                          );
                        })
                        .map((res) => (
                          <div key={res.id} className="faceprep-exam-card card-completed-result">
                            <div className="faceprep-exam-card-header">
                              <span className="faceprep-subject-pill">{res.exam_subject}</span>
                              <span className={`status-pill ${res.passed ? 'pass-pill' : 'fail-pill'}`}>
                                {res.passed ? 'PASSED' : 'FAILED'}
                              </span>
                            </div>
                            <h3>{res.exam_title}</h3>
                            <div className="faceprep-score-callout">
                              <span className="score-num">{res.score}</span>
                              <span className="score-total">/ {res.total_marks} Marks</span>
                              <span className="score-percent">
                                ({Math.round((res.score / (res.total_marks || 1)) * 100)}%)
                              </span>
                            </div>
                            {(res.correct_count > 0 || res.wrong_count > 0 || res.unanswered_count > 0) && (
                              <div className="result-breakdown-mini">
                                <span className="rb-correct">✓ {res.correct_count} Correct</span>
                                <span className="rb-wrong">✕ {res.wrong_count} Wrong</span>
                                <span className="rb-skip">○ {res.unanswered_count} Skipped</span>
                              </div>
                            )}
                            <div className="faceprep-exam-card-footer">
                              <span className="completed-time">
                                {new Date(res.completed_at).toLocaleDateString()}
                                {res.submission_reason === 'WINDOW_SWITCH'
                                  ? ' • Auto-Submitted (Window Switch)'
                                  : res.submission_reason === 'TIME_UP'
                                  ? ' • Auto-Submitted (Time Up)'
                                  : ''}
                              </span>
                              {res.retest_requested ? (
                                <span className="retest-requested-badge">Re-Test Requested</span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isRequestingRetest}
                                  onClick={() => handleStudentRequestRetest(res.exam_id, 'Submitted accidentally / requested re-test')}
                                  className="exam-card-btn btn-exam-edit"
                                  title="Request Admin for a Re-Test"
                                >
                                  <RefreshCw size={12} />
                                  <span>Request Re-Test</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  )
                )}
              </section>
            </div>
          )
        )}
      </main>

      {/* STUDENT EXAM RUNNER FULL-SCREEN OVERLAY (INSTRUCTIONS -> LIVE EXAM -> INSTANT RESULT) */}
      {session?.user?.role === 'STUDENT' && studentExamPhase !== 'idle' && activeExamPaper && (
        <div
          className="student-exam-runner-overlay"
          onContextMenu={(e) => {
            if (studentExamPhase === 'running') e.preventDefault();
          }}
        >
          {/* PHASE 1: INSTRUCTIONS SCREEN */}
          {studentExamPhase === 'instructions' && (
            <div className="exam-runner-instructions-shell">
              <div className="exam-instructions-card">
                <div className="exam-instr-header">
                  <div className="exam-card-badges-left">
                    <span className="subject-pill admin-subject">{activeExamPaper.subject}</span>
                    {activeExamPaper.exam_type && (
                      <span className="exam-type-chip">{activeExamPaper.exam_type}</span>
                    )}
                  </div>
                  <span className="created-by-tag">By {activeExamPaper.created_by_name}</span>
                </div>

                <h2>{activeExamPaper.title}</h2>
                {activeExamPaper.description && (
                  <p className="exam-instr-desc">{activeExamPaper.description}</p>
                )}
                {formatExamSchedule(activeExamPaper) && (
                  <div className="exam-schedule-pill" style={{ alignSelf: 'flex-start' }}>
                    <Clock size={14} />
                    <span>Scheduled Window: {formatExamSchedule(activeExamPaper)}</span>
                  </div>
                )}

                {/* Key Paper Stats Grid */}
                <div className="exam-instr-stats-grid">
                  <div className="instr-stat-item">
                    <span className="instr-stat-label">Total Questions</span>
                    <strong className="instr-stat-val">
                      {activeExamPaper.questions?.length ?? activeExamPaper.questions_count ?? 0} Questions
                    </strong>
                  </div>
                  <div className="instr-stat-item">
                    <span className="instr-stat-label">Duration</span>
                    <strong className="instr-stat-val">{activeExamPaper.duration_minutes} Minutes</strong>
                  </div>
                  <div className="instr-stat-item">
                    <span className="instr-stat-label">Total / Passing Marks</span>
                    <strong className="instr-stat-val">
                      {activeExamPaper.total_marks} / {activeExamPaper.passing_marks}
                    </strong>
                  </div>
                  <div className={`instr-stat-item ${activeExamPaper.negative_marking ? 'stat-neg-warn' : 'stat-neg-safe'}`}>
                    <span className="instr-stat-label">Negative Marking</span>
                    <strong className="instr-stat-val">
                      {activeExamPaper.negative_marking
                        ? `Yes (-${activeExamPaper.negative_marks_per_wrong} / wrong)`
                        : 'No Negative Marking'}
                    </strong>
                  </div>
                </div>

                {/* Strict Proctoring & Auto-Submit Rules */}
                <div className="exam-proctor-warning-box">
                  <div className="proctor-warning-title">
                    <ShieldCheck size={18} />
                    <span>Important Examination & Auto-Submit Rules</span>
                  </div>
                  <ul>
                    <li>
                      <strong>Attempt Policy:</strong>{' '}
                      {activeExamPaper.allow_reattempt
                        ? 'Multiple attempts are allowed for this practice test.'
                        : 'You can attempt this exam ONLY ONCE. Once submitted, you cannot start it again.'}
                    </li>
                    <li>
                      <strong>Timer Auto-Submit:</strong> Exam timer runs continuously for {activeExamPaper.duration_minutes} minutes and auto-submits immediately when time reaches 00:00.
                    </li>
                    <li>
                      <strong>Window / Tab Switch Warning:</strong>{' '}
                      {activeExamPaper.auto_submit_on_tab_switch !== false
                        ? 'Switching desktop windows, changing browser tabs, or minimizing the screen will IMMEDIATELY auto-submit your exam!'
                        : 'Tab switching monitoring is relaxed for this assessment.'}
                    </li>
                    <li>
                      <strong>Instant Result:</strong> Your obtained marks, pass/fail status, and answer breakdown will be shown right after submission.
                    </li>
                  </ul>
                </div>

                {/* Teacher's Custom Instructions */}
                {activeExamPaper.instructions && (
                  <div className="exam-teacher-instructions-box">
                    <h4>Instructions from Teacher</h4>
                    <pre>{activeExamPaper.instructions}</pre>
                  </div>
                )}

                <label className="exam-agree-checkbox-row">
                  <input
                    type="checkbox"
                    checked={instructionsAgreed}
                    onChange={(e) => setInstructionsAgreed(e.target.checked)}
                  />
                  <span>
                    I have read all instructions, marking criteria ({activeExamPaper.negative_marking ? `Negative Marking: -${activeExamPaper.negative_marks_per_wrong}` : 'No Negative Marking'}), and agree to auto-submit rules.
                  </span>
                </label>

                <div className="exam-instr-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentExamPhase('idle');
                      setActiveExamPaper(null);
                    }}
                    className="btn-admission-cancel"
                  >
                    <ArrowLeft size={15} />
                    <span>Back to Assessments</span>
                  </button>
                  <button
                    type="button"
                    disabled={!instructionsAgreed}
                    onClick={handleBeginLiveExam}
                    className="portal-submit-btn btn-grad-admin btn-start-live-exam"
                  >
                    <span>Start Exam Now</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 2: LIVE PROCTORED EXAM WORKSPACE */}
          {studentExamPhase === 'running' && (() => {
            const questions = activeExamPaper.questions || [];
            const currentQ = questions[currentQuestionIdx];
            const answeredCount = questions.filter((q) => {
              const val = examAnswers[q.id];
              return val !== undefined && val !== null && String(val).trim() !== '';
            }).length;
            const isLowTime = examRemainingSeconds <= 300;

            return (
              <div className="live-exam-shell">
                {/* Sticky Top Bar */}
                <header className="live-exam-topbar">
                  <div className="live-exam-title-group">
                    <span className="subject-pill admin-subject">{activeExamPaper.subject}</span>
                    <h3>{activeExamPaper.title}</h3>
                    {activeExamPaper.auto_submit_on_tab_switch !== false && (
                      <span className="proctor-live-pill">
                        <Shield size={12} /> Window Switch = Auto-Submit
                      </span>
                    )}
                  </div>

                  <div className="live-exam-topbar-right">
                    <span className="live-progress-badge">
                      Answered: {answeredCount} / {questions.length}
                    </span>
                    <div className={`live-timer-pill ${isLowTime ? 'timer-danger' : ''}`}>
                      <Clock size={16} />
                      <span>{formatExamTimer(examRemainingSeconds)}</span>
                    </div>
                    <button
                      type="button"
                      disabled={isSubmittingExam}
                      onClick={() => setShowSubmitConfirmModal(true)}
                      className="btn-submit-live-exam"
                    >
                      {isSubmittingExam ? 'Submitting...' : 'Submit Exam'}
                    </button>
                  </div>
                </header>

                {/* Main Split Workspace: Question Card + Question Palette */}
                <div className="live-exam-workspace">
                  <div className="live-question-panel">
                    {currentQ && (
                      <div className="live-question-card">
                        <div className="live-question-meta-top">
                          <span className="question-number-badge">
                            Question {currentQuestionIdx + 1} of {questions.length}
                          </span>
                          <div className="live-q-marks-tags">
                            <span className="q-mark-pos">+{currentQ.marks} Marks</span>
                            {activeExamPaper.negative_marking && (
                              <span className="q-mark-neg">-{activeExamPaper.negative_marks_per_wrong} Wrong</span>
                            )}
                          </div>
                        </div>

                        <div className="live-question-prompt">
                          {currentQ.question_text}
                        </div>

                        {/* MCQ Options */}
                        {currentQ.question_type === 'MCQ' && (
                          <div className="live-options-list">
                            {(currentQ.options || []).map((opt, oIdx) => {
                              const selected = String(examAnswers[currentQ.id] ?? '') === String(oIdx);
                              const letter = String.fromCharCode(65 + oIdx);
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => setStudentExamAnswer(currentQ.id, String(oIdx))}
                                  className={`live-option-btn ${selected ? 'option-selected' : ''}`}
                                >
                                  <span className="live-opt-letter">{letter}</span>
                                  <span className="live-opt-text">{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* True / False */}
                        {currentQ.question_type === 'TRUE_FALSE' && (
                          <div className="live-options-list">
                            {['True', 'False'].map((tfVal) => {
                              const selected = String(examAnswers[currentQ.id] ?? '') === tfVal;
                              return (
                                <button
                                  key={tfVal}
                                  type="button"
                                  onClick={() => setStudentExamAnswer(currentQ.id, tfVal)}
                                  className={`live-option-btn ${selected ? 'option-selected' : ''}`}
                                >
                                  <span className="live-opt-letter">{tfVal[0]}</span>
                                  <span className="live-opt-text">{tfVal}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Short Answer */}
                        {currentQ.question_type === 'SHORT_ANSWER' && (
                          <div className="form-group">
                            <label>Your Answer</label>
                            <textarea
                              rows={4}
                              value={examAnswers[currentQ.id] ?? ''}
                              onChange={(e) => setStudentExamAnswer(currentQ.id, e.target.value)}
                              placeholder="Type your answer here..."
                              className="custom-textarea"
                            />
                          </div>
                        )}

                        {/* Bottom Question Navigation */}
                        <div className="live-question-nav-footer">
                          <div className="live-q-nav-left">
                            <button
                              type="button"
                              onClick={() => setStudentExamAnswer(currentQ.id, '')}
                              className="btn-clear-response"
                            >
                              Clear Response
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setMarkedForReview((prev) => ({
                                  ...prev,
                                  [currentQ.id]: !prev[currentQ.id],
                                }))
                              }
                              className={`btn-review-flag ${markedForReview[currentQ.id] ? 'flagged' : ''}`}
                            >
                              {markedForReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
                            </button>
                          </div>

                          <div className="live-q-nav-right">
                            <button
                              type="button"
                              disabled={currentQuestionIdx === 0}
                              onClick={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
                              className="btn-q-prev"
                            >
                              <ArrowLeft size={14} />
                              <span>Previous</span>
                            </button>
                            {currentQuestionIdx < questions.length - 1 ? (
                              <button
                                type="button"
                                onClick={() => setCurrentQuestionIdx((i) => Math.min(questions.length - 1, i + 1))}
                                className="btn-q-next"
                              >
                                <span>Next</span>
                                <ArrowRight size={14} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isSubmittingExam}
                                onClick={() => setShowSubmitConfirmModal(true)}
                                className="btn-q-finish"
                              >
                                <CheckCircle2 size={15} />
                                <span>Finish & Submit</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Question Navigator Palette */}
                  <aside className="live-question-palette">
                    <h4>Question Palette</h4>
                    <div className="palette-legend">
                      <span><i className="dot-ans" /> Answered</span>
                      <span><i className="dot-rev" /> Review</span>
                      <span><i className="dot-unans" /> Unanswered</span>
                    </div>
                    <div className="palette-grid">
                      {questions.map((q, idx) => {
                        const isAns = examAnswers[q.id] !== undefined && examAnswers[q.id] !== null && String(examAnswers[q.id]).trim() !== '';
                        const isRev = Boolean(markedForReview[q.id]);
                        const isCurr = idx === currentQuestionIdx;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setCurrentQuestionIdx(idx)}
                            className={`palette-num-btn ${isAns ? 'p-answered' : ''} ${isRev ? 'p-review' : ''} ${isCurr ? 'p-current' : ''}`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </aside>
                </div>

                {/* In-App Submit Confirmation Modal (avoids window.blur) */}
                {showSubmitConfirmModal && (
                  <div className="modal-backdrop-overlay" onClick={() => !isSubmittingExam && setShowSubmitConfirmModal(false)}>
                    <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
                      <div className="modal-dialog-header">
                        <div className="modal-icon-badge" style={{ background: '#ecfdf5', color: '#059669' }}>
                          <CheckCircle2 size={22} />
                        </div>
                        <div className="modal-header-text">
                          <h3>Submit Examination?</h3>
                          <p>Once submitted, you cannot modify your answers.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowSubmitConfirmModal(false)}
                          className="modal-close-btn"
                          disabled={isSubmittingExam}
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <div className="submit-confirm-summary-box">
                        <span>Answered Questions: <strong>{answeredCount}</strong></span>
                        <span>Unanswered Questions: <strong>{questions.length - answeredCount}</strong></span>
                        <span>Time Remaining: <strong>{formatExamTimer(examRemainingSeconds)}</strong></span>
                      </div>

                      <div className="modal-action-row">
                        <button
                          type="button"
                          onClick={() => setShowSubmitConfirmModal(false)}
                          className="modal-cancel-btn"
                          disabled={isSubmittingExam}
                        >
                          Continue Exam
                        </button>
                        <button
                          type="button"
                          disabled={isSubmittingExam}
                          onClick={() => submitStudentExam('MANUAL')}
                          className="portal-submit-btn modal-submit-btn"
                          style={{ background: '#059669', color: '#ffffff' }}
                        >
                          {isSubmittingExam ? 'Submitting...' : 'Yes, Submit Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* PHASE 3: INSTANT RESULT SCREEN */}
          {studentExamPhase === 'result' && examSubmittedResult?.result && (() => {
            const res = examSubmittedResult.result;
            const pct = Math.round(((res.score || 0) / (res.total_marks || 1)) * 100);
            const reasonText =
              res.submission_reason === 'WINDOW_SWITCH'
                ? 'Auto-Submitted: Window / Tab switch detected during exam'
                : res.submission_reason === 'TIME_UP'
                ? 'Auto-Submitted: Allotted exam time expired'
                : 'Examination Submitted Successfully';

            return (
              <div className="exam-runner-instructions-shell">
                <div className="exam-result-summary-card">
                  <div className={`result-reason-banner ${res.submission_reason === 'WINDOW_SWITCH' ? 'reason-warn' : 'reason-ok'}`}>
                    {res.submission_reason === 'WINDOW_SWITCH' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                    <span>{reasonText}</span>
                  </div>

                  <div className="result-hero-score">
                    <span className={`result-pass-pill ${res.passed ? 'passed' : 'failed'}`}>
                      {res.passed ? 'PASSED' : 'NOT PASSED'}
                    </span>
                    <h2>{res.exam_title}</h2>
                    <p>{res.exam_subject} {res.exam_type ? `• ${res.exam_type}` : ''}</p>
                    <div className="result-big-marks">
                      <strong>{res.score}</strong>
                      <span>/ {res.total_marks} Marks ({pct}%)</span>
                    </div>
                    <span className="result-passing-note">Passing Marks Required: {res.passing_marks}</span>
                  </div>

                  <div className="result-breakdown-grid">
                    <div className="rb-card rb-card-correct">
                      <span className="rb-num">{res.correct_count ?? 0}</span>
                      <span className="rb-lbl">Correct Answers</span>
                    </div>
                    <div className="rb-card rb-card-wrong">
                      <span className="rb-num">{res.wrong_count ?? 0}</span>
                      <span className="rb-lbl">Wrong Answers</span>
                    </div>
                    <div className="rb-card rb-card-skip">
                      <span className="rb-num">{res.unanswered_count ?? 0}</span>
                      <span className="rb-lbl">Unanswered</span>
                    </div>
                  </div>

                  {examSubmittedResult.negative_marking && (
                    <div className="result-neg-note">
                      Negative Marking Applied: -{examSubmittedResult.negative_marks_per_wrong} mark(s) deducted per wrong answer.
                    </div>
                  )}

                  {/* Student Self Re-Test Request (when submitted accidentally / auto-submitted) */}
                  {!activeExamPaper?.allow_reattempt && (
                    <div className="retest-request-panel">
                      {res.retest_requested ? (
                        <div className="retest-status-sent">
                          <Clock size={16} />
                          <span>
                            Re-Test Request Sent to Admin{res.retest_reason ? `: "${res.retest_reason}"` : '.'} Waiting for Admin approval.
                          </span>
                        </div>
                      ) : !showRetestInput ? (
                        <div className="retest-prompt-row">
                          <span>Submitted by mistake or window switched accidentally?</span>
                          <button
                            type="button"
                            onClick={() => setShowRetestInput(true)}
                            className="btn-request-retest-inline"
                          >
                            <RefreshCw size={14} />
                            <span>Request Re-Test from Admin</span>
                          </button>
                        </div>
                      ) : (
                        <div className="retest-reason-form">
                          <input
                            type="text"
                            value={retestReasonText}
                            onChange={(e) => setRetestReasonText(e.target.value)}
                            placeholder="Reason (e.g. Window switched by mistake / submitted early)"
                          />
                          <div className="retest-reason-btns">
                            <button
                              type="button"
                              onClick={() => setShowRetestInput(false)}
                              className="btn-admission-cancel"
                              style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isRequestingRetest}
                              onClick={() => handleStudentRequestRetest(res.exam_id || activeExamPaper.id)}
                              className="btn-q-next"
                            >
                              {isRequestingRetest ? 'Sending...' : 'Send Re-Test Request'}
                            </button>
                          </div>
                        </div>
                      )}
                      {retestFeedbackMsg && (
                        <div style={{ fontSize: '0.8rem', color: '#0369a1', fontWeight: 600, marginTop: '0.35rem' }}>
                          {retestFeedbackMsg}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="exam-instr-actions" style={{ justifyContent: 'center' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setStudentExamPhase('idle');
                        setActiveExamPaper(null);
                        setExamSubmittedResult(null);
                      }}
                      className="portal-submit-btn btn-grad-admin"
                      style={{ maxWidth: '300px' }}
                    >
                      <span>Back to My Assessments</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* FORGOT PASSWORD MODAL WITH SECURE EMAIL OTP */}
      {showForgotModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowForgotModal(false)}>
          <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-dialog-header">
              <div className="modal-icon-badge" style={{ background: '#eff6ff', color: '#0284c7' }}>
                {forgotStep === 2 ? <ShieldCheck size={22} /> : <KeyRound size={22} />}
              </div>
              <div className="modal-header-text">
                <h3>{forgotStep === 1 ? 'Reset Student Password' : forgotStep === 2 ? 'Verify OTP & Set Password' : 'Password Reset Complete'}</h3>
                <p>
                  {forgotStep === 1
                    ? 'Enter your registered email to receive a 6-digit OTP.'
                    : forgotStep === 2
                    ? 'Enter the 6-digit code sent to your email.'
                    : 'Your password has been successfully reset.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="modal-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            {forgotError && (
              <div className="auth-alert alert-error">
                <AlertTriangle size={16} />
                <span>{forgotError}</span>
              </div>
            )}
            {forgotMessage && (
              <div className="auth-alert alert-success">
                <CheckCircle2 size={16} />
                <span>{forgotMessage}</span>
              </div>
            )}

            {/* STEP 3: SUCCESS */}
            {forgotStep === 3 ? (
              <div style={{ textAlign: 'center', padding: '1rem 0 0.5rem' }}>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Your password has been securely updated. You can now sign in with your new credentials.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotMessage('');
                    setForgotError('');
                  }}
                  className="portal-submit-btn btn-grad-student"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <span>Proceed to Sign In</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : forgotStep === 1 ? (
              /* STEP 1: REQUEST OTP */
              <form onSubmit={handleRequestOtp} className="portal-form">
                <div className="form-group">
                  <label>Registered Email Address <span className="req-star">*</span></label>
                  <div className="input-icon-wrapper">
                    <Mail size={16} className="field-icon" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. student@example.com"
                      required
                      autoFocus
                    />
                  </div>
                  <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.35rem', display: 'block' }}>
                    A 6-digit verification code will be sent to this email address.
                  </small>
                </div>

                <div className="modal-action-row">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="modal-cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="portal-submit-btn btn-grad-student modal-submit-btn"
                  >
                    {forgotLoading ? (
                      <>
                        <RefreshCw size={16} className="spin" />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Send OTP Code</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* STEP 2: VERIFY OTP & RESET PASSWORD */
              <form onSubmit={handleVerifyOtpAndResetPassword} className="portal-form">
                {/* Email Chip with Change button */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '0.55rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '0.9rem', fontSize: '0.86rem' }}>
                  <span style={{ color: '#475569' }}>
                    Email: <strong style={{ color: '#0284c7' }}>{forgotEmail}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setForgotError('');
                      setForgotMessage('');
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#0284c7', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', padding: 0 }}
                  >
                    Change Email
                  </button>
                </div>

                {/* 6-Digit OTP Input */}
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <label style={{ margin: 0 }}>6-Digit OTP Code <span className="req-star">*</span></label>
                    {otpResendCountdown > 0 ? (
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Resend in {otpResendCountdown}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        disabled={forgotLoading}
                        style={{ background: 'transparent', border: 'none', color: '#0284c7', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <div className="input-icon-wrapper">
                    <KeyRound size={16} className="field-icon" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="• • • • • •"
                      maxLength={6}
                      required
                      autoFocus
                      style={{ letterSpacing: '0.45em', fontFamily: 'monospace', fontWeight: 800, fontSize: '1.2rem', textAlign: 'center' }}
                    />
                  </div>
                </div>

                {/* New Password */}
                <div className="form-group">
                  <label>New Password <span className="req-star">*</span></label>
                  <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                    <Lock size={16} className="field-icon" />
                    <input
                      type={showForgotNewPassword ? 'text' : 'password'}
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 chars)"
                      minLength={6}
                      required
                      style={{ paddingRight: '2.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotNewPassword((prev) => !prev)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      tabIndex={-1}
                    >
                      {showForgotNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="form-group">
                  <label>Confirm New Password <span className="req-star">*</span></label>
                  <div className="input-icon-wrapper">
                    <Lock size={16} className="field-icon" />
                    <input
                      type={showForgotNewPassword ? 'text' : 'password'}
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="modal-action-row">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setForgotError('');
                      setForgotMessage('');
                    }}
                    className="modal-cancel-btn"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="portal-submit-btn btn-grad-student modal-submit-btn"
                  >
                    {forgotLoading ? (
                      <>
                        <RefreshCw size={16} className="spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Reset Password</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ADMIN MOBILE MENU DRAWER (Mobile & Tablet <= 1024px) */}
      {isAdminMobileMenuOpen && (
        <div className="admin-mobile-drawer-overlay" onClick={() => setIsAdminMobileMenuOpen(false)}>
          <div className="admin-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="admin-mobile-drawer-header">
              <div className="drawer-title-group">
                <ShieldCheck size={18} style={{ color: '#0284c7' }} />
                <h4>Admin Navigation</h4>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={() => setIsAdminMobileMenuOpen(false)}
                aria-label="Close Menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-mobile-drawer-items">
              <button
                type="button"
                onClick={() => {
                  navigateTo('/admin/students');
                  setAdminTab('students');
                  setViewingStudent(null);
                  setShowAddStudentModal(false);
                  setEditingStudentId(null);
                  setIsAdminMobileMenuOpen(false);
                }}
                className={`admin-drawer-item ${adminTab === 'students' && !showAddStudentModal && !viewingStudent ? 'active' : ''}`}
              >
                <div className="drawer-item-icon">
                  <Users size={18} />
                </div>
                <div className="drawer-item-text">
                  <span className="drawer-item-title">Registered Students</span>
                  <span className="drawer-item-desc">{adminStudents.length} students enrolled</span>
                </div>
                <span className="drawer-item-pill">{adminStudents.length}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigateTo('/admin/exams');
                  setAdminTab('exams');
                  setViewingStudent(null);
                  setShowAddStudentModal(false);
                  setEditingStudentId(null);
                  setIsAdminMobileMenuOpen(false);
                }}
                className={`admin-drawer-item ${adminTab === 'exams' ? 'active' : ''}`}
              >
                <div className="drawer-item-icon">
                  <BookOpen size={18} />
                </div>
                <div className="drawer-item-text">
                  <span className="drawer-item-title">Exams</span>
                  <span className="drawer-item-desc">{adminExams.length} assessments published</span>
                </div>
                <span className="drawer-item-pill">{adminExams.length}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  openCreateExamPage();
                  setIsAdminMobileMenuOpen(false);
                }}
                className={`admin-drawer-item ${adminTab === 'create_exam' ? 'active' : ''}`}
              >
                <div className="drawer-item-icon">
                  <PlusCircle size={18} />
                </div>
                <div className="drawer-item-text">
                  <span className="drawer-item-title">{editingExamId && adminTab === 'create_exam' ? 'Edit Exam' : 'Create Exam'}</span>
                  <span className="drawer-item-desc">Publish new examination</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigateTo('/admin/registration');
                  setAdminTab('students');
                  setViewingStudent(null);
                  openAddStudentModal();
                  setIsAdminMobileMenuOpen(false);
                }}
                className={`admin-drawer-item item-highlight ${showAddStudentModal && !editingStudentId ? 'active' : ''}`}
              >
                <div className="drawer-item-icon">
                  <UserPlus size={18} />
                </div>
                <div className="drawer-item-text">
                  <span className="drawer-item-title">+ Add Student / Registration</span>
                  <span className="drawer-item-desc">Admit a new candidate</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER PROFILE MODAL (STUDENT & ADMIN) */}
      {showProfileModal && session?.user && (() => {
        const activeProfile = studentData?.student_profile || session?.user || {};
        const isStudent = session.user.role === 'STUDENT';
        const displayName = isStudent ? getUserDisplayName(activeProfile) : (session.user.username || 'ADMIN').toUpperCase();
        const rollNumber = activeProfile.enrollment_no || '';
        const academicYear = activeProfile.year_semester || '';
        const courseBranch = activeProfile.course
          ? `${activeProfile.course} ${activeProfile.branch ? `(${activeProfile.branch})` : ''}`.trim()
          : (activeProfile.student_class || '');
        const sectionName = activeProfile.section || '';
        const contactNum = activeProfile.phone_number || '';
        const emailAddr = activeProfile.email || '';
        const loginUser = activeProfile.username || '';
        const fatherDetails = activeProfile.father_name
          ? `${activeProfile.father_name}${activeProfile.father_phone ? ` (${activeProfile.father_phone})` : ''}`
          : '';
        const motherDetails = activeProfile.mother_name
          ? `${activeProfile.mother_name}${activeProfile.mother_phone ? ` (${activeProfile.mother_phone})` : ''}`
          : '';
        const dateJoined = activeProfile.date_joined ? String(activeProfile.date_joined).split('T')[0] : '';

        return (
          <div className="modal-backdrop-overlay" onClick={() => setShowProfileModal(false)}>
            <div className="faceprep-profile-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="faceprep-profile-modal-header">
                <div className="faceprep-profile-avatar-lg">
                  {activeProfile.photo ? (
                    <img src={activeProfile.photo} alt={displayName} className="profile-modal-avatar-img" />
                  ) : (
                    <span>{session.user.role === 'ADMIN' ? 'AD' : getUserInitials(activeProfile)}</span>
                  )}
                </div>
                <div className="faceprep-profile-title-text">
                  <h3>{displayName}</h3>
                  <div className="profile-header-badges">
                    <span className="profile-pill-role">
                      {session.user.role === 'ADMIN' ? 'ADMINISTRATOR' : 'STUDENT'}
                    </span>
                    <span className={`profile-pill-status ${activeProfile.is_active !== false ? 'status-active' : 'status-inactive'}`}>
                      ● {activeProfile.is_active !== false ? 'Active' : 'Deactivated'}
                    </span>
                    {rollNumber && (
                      <span className="profile-pill-roll">Roll: {rollNumber}</span>
                    )}
                    {academicYear && (
                      <span className="profile-pill-year">{academicYear}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="modal-close-btn"
                  aria-label="Close Profile"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="faceprep-profile-details-grid">
                {isStudent ? (
                  <>
                    <div className="profile-detail-item">
                      <span className="detail-label">Name</span>
                      <span className="detail-value">{displayName}</span>
                    </div>

                    <div className="profile-detail-item">
                      <span className="detail-label">Roll Number</span>
                      <span className="detail-value font-mono">
                        {rollNumber || 'Not Assigned'}
                      </span>
                    </div>

                    <div className="profile-detail-item">
                      <span className="detail-label">Academic Year</span>
                      <span className="detail-value">{academicYear || '1st Year'}</span>
                    </div>

                    {courseBranch && (
                      <div className="profile-detail-item">
                        <span className="detail-label">Course / Branch</span>
                        <span className="detail-value">{courseBranch}</span>
                      </div>
                    )}

                    {sectionName && (
                      <div className="profile-detail-item">
                        <span className="detail-label">Section / Batch</span>
                        <span className="detail-value">{sectionName}</span>
                      </div>
                    )}

                    <div className="profile-detail-item">
                      <span className="detail-label">Contact / Phone</span>
                      <span className="detail-value font-mono">
                        {contactNum || 'Not Provided'}
                      </span>
                    </div>

                    <div className="profile-detail-item">
                      <span className="detail-label">Email Address</span>
                      <span className="detail-value font-mono">{emailAddr || 'Not Provided'}</span>
                    </div>

                    {fatherDetails && (
                      <div className="profile-detail-item">
                        <span className="detail-label">Father's Information</span>
                        <span className="detail-value">{fatherDetails}</span>
                      </div>
                    )}

                    {motherDetails && (
                      <div className="profile-detail-item">
                        <span className="detail-label">Mother's Information</span>
                        <span className="detail-value">{motherDetails}</span>
                      </div>
                    )}

                    <div className="profile-detail-item">
                      <span className="detail-label">Account Status</span>
                      <span
                        className="detail-value"
                        style={{
                          color: activeProfile.is_active !== false ? '#059669' : '#dc2626',
                          fontWeight: 800,
                        }}
                      >
                        ● {activeProfile.is_active !== false ? 'Active' : 'Deactivated'}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="profile-detail-item">
                      <span className="detail-label">Admin Name</span>
                      <span className="detail-value">{session.user.username}</span>
                    </div>
                    <div className="profile-detail-item">
                      <span className="detail-label">Email Address</span>
                      <span className="detail-value">{session.user.email}</span>
                    </div>
                    {session.user.phone_number && (
                      <div className="profile-detail-item">
                        <span className="detail-label">Contact Number</span>
                        <span className="detail-value">{session.user.phone_number}</span>
                      </div>
                    )}
                    <div className="profile-detail-item">
                      <span className="detail-label">Username</span>
                      <span className="detail-value font-mono">@{session.user.username}</span>
                    </div>
                    <div className="profile-detail-item">
                      <span className="detail-label">Access Level</span>
                      <span className="detail-value font-bold" style={{ color: '#0284c7' }}>
                        Administrator (Full Access)
                      </span>
                    </div>
                  </>
                )}
              </div>

              <button onClick={() => setShowProfileModal(false)} className="faceprep-modal-done-btn">
                Close Profile
              </button>
            </div>
          </div>
        );
      })()}

      {/* LIVE CAMERA CAPTURE MODAL */}
      {showCameraModal && (
        <div className="crop-modal-overlay" onClick={stopCamera}>
          <div className="crop-modal-card camera-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="crop-modal-header">
              <div className="crop-icon-badge">
                <Camera size={20} />
              </div>
              <div className="crop-header-text">
                <h3>Take Profile Photo</h3>
                <p>Align your face within the frame and capture your photo.</p>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="modal-close-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="camera-modal-body">
              {cameraError ? (
                <div className="camera-error-box">
                  <AlertTriangle size={36} color="#ef4444" />
                  <p className="camera-error-text">{cameraError}</p>
                  <button
                    type="button"
                    className="portal-submit-btn btn-grad-admin"
                    style={{ width: 'auto', padding: '0.6rem 1.2rem', marginTop: '0.5rem' }}
                    onClick={() => {
                      stopCamera();
                      photoFileInputRef.current?.click();
                    }}
                  >
                    <Upload size={16} />
                    <span>Upload Pic from Files</span>
                  </button>
                </div>
              ) : (
                <div className="camera-video-wrapper">
                  <video
                    ref={handleVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="camera-video-feed"
                  />
                  <div className="camera-circular-guide"></div>
                </div>
              )}
            </div>

            {!cameraError && (
              <div className="crop-modal-footer">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="portal-submit-btn btn-grad-admin"
                  style={{ width: 'auto', padding: '0.6rem 1.4rem' }}
                >
                  <Camera size={16} />
                  <span>Capture Photo</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* IMAGE CROP MODAL FOR STUDENT DP */}
      {showCropModal && (
        <div className="crop-modal-overlay" onClick={() => setShowCropModal(false)}>
          <div className="crop-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="crop-modal-header">
              <div className="crop-icon-badge">
                <Crop size={20} />
              </div>
              <div className="crop-header-text">
                <h3>Crop Profile Photo (DP)</h3>
                <p>Drag to reposition, use zoom slider to fit inside circular frame.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCropModal(false)}
                className="modal-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            <div className="crop-canvas-wrapper">
              <canvas
                ref={cropCanvasRef}
                width={320}
                height={320}
                className={`crop-canvas ${isDraggingCrop ? 'dragging' : ''}`}
                onMouseDown={handleCropMouseDown}
                onMouseMove={handleCropMouseMove}
                onMouseUp={handleCropMouseUp}
                onMouseLeave={handleCropMouseUp}
                onTouchStart={handleCropTouchStart}
                onTouchMove={handleCropTouchMove}
                onTouchEnd={handleCropTouchEnd}
                onWheel={(e) => {
                  e.preventDefault();
                  const delta = e.deltaY < 0 ? 0.05 : -0.05;
                  setCropZoom((z) => Math.min(3.5, Math.max(0.5, Number((z + delta).toFixed(2)))));
                }}
              />
              <div className="crop-canvas-hint">
                <Move size={13} />
                <span>Click & drag to reposition, use slider to zoom</span>
              </div>
            </div>

            <div className="crop-toolbar-section">
              <div className="crop-zoom-row">
                <span className="crop-zoom-label">Zoom</span>
                <button
                  type="button"
                  className="crop-tool-btn"
                  onClick={() => setCropZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                  title="Zoom out"
                >
                  <ZoomOut size={15} />
                </button>
                <input
                  type="range"
                  min="0.5"
                  max="3.5"
                  step="0.02"
                  value={cropZoom}
                  onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                  className="crop-slider"
                />
                <button
                  type="button"
                  className="crop-tool-btn"
                  onClick={() => setCropZoom((z) => Math.min(3.5, Number((z + 0.1).toFixed(2))))}
                  title="Zoom in"
                >
                  <ZoomIn size={15} />
                </button>
                <span className="crop-zoom-val">{Math.round(cropZoom * 100)}%</span>
              </div>

              <div className="crop-extras-row">
                <button
                  type="button"
                  className="crop-secondary-btn"
                  onClick={() => setCropRotation((r) => (r + 90) % 360)}
                >
                  <RotateCw size={13} />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  className="crop-secondary-btn"
                  onClick={() => {
                    setCropOffset({ x: 0, y: 0 });
                    setCropZoom(1);
                    setCropRotation(0);
                  }}
                >
                  <RefreshCw size={13} />
                  <span>Reset (Full Pic)</span>
                </button>
              </div>
            </div>

            <div className="crop-modal-footer">
              <button
                type="button"
                onClick={() => setShowCropModal(false)}
                className="modal-cancel-btn"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyCrop}
                className="portal-submit-btn btn-grad-student"
                style={{ width: 'auto', padding: '0.6rem 1.35rem' }}
              >
                <Check size={16} />
                <span>Set as DP</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE STUDENT CONFIRMATION MODAL */}
      {studentToDelete && (
        <div className="modal-backdrop-overlay" onClick={() => !isDeletingStudent && setStudentToDelete(null)}>
          <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-dialog-header">
              <div className="modal-icon-badge" style={{ background: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5' }}>
                <Trash2 size={22} />
              </div>
              <div className="modal-header-text">
                <h3>Remove Student Profile</h3>
                <p>Are you sure you want to permanently delete this student account?</p>
              </div>
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="modal-close-btn"
                disabled={isDeletingStudent}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{studentToDelete.username}</strong>
                <span className="font-mono font-semibold" style={{ background: '#e0f2fe', color: '#0369a1', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                  ID: {getStudentPortalId(studentToDelete, adminStudents)}
                </span>
                <span className="role-student-pill">STUDENT</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Email: <strong style={{ color: '#334155' }}>{studentToDelete.email}</strong>
              </div>
              {studentToDelete.first_name && (
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Name: {studentToDelete.first_name} {studentToDelete.last_name}
                </div>
              )}
            </div>

            <p style={{ fontSize: '0.82rem', color: '#dc2626', margin: 0, fontWeight: 500 }}>
              ⚠ Warning: Deleting this student will remove their profile and examination history. All student IDs will automatically re-index contiguously.
            </p>

            <div className="modal-action-row">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="modal-cancel-btn"
                disabled={isDeletingStudent}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteStudent(studentToDelete.id)}
                disabled={isDeletingStudent}
                className="portal-submit-btn modal-submit-btn"
                style={{ background: '#dc2626', color: '#ffffff', boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)' }}
              >
                {isDeletingStudent ? (
                  <>
                    <RefreshCw size={16} className="spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Yes, Remove Student</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* DELETE EXAM CONFIRMATION MODAL */}
      {examToDelete && (
        <div className="modal-backdrop-overlay" onClick={() => !isDeletingExam && setExamToDelete(null)}>
          <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-dialog-header">
              <div className="modal-icon-badge" style={{ background: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5' }}>
                <Trash2 size={22} />
              </div>
              <div className="modal-header-text">
                <h3>Delete Examination</h3>
                <p>Are you sure you want to permanently remove this examination?</p>
              </div>
              <button
                type="button"
                onClick={() => setExamToDelete(null)}
                className="modal-close-btn"
                disabled={isDeletingExam}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                <span className="subject-pill admin-subject">{examToDelete.subject}</span>
                <span className="created-by-tag" style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>By {examToDelete.created_by_name}</span>
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
                {examToDelete.title}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                Duration: {examToDelete.duration_minutes}m • Marks: {examToDelete.total_marks} (Pass: {examToDelete.passing_marks})
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: '#dc2626', margin: 0, fontWeight: 500 }}>
              ⚠ Warning: Deleting this exam will remove it from both the Admin and Student portals.
            </p>

            <div className="modal-action-row">
              <button
                type="button"
                onClick={() => setExamToDelete(null)}
                className="modal-cancel-btn"
                disabled={isDeletingExam}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExam(examToDelete.id)}
                disabled={isDeletingExam}
                className="portal-submit-btn modal-submit-btn"
                style={{ background: '#dc2626', color: '#ffffff', boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)' }}
              >
                {isDeletingExam ? (
                  <>
                    <RefreshCw size={16} className="spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Yes, Delete Exam</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
