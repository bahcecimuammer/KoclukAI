import React, { useState, useEffect } from 'react';
import {
  StudentProfile,
  DiagnosticAnalysis,
  GoalPlan,
  WeeklySchedule,
  MockExam,
  CoachingReport,
  UserAccount,
} from './types';
import {
  sampleStudentProfile,
  sampleStudentsList,
  sampleDiagnosticAnalysis,
  sampleGoalPlan,
  sampleWeeklySchedule,
  sampleMockExams,
  sampleCoachingReports,
  sampleUserAccounts,
  createBlankStudentProfile,
} from './data/initialData';
import { Header } from './components/Header';
import { DashboardOverview } from './components/DashboardOverview';
import { AnalysisTab } from './components/AnalysisTab';
import { ScheduleTab } from './components/ScheduleTab';
import { ExamTrackerTab } from './components/ExamTrackerTab';
import { ReportsTab } from './components/ReportsTab';
import { CoachChatTab } from './components/CoachChatTab';
import { IntakeFormModal } from './components/IntakeFormModal';
import { StudyToolsModal } from './components/StudyToolsModal';
import { StudentRosterModal } from './components/StudentRosterModal';
import { LoginModal } from './components/LoginModal';
import { UserManagementModal } from './components/UserManagementModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'analysis' | 'schedule' | 'exams' | 'reports' | 'chat'>('overview');

  // User Accounts & Authentication State
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('egitim_koc_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load user accounts', e);
    }
    return sampleUserAccounts;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    return userAccounts[0] || sampleUserAccounts[0];
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isUserManagementModalOpen, setIsUserManagementModalOpen] = useState<boolean>(false);

  // Core App States (Roster of Registered Students)
  const [studentsList, setStudentsList] = useState<StudentProfile[]>(() => {
    try {
      const saved = localStorage.getItem('egitim_koc_students');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load students from localStorage', e);
    }
    return sampleStudentsList;
  });

  const [activeStudentId, setActiveStudentId] = useState<string>(() => {
    return studentsList[0]?.id || sampleStudentProfile.id;
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    return studentsList.find((s) => s.id === activeStudentId) || studentsList[0] || sampleStudentProfile;
  });

  const [analysis, setAnalysis] = useState<DiagnosticAnalysis>(sampleDiagnosticAnalysis);
  const [goalPlan, setGoalPlan] = useState<GoalPlan>(sampleGoalPlan);
  const [schedule, setSchedule] = useState<WeeklySchedule>(sampleWeeklySchedule);
  const [exams, setExams] = useState<MockExam[]>(() => {
    try {
      const saved = localStorage.getItem(`egitim_koc_exams_${activeStudentId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load exams', e);
    }
    return sampleMockExams;
  });
  const [reports, setReports] = useState<CoachingReport[]>(sampleCoachingReports);

  // Reload exams when active student changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`egitim_koc_exams_${activeStudentId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setExams(parsed);
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }
    setExams(sampleMockExams);
  }, [activeStudentId]);

  // Save User Accounts to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('egitim_koc_users', JSON.stringify(userAccounts));
    } catch (e) {
      console.error('Failed to save user accounts', e);
    }
  }, [userAccounts]);

  // Filter students visible to the current logged-in role
  const visibleStudents = studentsList.filter((student) => {
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'coach') {
      return !student.coachId || student.coachId === currentUser.coachId || currentUser.coachId === 'c1';
    }
    if (currentUser.role === 'parent' || currentUser.role === 'student') {
      return student.id === currentUser.studentId || student.id === '1';
    }
    return true;
  });

  // Interactive Checklist completed indices
  const [completedChecklistIndices, setCompletedChecklistIndices] = useState<number[]>([0]);

  // Loading States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isGeneratingSchedule, setIsGeneratingSchedule] = useState<boolean>(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);

  // Modals and Profile form state
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState<boolean>(false);
  const [isStudyToolsModalOpen, setIsStudyToolsModalOpen] = useState<boolean>(false);
  const [isRosterModalOpen, setIsRosterModalOpen] = useState<boolean>(false);
  const [intakeProfile, setIntakeProfile] = useState<StudentProfile>(profile);
  const [isNewStudentMode, setIsNewStudentMode] = useState<boolean>(false);

  // Open modal to create a new student
  const handleOpenAddNewStudent = () => {
    const newStudent = createBlankStudentProfile();
    setIntakeProfile(newStudent);
    setIsNewStudentMode(true);
    setIsRosterModalOpen(false);
    setIsIntakeModalOpen(true);
  };

  // Open modal to edit current active student
  const handleOpenEditStudent = () => {
    setIntakeProfile(profile);
    setIsNewStudentMode(false);
    setIsIntakeModalOpen(true);
  };

  // Save roster to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('egitim_koc_students', JSON.stringify(studentsList));
    } catch (e) {
      console.error('Failed to save students to localStorage', e);
    }
  }, [studentsList]);

  // Switch Active Student
  const handleSelectStudent = (selected: StudentProfile) => {
    setActiveStudentId(selected.id);
    setProfile(selected);
  };

  // Delete Student
  const handleDeleteStudent = (id: string) => {
    if (studentsList.length <= 1) {
      alert('Sistemde en az 1 kayıtlı öğrenci bulunmalıdır.');
      return;
    }
    setStudentsList((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (id === activeStudentId && updated.length > 0) {
        setActiveStudentId(updated[0].id);
        setProfile(updated[0]);
      }
      return updated;
    });
  };

  // Toggle Checklist items
  const handleToggleCheckitem = (idx: number) => {
    setCompletedChecklistIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  // Submit Profile & Run AI Analysis
  const handleSubmitProfile = async (updatedProfile: StudentProfile, runAI: boolean) => {
    const finalProfile: StudentProfile = {
      ...updatedProfile,
      fullName: updatedProfile.fullName.trim() || 'Yeni Öğrenci',
    };

    setProfile(finalProfile);
    setActiveStudentId(finalProfile.id);

    // Update roster list without overwriting existing students
    setStudentsList((prev) => {
      const exists = prev.some((s) => s.id === finalProfile.id);
      if (exists) {
        return prev.map((s) => (s.id === finalProfile.id ? finalProfile : s));
      }
      return [finalProfile, ...prev];
    });

    if (runAI) {
      setIsAnalyzing(true);
      try {
        const res = await fetch('/api/coach/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile: finalProfile }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.analysis) setAnalysis(data.analysis);
          if (data.goalPlan) setGoalPlan(data.goalPlan);
          setActiveTab('overview');
        } else {
          console.error('Analysis failed');
        }
      } catch (err) {
        console.error('Error submitting profile:', err);
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  // Generate AI Schedule
  const handleGenerateAISchedule = async (overrideTopics?: string) => {
    setIsGeneratingSchedule(true);
    try {
      const res = await fetch('/api/coach/generate-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          focusTopics: overrideTopics || analysis.priorityAreas.join(', '),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.slots) {
          setSchedule((prev) => ({
            ...prev,
            weeklyTargetQuestions: data.weeklyTargetQuestions || prev.weeklyTargetQuestions,
            notes: data.notes || prev.notes,
            slots: data.slots,
          }));
        }
      }
    } catch (err) {
      console.error('Error generating schedule:', err);
    } finally {
      setIsGeneratingSchedule(false);
    }
  };

  // Generate AI Report
  const handleGenerateReport = async (reportType: 'weekly' | 'monthly' | 'parent') => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch('/api/coach/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          reportType,
          examHistory: exams,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const newReportItem: CoachingReport = {
          id: Date.now().toString(),
          type: reportType,
          date: new Date().toISOString().split('T')[0],
          studentSummary: data.studentSummary || 'Rapor oluşturuldu.',
          completedTasks: data.completedTasks || [],
          deficiencies: data.deficiencies || [],
          improvements: data.improvements || [],
          risks: data.risks || [],
          studentAdvice: data.studentAdvice || [],
          parentAdvice: data.parentAdvice || [],
          nextPeriodGoals: data.nextPeriodGoals || [],
          nextMeetingChecklist: data.nextMeetingChecklist || [
            'Neti düşen derslerin yanlış soru çözümlerinin kontrolü',
            'Yanlış Defteri ve telafi soru bankası takibi',
            'Sonraki deneme sınavı süre yönetim analizi',
            'Önümüzdeki haftanın güncellenmiş çalışma programı onayı',
          ],
        };

        setReports((prev) => [newReportItem, ...prev.filter((r) => r.type !== reportType)]);
      } else {
        throw new Error('Server response not ok');
      }
    } catch (err) {
      console.error('Error generating report:', err);
      // Fallback local report creation
      const sortedExams = [...exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const latest = sortedExams[sortedExams.length - 1];
      const prev = sortedExams.length > 1 ? sortedExams[sortedExams.length - 2] : null;

      const deficiencies: string[] = [];
      if (latest && prev) {
        if (latest.mathNet < prev.mathNet) deficiencies.push(`Matematik neti ${prev.mathNet}'ten ${latest.mathNet}'e düşmüştür (${(latest.mathNet - prev.mathNet).toFixed(2)} net azalma).`);
        if (latest.turkishNet < prev.turkishNet) deficiencies.push(`Türkçe neti ${prev.turkishNet}'ten ${latest.turkishNet}'e düşmüştür (${(latest.turkishNet - prev.turkishNet).toFixed(2)} net azalma).`);
        if (latest.scienceNet < prev.scienceNet) deficiencies.push(`Fen Bilimleri neti ${prev.scienceNet}'ten ${latest.scienceNet}'e düşmüştür (${(latest.scienceNet - prev.scienceNet).toFixed(2)} net azalma).`);
        if (latest.socialNet < prev.socialNet) deficiencies.push(`Sosyal neti ${prev.socialNet}'ten ${latest.socialNet}'e düşmüştür (${(latest.socialNet - prev.socialNet).toFixed(2)} net azalma).`);
      }
      if (deficiencies.length === 0) {
        deficiencies.push(`${profile.hardestSubject || 'Matematik'} dersinde süre yönetimi ve soru çözüm hızı aksamaktadır.`);
      }

      const fallbackReport: CoachingReport = {
        id: Date.now().toString(),
        type: reportType,
        date: new Date().toISOString().split('T')[0],
        studentSummary: `Sayın Veli / Öğrenci, ${profile.fullName} için deneme sınavı ders net analizlerine dayalı akademik değerlendirme raporu oluşturulmuştur.`,
        completedTasks: [
          'Haftalık koçluk görüşmesi gerçekleştirildi',
          'Son deneme sınavı sonuçları ve ders net değişimleri analiz edildi',
        ],
        deficiencies,
        improvements: [
          'Düzenli deneme takip alışkanlığı korundu',
          'Çalışma motivasyonu ve koçluk iletişim kalitesi yüksek seyrediyor',
        ],
        risks: [
          'Neti düşen branşlarda konu tekrarı yapılmazsa eksiklerin birikme riski',
        ],
        studentAdvice: [
          'Neti düşen derslerde haftalık 3 günlük özel mikro tekrar yapınız',
          'Yanlış yapılan soruların çözümlerini Yanlış Defterine kaydediniz',
        ],
        parentAdvice: [
          'Öğrencinin çalışma ortamını desteklemeye devam ediniz',
          'Sadece net rakamlarına değil gösterdiği gayret ve sürekliliğe odaklanınız',
        ],
        nextPeriodGoals: [
          'Neti düşen derslerde telafi çalışması tamamlayarak net seviyesini yükseltmek',
        ],
        nextMeetingChecklist: [
          '1. Neti düşen derslerin yanlış soru çözümlerinin kontrolü',
          '2. Yanlış Defteri ve telafi soru bankası takibi',
          '3. Sonraki deneme sınavı süre yönetim analizi',
          '4. Önümüzdeki haftanın güncellenmiş çalışma programı onayı',
        ],
      };

      setReports((prev) => [fallbackReport, ...prev.filter((r) => r.type !== reportType)]);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Add Mock Exam
  const handleAddExam = (newExam: MockExam) => {
    setExams((prev) => [newExam, ...prev]);

    // Also update student's last exam net
    setProfile((prev) => ({
      ...prev,
      lastExamNets: {
        turkish: newExam.turkishNet,
        math: newExam.mathNet,
        science: newExam.scienceNet,
        social: newExam.socialNet,
        totalNet: newExam.totalNet,
      },
    }));
  };

  // Delete Mock Exam
  const handleDeleteExam = (id: string) => {
    setExams((prev) => prev.filter((ex) => ex.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#1a1a1a] font-sans flex flex-col antialiased">
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        studentsCount={visibleStudents.length}
        currentUser={currentUser}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onOpenUserManagement={() => setIsUserManagementModalOpen(true)}
        onOpenRosterModal={() => setIsRosterModalOpen(true)}
        onOpenAddNewStudent={handleOpenAddNewStudent}
        onOpenEditIntakeModal={handleOpenEditStudent}
        onOpenStudyToolsModal={() => setIsStudyToolsModalOpen(true)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <DashboardOverview
            profile={profile}
            analysis={analysis}
            latestReport={reports[0]}
            onNavigateToTab={setActiveTab}
            onToggleCheckitem={handleToggleCheckitem}
            completedChecklistIndices={completedChecklistIndices}
          />
        )}

        {activeTab === 'analysis' && (
          <AnalysisTab
            profile={profile}
            analysis={analysis}
            goalPlan={goalPlan}
            onReRunAnalysis={() => handleSubmitProfile(profile, true)}
            isAnalyzing={isAnalyzing}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleTab
            profile={profile}
            schedule={schedule}
            currentUser={currentUser}
            onUpdateSchedule={setSchedule}
            onGenerateAISchedule={handleGenerateAISchedule}
            isGenerating={isGeneratingSchedule}
          />
        )}

        {activeTab === 'exams' && (
          <ExamTrackerTab
            profile={profile}
            exams={exams}
            currentUser={currentUser}
            onAddExam={handleAddExam}
            onDeleteExam={handleDeleteExam}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsTab
            profile={profile}
            reports={reports}
            currentUser={currentUser}
            onGenerateReport={handleGenerateReport}
            isGenerating={isGeneratingReport}
          />
        )}

        {activeTab === 'chat' && (
          <CoachChatTab profile={profile} currentUser={currentUser} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1e293b] text-slate-400 text-xs py-4 border-t border-[#0f172a] print:hidden">
        <div className="max-w-7xl mx-auto px-4 text-center sm:flex sm:justify-between sm:items-center">
          <p>© 2026 Türkiye Eğitim Koçluğu Portalı — Veri Odaklı Performans Yönetimi</p>
          <p className="mt-2 sm:mt-0 text-slate-400">James Clear, Cal Newport, Andrew Huberman & Barbara Oakley Metodolojileri</p>
        </div>
      </footer>

      {/* Modals */}
      <StudentRosterModal
        isOpen={isRosterModalOpen}
        onClose={() => setIsRosterModalOpen(false)}
        students={visibleStudents}
        activeStudentId={activeStudentId}
        onSelectStudent={handleSelectStudent}
        onOpenAddNew={handleOpenAddNewStudent}
        onDeleteStudent={handleDeleteStudent}
      />

      <IntakeFormModal
        isOpen={isIntakeModalOpen}
        onClose={() => setIsIntakeModalOpen(false)}
        currentProfile={intakeProfile}
        isNewStudent={isNewStudentMode}
        onSubmitProfile={handleSubmitProfile}
        isLoading={isAnalyzing}
      />

      <StudyToolsModal
        isOpen={isStudyToolsModalOpen}
        onClose={() => setIsStudyToolsModalOpen(false)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        userAccounts={userAccounts || []}
        studentsList={studentsList || []}
        onLogin={(user) => {
          setCurrentUser(user);
          if (user.studentId) {
            const assigned = studentsList.find((s) => s.id === user.studentId);
            if (assigned) {
              setActiveStudentId(assigned.id);
              setProfile(assigned);
            }
          }
        }}
        onLogout={() => {
          // Reset to default student role or first user
          const defaultUser = userAccounts[0] || sampleUserAccounts[0];
          setCurrentUser(defaultUser);
        }}
        onRegister={(newUser, newStudentProfile) => {
          setUserAccounts((prev) => [...prev, newUser]);

          if (newStudentProfile) {
            setStudentsList((prev) => [...prev, newStudentProfile]);
            setActiveStudentId(newStudentProfile.id);
            setProfile(newStudentProfile);
          } else if (newUser.studentId) {
            const assigned = studentsList.find((s) => s.id === newUser.studentId);
            if (assigned) {
              setActiveStudentId(assigned.id);
              setProfile(assigned);
            }
          }

          setCurrentUser(newUser);
        }}
      />

      <UserManagementModal
        isOpen={isUserManagementModalOpen}
        onClose={() => setIsUserManagementModalOpen(false)}
        userAccounts={userAccounts || []}
        studentsList={studentsList || []}
        onUpdateUserAccounts={(updated) => setUserAccounts(updated)}
        onUpdateStudentCoachAssignment={(studentId, coachId) => {
          setStudentsList((prev) =>
            prev.map((s) => (s.id === studentId ? { ...s, coachId } : s))
          );
        }}
      />
    </div>
  );
}
