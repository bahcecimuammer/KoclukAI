export type ExamType = 'TYT' | 'AYT' | 'LGS' | 'YKS' | 'Ortaokul' | 'Lise' | '5. Sınıf' | '6. Sınıf' | '7. Sınıf';

export type UserRole = 'admin' | 'coach' | 'parent' | 'student';

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  password?: string;
  avatarUrl?: string;
  coachId?: string;    // Koç kimliği
  studentId?: string;  // Veli veya Öğrenci için bağlı öğrenci ID'si
}

export interface StudentMessage {
  id: string;
  studentId: string;
  studentName: string;
  coachId?: string;
  type: 'chat' | 'email';
  subject?: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'read' | 'replied';
}

export interface StudentProfile {
  // Kişisel ve İletişim Bilgileri
  id: string;
  fullName: string;
  phone: string;
  grade: string; // 5. Sınıf, 6. Sınıf, 7. Sınıf, 8. Sınıf, 9. Sınıf, 10. Sınıf, 11. Sınıf, 12. Sınıf, Mezun
  school: string;
  city: string;
  coachId?: string; // Atanmış Koç ID'si

  // Görüşme ve Takip Tarihleri
  lastMeetingDate?: string; // Örn: "2026-08-01"
  nextMeetingDate?: string; // Örn: "2026-08-08"
  meetingNotes?: string;    // Koç görüşme notları

  // Hedefler
  targetSchool: string; // Hedef Üniversite / Lise
  targetMajor: string;  // Hedef Bölüm / Meslek
  targetScore: number;  // Hedef Puan
  targetNet: number;    // Hedef Net

  // Son Deneme Netleri
  lastExamNets: {
    turkish: number;
    math: number;
    science: number;
    social: number;
    religion?: number;    // Din Kültürü
    english?: number;     // İngilizce / Yabancı Dil
    literature?: number;  // AYT Edebiyat
    physics?: number;     // AYT Fizik
    chemistry?: number;   // AYT Kimya
    biology?: number;     // AYT Biyoloji
    history?: number;     // AYT Tarih
    geography?: number;   // AYT Coğrafya
    philosophy?: number;  // AYT Felsefe
    totalNet: number;
  };

  // Çalışma ve Yaşam Alışkanlıkları
  weeklyStudyHours: number;
  hardestSubject: string;
  favoriteSubject: string;
  attentionSpanMinutes: number;
  phoneUsageHours: number;
  sleepPattern: string; // Örn: "6-7 saat, düzensiz"
  readingHabit: string; // Örn: "Haftada 1 kitap", "Nadir"
  hobbies: string;

  // Psikolojik ve Ailevi Durum
  familySupport: string; // "Yüksek", "Orta", "Baskıcı", "Düşük"
  anxietyLevel: number;  // 1-10
  motivationLevel: number; // 1-10
  selfRating: number;    // 1-10 (Kendini değerlendirme puanı)

  createdAt: string;
}

export interface DiagnosticAnalysis {
  generalSuccessLevel: string; // "Başlangıç", "Orta Düzey", "İleri Düzey", "Derece Adayı"
  academicRiskScore: number;   // 1-100
  motivationScore: number;     // 1-100
  disciplineScore: number;     // 1-100
  timeManagementScore: number; // 1-100
  focusScore: number;          // 1-100
  examAnxietyScore: number;    // 1-100
  learningStyle: string;       // Örn: "Görsel & Aktif Tekrar Ağırlıklı"
  strengths: string[];
  weaknesses: string[];
  priorityAreas: string[];
  successPotentialPercent: number; // %85
  summaryParagraph: string;
}

export interface SmartGoal {
  term: '3_months' | '6_months' | '12_months';
  title: string;
  targetNet: number;
  description: string;
  actionSteps: string[];
}

export interface GoalPlan {
  threeMonth: SmartGoal;
  sixMonth: SmartGoal;
  twelveMonth: SmartGoal;
}

export interface ScheduleSlot {
  id: string;
  day: 'Pazartesi' | 'Salı' | 'Çarşamba' | 'Perşembe' | 'Cuma' | 'Cumartesi' | 'Pazar';
  timeSlot: string; // Örn: "16:30 - 17:15"
  subject: string;
  topic: string;
  technique: 'Pomodoro' | 'Aktif Tekrar' | 'Aralıklı Tekrar' | 'Feynman' | 'Soru Çözümü' | 'Deneme' | 'Yanlış Analizi' | 'Mola' | 'Okuma & Spor';
  isCompleted?: boolean;
}

export interface WeeklySchedule {
  studentId: string;
  weekNumber: number;
  slots: ScheduleSlot[];
  notes: string;
  weeklyTargetQuestions: number;
}

export interface MockExam {
  id: string;
  date: string;
  title: string; // Örn: "3D Yayınları TYT Deneme 2"
  examType: ExamType;
  turkishNet: number;
  mathNet: number;
  scienceNet: number;
  socialNet: number;
  religionNet?: number;
  englishNet?: number;
  literatureNet?: number;
  physicsNet?: number;
  chemistryNet?: number;
  biologyNet?: number;
  historyNet?: number;
  geographyNet?: number;
  totalNet: number;
  totalCorrect: number;
  totalWrong: number;
  totalEmpty: number;
  estimatedScore: number;
  estimatedRanking: string;
  wrongTopics: string[]; // Yanlış yapılan konular
  notes: string;
}

export interface ExamAnalysisSummary {
  netChange: number;
  successPercentage: number;
  top5CriticalTopics: string[];
  nextWeekActionItems: string[];
  wrongPatternAnalysis: string; // "Dikkat hatası ağırlıklı", "Konu eksiği"
}

export interface CoachingReport {
  id: string;
  type: 'weekly' | 'monthly' | 'parent';
  date: string; // Görüşme Tarihi
  nextMeetingDate?: string; // Sonraki Görüşme Tarihi
  studentSummary: string;
  completedTasks: string[];
  deficiencies: string[];
  improvements: string[];
  risks: string[];
  studentAdvice: string[];
  parentAdvice: string[];
  nextPeriodGoals: string[];
  nextMeetingChecklist: string[]; // Sonraki görüşmede kontrol edilecek maddeler
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: string;
}
