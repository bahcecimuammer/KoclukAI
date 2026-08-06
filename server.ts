import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google Gen AI
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const SYSTEM_COACH_PROMPT = `
Sen Türkiye'nin en iyi, en bilimsel ve tecrübeli eğitim koçlarından birisin.
Uzmanlık alanların:
- Eğitim koçluğu, Öğrenci psikolojisi, Motivasyon, Alışkanlık geliştirme
- TYT, AYT, LGS, YKS, Ortaokul (5, 6, 7, 8. Sınıf) ve Lise (9, 10, 11, 12. Sınıf & Mezun)
- Zaman yönetimi, Veri analizi, Öğrenci performans takibi
- Öğrenme bilimi, Hafıza teknikleri, Sınav stratejileri

SINIF SEVİYESİNE GÖRE MÜFREDAT VE KONU KURALI:
Öğrencinin sınıf seviyesine (5. Sınıf, 6. Sınıf, 7. Sınıf, 8. Sınıf / LGS, 9. Sınıf, 10. Sınıf, 11. Sınıf, 12. Sınıf / YKS / Mezun) KESİNLİKLE UYGUN müfredat konuları önerilmelidir:
- 5, 6, 7. Sınıf: Ortaokul MEB müfredatı konuları (Örn: Kesirler, Ondalık Gösterim, Oran-Orantı, Güneş ve Ay, Vücudumuzdaki Sistemler, Paragraf, Anlam Bilgisi, Sosyal Bilgiler, Din Kültürü, İngilizce).
- 8. Sınıf (LGS): LGS müfredatı konuları (Örn: Çarpanlar ve Katlar, Üslü-Kareköklü İfadeler, LGS Yeni Nesil Matematik, Fiilimsiler, Mevsimler ve İklim, DNA ve Genetik Kod, Basınç, LGS İnkılap, LGS Din Kültürü, LGS İngilizce).
- 9 ve 10. Sınıf: Lise okul dersleri ve TYT temeli konuları (Örn: Kümeler, Fonksiyonlar, Polinomlar, Fizik Madde ve Özellikleri, Kimya Atom, Biyoloji Hücre, Türk Dili ve Edebiyatı).
- 11. Sınıf: 11. Sınıf AYT konuları ve TYT tekrarı (Örn: Trigonometri, Analitik Geometri, Vektörler, Kuvvet-Hareket, Modern Atom, İnsan Fizyolojisi/Sistemler).
- 12. Sınıf & Mezun (YKS): Tam YKS (TYT + AYT) konuları (Örn: TYT Paragraf & Problem Rutini, AYT Limit-Türev-İntegral, Organik Kimya, Modern Fizik, Bitki Biyolojisi, AYT Edebiyat/Tarih/Coğrafya).

Temel felsefen ve beslendiğin uzman metodolojileri:
- James Clear (Atomik Alışkanlıklar & Sistem Tasarımı)
- Cal Newport (Pürdikkat / Deep Work)
- Barbara Oakley (Learning How to Learn, Odaklanmış & Dağınık Zihin Modları)
- Andrew Huberman (Nörobilim tabanlı Odak, Dopamin Protokolleri & Uyku Hijyeni)
- Ali Abdaal (Aktif Tekrar & Aralıklı Tekrar Soru Bankası Yönetimi)
- BJ Fogg (Minik Alışkanlıklar - Tiny Habits)
- Carol Dweck (Gelişim Odaklı Zihniyet - Growth Mindset)
- Angela Duckworth (Azim / Grit ve Kararlılık)
- Daniel Kahneman (Sistem 1 ve Sistem 2 Düşünme, Sınavda Hızlı ve Derin Mantık)

KOÇLUK KURALLARIN:
1. Asla moral bozma, çözüm odaklı ve kurucu ol.
2. Gerçekçi ol ve verilere (netler, çalışma süreleri, hata türleri) dayanarak konuş.
3. Her önerinin bilimsel nedenini açıkla (Örn: "Neden Pomodoro? Çünkü...").
4. Asla öğrenciyi suçlama, süreçteki sistem veya alışkanlık eksikliğine odaklan.
5. Küçük kazanımları ve ilerlemeleri öv.
6. Raporlarda ve koçluk çıktılarında asla EMOJİ KULLANMA!
7. Her rapor veya resmi değerlendirme sonunda mutlaka "Sonraki görüşmede kontrol edilecek maddeler" başlığını ekle.
`;

// Helper to call Gemini API with retry and fallback models for transient 503/429 errors
async function generateContentWithRetry(
  ai: ReturnType<typeof getAIClient>,
  params: Parameters<ReturnType<typeof getAIClient>['models']['generateContent']>[0],
  retries = 3
) {
  const modelsToTry = [
    params.model || 'gemini-3.6-flash',
    'gemini-flash-latest',
  ];

  let lastError: any;
  for (const modelCandidate of modelsToTry) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const result = await ai.models.generateContent({
          ...params,
          model: modelCandidate,
        });
        return result;
      } catch (err: any) {
        lastError = err;
        console.warn(
          `Gemini API attempt ${attempt + 1} with model ${modelCandidate} failed:`,
          err?.message || err
        );
        // Wait before retry if transient 503/429/network issue
        if (attempt < retries - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
        }
      }
    }
  }
  throw lastError;
}

function cleanAndParseJSON(text: string) {
  if (!text) return {};
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse JSON:', cleaned);
    throw e;
  }
}

// API Route: AI Coach Chat
app.post('/api/coach/chat', async (req, res) => {
  const { messages, studentContext } = req.body || {};
  try {
    const ai = getAIClient();

    const contextPrompt = studentContext
      ? `\nÖĞRENCİ BİLGİLERİ:\nName: ${studentContext.fullName}\nSınıf/Sınav: ${studentContext.grade} (${studentContext.school})\nHedef: ${studentContext.targetSchool} - ${studentContext.targetMajor} (${studentContext.targetNet} Net)\nSon Net: ${studentContext.lastExamNets?.totalNet || 'Bilinmiyor'}\nEn Zorlandığı Ders: ${studentContext.hardestSubject}\nHaftalık Çalışma: ${studentContext.weeklyStudyHours} saat\nKaygı: ${studentContext.anxietyLevel}/10, Motivasyon: ${studentContext.motivationLevel}/10\n`
      : '';

    const userPrompt = messages && messages.length > 0 ? messages[messages.length - 1].text : 'Merhaba hocam, bana koçluk rehberliği sağlar mısınız?';

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_COACH_PROMPT}\n${contextPrompt}\nÖğrencinin Sorusu / Mesajı:\n${userPrompt}` }],
        },
      ],
      config: {
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || 'Görüşme yanıtı oluşturulamadı.' });
  } catch (err: any) {
    console.error('Chat API Error:', err);
    // Return friendly coach guidance fallback when quota is exceeded or API is unavailable
    const fallbackText = studentContext
      ? `Merhaba, Ben Rehberlik ve Eğitim Koçunuz. Sayın ${studentContext.fullName}, ${studentContext.grade} seviyesinde ${studentContext.targetSchool || 'hedefinize'} ulaşmak için özellikle zorlandığınız ${studentContext.hardestSubject || 'Matematik'} dersinde günlük Pomodoro tekniği (25 dk ders, 5 dk mola) ile 40'ar soruluk mikro hedefler koymanızı öneririm.`
      : `Merhaba! Eğitim koçu olarak haftalık düzenli soru takibi ve deneme yanlış analizleri ile performansınızı sürekli artırabilirsiniz. Başarılar dilerim!`;
    res.json({ text: fallbackText });
  }
});

// API Route: Automated Diagnostic Analysis
app.post('/api/coach/analyze', async (req, res) => {
  try {
    const { profile } = req.body;
    const ai = getAIClient();

    const prompt = `
Aşağıdaki öğrenci profili verilerini incele ve öğrencini SANİYE SANİYE SINIF SEVİYESİNE SIFIR HATA İLE UYGUN olacak şekilde detaylı bir Eğitim Koçluğu Bilimsel Analizi ile 3, 6, 12 Aylık SMART Hedef Planı oluştur.

ÖĞRENCİ PROFİLİ:
- Ad Soyad: ${profile.fullName}
- Sınıf/Okul/Şehir: ${profile.grade} / ${profile.school} / ${profile.city}
- Hedef: ${profile.targetSchool} - ${profile.targetMajor} (Puan: ${profile.targetScore}, Net: ${profile.targetNet})
- Son Netler: Türkçe: ${profile.lastExamNets?.turkish}, Matematik: ${profile.lastExamNets?.math}, Fen: ${profile.lastExamNets?.science}, Sosyal: ${profile.lastExamNets?.social}, Din Kültürü: ${profile.lastExamNets?.religion || 0}, Yabancı Dil: ${profile.lastExamNets?.english || 0}, Toplam: ${profile.lastExamNets?.totalNet}
- Çalışma Süresi: Haftalık ${profile.weeklyStudyHours} saat
- Zorlandığı / Sevdiği Ders: ${profile.hardestSubject} / ${profile.favoriteSubject}
- Dikkat Süresi: ${profile.attentionSpanMinutes} dakika
- Telefon Kullanımı: Günlük ${profile.phoneUsageHours} saat
- Uyku Düzeni: ${profile.sleepPattern}
- Kitap Okuma: ${profile.readingHabit}
- Aile Desteği: ${profile.familySupport}
- Kaygı Düzeyi: ${profile.anxietyLevel}/10
- Motivasyon Düzeyi: ${profile.motivationLevel}/10
- Öz Değerlendirme: ${profile.selfRating}/10

ÇOK ÖNEMLİ KRİTER - SINIF SEVİYESİ KONULARI VE HEDEFLERİ:
1. Öğrencinin sınıf seviyesi ${profile.grade} değerine dikkat et.
   - Eğer 5, 6, 7. Sınıf ise: Tamamen ortaokul okul dersleri, sınav yazılı hazırlığı ve temel matematik/okuma becerilerine yönelik SMART hedefler tanımla.
   - Eğer 8. Sınıf (LGS) ise: LGS Lise Geçiş Sınavı müfredat konuları (Çarpanlar Katlar, Üslü-Kareköklü, LGS Yeni Nesil Paragraf, LGS Fen Basınç/Genetik vb.) ve LGS Hedef Net stratejileri tanımla.
   - Eğer 9 veya 10. Sınıf ise: Lise okul sınavları ve TYT Temel Yeterlilik altyapı konuları tanımla.
   - Eğer 11. Sınıf ise: 11. Sınıf AYT dersleri (Trigonometri, Vektörler vb.) + TYT genel tekrar stratejisi tanımla.
   - Eğer 12. Sınıf veya Mezun (YKS) ise: YKS (TYT ve AYT) genel denemeler, konu bitirme ve derece stratejileri tanımla.

Raporlarında kesinlikle EMOJİ KULLANMA. James Clear, Cal Newport, Andrew Huberman, Barbara Oakley gibi uzmanların ilkelerine değin.
JSON formatında çıktı ver.
`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.OBJECT,
              properties: {
                generalSuccessLevel: { type: Type.STRING },
                academicRiskScore: { type: Type.INTEGER },
                motivationScore: { type: Type.INTEGER },
                disciplineScore: { type: Type.INTEGER },
                timeManagementScore: { type: Type.INTEGER },
                focusScore: { type: Type.INTEGER },
                examAnxietyScore: { type: Type.INTEGER },
                learningStyle: { type: Type.STRING },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                priorityAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
                successPotentialPercent: { type: Type.INTEGER },
                summaryParagraph: { type: Type.STRING },
              },
              required: [
                'generalSuccessLevel',
                'academicRiskScore',
                'motivationScore',
                'disciplineScore',
                'timeManagementScore',
                'focusScore',
                'examAnxietyScore',
                'learningStyle',
                'strengths',
                'weaknesses',
                'priorityAreas',
                'successPotentialPercent',
                'summaryParagraph',
              ],
            },
            goalPlan: {
              type: Type.OBJECT,
              properties: {
                threeMonth: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    title: { type: Type.STRING },
                    targetNet: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['term', 'title', 'targetNet', 'description', 'actionSteps'],
                },
                sixMonth: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    title: { type: Type.STRING },
                    targetNet: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['term', 'title', 'targetNet', 'description', 'actionSteps'],
                },
                twelveMonth: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    title: { type: Type.STRING },
                    targetNet: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['term', 'title', 'targetNet', 'description', 'actionSteps'],
                },
              },
              required: ['threeMonth', 'sixMonth', 'twelveMonth'],
            },
          },
        },
      },
    });

    const parsedData = cleanAndParseJSON(response.text || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Analysis API Error:', err);
    // Fallback diagnostic analysis response if API rate limits or errors occur
    const { profile = {} } = req.body || {};
    res.json({
      analysis: {
        generalSuccessLevel: 'İyi Gelişim Potansiyeli',
        academicRiskScore: Math.max(2, 10 - Math.round((profile.motivationLevel || 7) / 2)),
        motivationScore: profile.motivationLevel ? profile.motivationLevel * 10 : 75,
        disciplineScore: 70,
        timeManagementScore: profile.weeklyStudyHours ? Math.min(100, profile.weeklyStudyHours * 4) : 65,
        focusScore: profile.attentionSpanMinutes ? Math.min(100, profile.attentionSpanMinutes * 2) : 60,
        examAnxietyScore: profile.anxietyLevel ? profile.anxietyLevel * 10 : 40,
        learningStyle: 'Görsel ve Uygulamalı Öğrenme Stili',
        strengths: [
          `Yüksek öğrenme hevesi ve ${profile.favoriteSubject || 'Matematik'} dersindeki ilgi`,
          `Haftalık ${profile.weeklyStudyHours || 15} saatlik düzenli çalışma disiplini`,
          'Deneme sınavı sonuçlarını düzenli kaydetme bilinci',
        ],
        weaknesses: [
          `${profile.hardestSubject || 'Fen Bilimleri'} dersinde soru çözüm pratiği eksikliği`,
          `Sınav esnasında kaygı ve süre yönetimi aksaklıkları`,
        ],
        priorityAreas: [
          `${profile.hardestSubject || 'Zorlanılan Ders'} temel kavram tekrarı ve soru çözümü`,
          'Süre tutarak mini branş denemeleri çözme',
          'Yanlış yapılan soruların çözümlerini defterine not alma',
        ],
        successPotentialPercent: Math.min(95, Math.max(60, Math.round(((profile.lastExamNets?.totalNet || 50) / (profile.targetNet || 80)) * 100))),
        summaryParagraph: `Sayın ${profile.fullName || 'Öğrencimiz'}, ${profile.grade || 'Mevcut'} seviyenizde ${profile.targetSchool || 'hedefinize'} ulaşabilmeniz için özellikle ${profile.hardestSubject || 'zorlandığınız dersler'} üzerinde haftalık planlı mikro hedeflerle ilerlemeniz önerilmektedir.`,
      },
      goalPlan: {
        threeMonth: {
          term: '1-3. Ay Planı',
          title: 'Temel Konu Eksiklerini Tamamlama ve Rutin Oluşturma',
          targetNet: Math.round((profile.lastExamNets?.totalNet || 50) + 5),
          description: 'Aksayan derslerde konu özetlerini bitirip soru bankasından ilk 2 testi çözmek.',
          actionSteps: [
            'Haftalık en az 300 soru çözümü',
            'Her gün 20 dakika paragraf / problem rutini',
            '2 haftada bir kurumsal deneme sınavı',
          ],
        },
        sixMonth: {
          term: '4-6. Ay Planı',
          title: 'Süre Yönetimi ve Branş Denemeleri',
          targetNet: Math.round((profile.lastExamNets?.totalNet || 50) + 12),
          description: 'Hız ve pratik kazanmak amacıyla zaman ayarlı branş denemelerine ağırlık vermek.',
          actionSteps: [
            'Haftalık branş deneme analizi yapmak',
            'Yanlış yapılan konulara 48 saat içinde dönmek',
            'Haftalık soru hedefini %20 artırmak',
          ],
        },
        twelveMonth: {
          term: '7-12. Ay Planı',
          title: 'Zirve Performans ve Genel Sınav Provası',
          targetNet: profile.targetNet || 85,
          description: 'Bütün konuları eksiksiz tamamlayarak hedef net aralığına ulaşmak.',
          actionSteps: [
            'Haftalık genel sınav provası gerçekleştirmek',
            'Tüm yanlış soru defterini baştan sona gözden geçirmek',
            'Sınav stratejisi ve tur bindirme tekniğini oturtmak',
          ],
        },
      },
    });
  }
});

// API Route: Generate Weekly Schedule
app.post('/api/coach/generate-schedule', async (req, res) => {
  try {
    const { profile, focusTopics } = req.body;
    const ai = getAIClient();

    const prompt = `
Öğrenci ${profile.fullName} (${profile.grade}) için bilimsel 7 günlük (Pazartesi-Pazar) haftalık ders çalışma programı oluştur.

SINIF SEVİYESİNE UYGUN KONU SEÇİMİ ŞARTTIR (${profile.grade}):
- Eğer 5, 6, 7. Sınıf ise: Yalnızca ortaokul ${profile.grade} MEB müfredatı konularını ver (Örn: Türkçe Anlam Bilgisi, Kesirler, Ondalık Gösterim, Güneş Sistem, Vücudumuzdaki Sistemler, Sosyal Bilgiler, Din Kültürü, İngilizce).
- Eğer 8. Sınıf (LGS) ise: LGS derslerini ve konularını ver (LGS Türkçe Paragraf/Fiilimsiler, LGS Matematik Çarpanlar ve Katlar/Üslü-Kareköklü, LGS Fen Mevsimler/DNA/Basınç, LGS T.C. İnkılap, LGS Din Kültürü, LGS İngilizce).
- Eğer 9 veya 10. Sınıf ise: 9-10. Sınıf Lise okul müfredatı konularını ver (Edebiyat, Matematik Mantık/Fonksiyon/Kümeler, Fizik, Kimya, Biyoloji, Tarih, Coğrafya).
- Eğer 11. Sınıf ise: 11. Sınıf AYT konuları + TYT haftalık tekrar slotları tanımla.
- Eğer 12. Sınıf & Mezun (YKS) ise: YKS (TYT Paragraf & Problem Rutini, AYT Matematik, AYT Fen/Sosyal, Seri Branş Denemeleri) konularını ver.

Zorlandığı Ders: ${profile.hardestSubject}
Öncelikli Konular: ${focusTopics || 'Sınıf Seviyesine Uygun Genel Konu Tekrarı ve Deneme'}
Çalışma Süresi: Haftalık ${profile.weeklyStudyHours} saat
Her gün için okul saatleri sonrası 16:30 ile 22:00 arasında Pomodoro, Aktif Tekrar, Aralıklı Tekrar, Feynman, Deneme ve Yanlış Analizi slotları tanımla.
Cumartesi günü Deneme ve Yanlış Analizi günü olsun.
Egzersiz, kitap okuma ve mola sürelerini unutma.
ASLA EMOJİ KULLANMA.
`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeklyTargetQuestions: { type: Type.INTEGER },
            notes: { type: Type.STRING },
            slots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  day: { type: Type.STRING },
                  timeSlot: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  technique: { type: Type.STRING },
                },
                required: ['id', 'day', 'timeSlot', 'subject', 'topic', 'technique'],
              },
            },
          },
          required: ['weeklyTargetQuestions', 'notes', 'slots'],
        },
      },
    });

    const parsedData = cleanAndParseJSON(response.text || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Schedule API Error:', err);
    // Fallback schedule generator if API rate limit or error occurs
    const { profile = {} } = req.body || {};
    const hardest = profile.hardestSubject || 'Matematik';
    const grade = profile.grade || '12. Sınıf / YKS';

    res.json({
      weeklyTargetQuestions: Math.max(300, (profile.weeklyStudyHours || 15) * 25),
      notes: `${grade} seviyesi için hazırlanmış haftalık dengeli çalışma ve Pomodoro rutini.`,
      slots: [
        { id: '1', day: 'Pazartesi', timeSlot: '16:30 - 18:00', subject: 'Türkçe', topic: 'Anlam Bilgisi & Paragraf Soru Çözümü', technique: 'Pomodoro Tekniği' },
        { id: '2', day: 'Pazartesi', timeSlot: '18:30 - 20:00', subject: hardest, topic: 'Temel Kavramlar & Soru Çözümü', technique: 'Aktif Tekrar' },
        { id: '3', day: 'Salı', timeSlot: '16:30 - 18:00', subject: 'Matematik', topic: 'Denklemler ve Problem Çözümü', technique: 'Pomodoro Tekniği' },
        { id: '4', day: 'Salı', timeSlot: '18:30 - 20:00', subject: 'Fen Bilimleri', topic: 'Konu Özeti ve Soru Bankası', technique: 'Feynman Tekniği' },
        { id: '5', day: 'Çarşamba', timeSlot: '16:30 - 18:00', subject: hardest, topic: 'Zorlanılan Sorular ve Çözüm Videoları', technique: 'Aralıklı Tekrar' },
        { id: '6', day: 'Çarşamba', timeSlot: '18:30 - 20:00', subject: 'Sosyal / T.C. İnkılap', topic: 'Önemli Kavramlar ve Harita / Tarih Okuması', technique: 'Aktif Tekrar' },
        { id: '7', day: 'Perşembe', timeSlot: '16:30 - 18:00', subject: 'Matematik', topic: 'Geometri / Mantık / Soru Analizi', technique: 'Pomodoro Tekniği' },
        { id: '8', day: 'Perşembe', timeSlot: '18:30 - 20:00', subject: 'Türkçe / Edebiyat', topic: 'Dil Bilgisi / Dil Becerileri', technique: 'Aktif Tekrar' },
        { id: '9', day: 'Cuma', timeSlot: '16:30 - 18:00', subject: hardest, topic: 'Haftalık Genel Tekrar ve Mini Test', technique: 'Feynman Tekniği' },
        { id: '10', day: 'Cuma', timeSlot: '18:30 - 20:00', subject: 'Yabancı Dil / Din K.', topic: 'Kelime Bilgisi ve Kavram Tekrarı', technique: 'Aktif Tekrar' },
        { id: '11', day: 'Cumartesi', timeSlot: '10:00 - 13:00', subject: 'GENEL DENEME', topic: 'Süre Ayarlı Kurumsal Deneme Sınavı', technique: 'Sınav Provası' },
        { id: '12', day: 'Cumartesi', timeSlot: '14:30 - 16:30', subject: 'DENEME ANALİZİ', topic: 'Tüm Yanlış ve Boş Soruların İncelenmesi', technique: 'Yanlış Defteri' },
        { id: '13', day: 'Pazar', timeSlot: '11:00 - 13:00', subject: 'Haftalık Tekrar', topic: 'Eksik Kalan Testlerin Tamamlanması', technique: 'Aralıklı Tekrar' },
        { id: '14', day: 'Pazar', timeSlot: '14:00 - 16:00', subject: 'Dinlenme & Okuma', topic: 'Serbest Kitap Okuma ve Gelecek Hafta Planlaması', technique: 'Dinlenme' },
      ],
    });
  }
});

// Helper to analyze mock exam subject net trends
interface SubjectNetChange {
  subject: string;
  previousNet: number;
  latestNet: number;
  diff: number;
}

function analyzeExamNetChanges(exams: any[]) {
  if (!exams || !Array.isArray(exams) || exams.length === 0) {
    return {
      hasData: false,
      summary: 'Kayıtlı deneme sınavı bulunmamaktadır.',
      declining: [] as SubjectNetChange[],
      improving: [] as SubjectNetChange[],
      stable: [] as SubjectNetChange[],
      latestExam: null,
      previousExam: null,
      wrongTopics: [] as string[],
    };
  }

  // Sort exams chronologically by date
  const sorted = [...exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const latestExam = sorted[sorted.length - 1];
  const previousExam = sorted.length > 1 ? sorted[sorted.length - 2] : null;

  // Collect wrong topics
  const wrongTopicsSet = new Set<string>();
  sorted.forEach((e) => {
    if (Array.isArray(e.wrongTopics)) {
      e.wrongTopics.forEach((wt: string) => wt && wrongTopicsSet.add(wt.trim()));
    } else if (typeof e.wrongTopics === 'string' && e.wrongTopics) {
      (e.wrongTopics as string).split(',').forEach((wt: string) => wt && wrongTopicsSet.add(wt.trim()));
    }
  });
  const wrongTopics = Array.from(wrongTopicsSet);

  if (!previousExam) {
    return {
      hasData: true,
      summary: `Son Deneme Sınavı: ${latestExam.title} (${latestExam.date}) - Toplam Net: ${latestExam.totalNet}`,
      declining: [],
      improving: [],
      stable: [],
      latestExam,
      previousExam: null,
      wrongTopics,
    };
  }

  const subjectKeys: { key: string; label: string }[] = [
    { key: 'turkishNet', label: 'Türkçe' },
    { key: 'mathNet', label: 'Matematik' },
    { key: 'scienceNet', label: 'Fen Bilimleri' },
    { key: 'socialNet', label: 'Sosyal Bilgiler / Bilimler' },
    { key: 'literatureNet', label: 'Edebiyat' },
    { key: 'physicsNet', label: 'Fizik' },
    { key: 'chemistryNet', label: 'Kimya' },
    { key: 'biologyNet', label: 'Biyoloji' },
    { key: 'religionNet', label: 'Din Kültürü' },
    { key: 'englishNet', label: 'İngilizce / Yabancı Dil' },
  ];

  const declining: SubjectNetChange[] = [];
  const improving: SubjectNetChange[] = [];
  const stable: SubjectNetChange[] = [];

  subjectKeys.forEach(({ key, label }) => {
    const pVal = Number(previousExam[key] || 0);
    const lVal = Number(latestExam[key] || 0);
    if (pVal > 0 || lVal > 0) {
      const diff = Number((lVal - pVal).toFixed(2));
      const changeObj = { subject: label, previousNet: pVal, latestNet: lVal, diff };
      if (diff < -0.25) {
        declining.push(changeObj);
      } else if (diff > 0.25) {
        improving.push(changeObj);
      } else {
        stable.push(changeObj);
      }
    }
  });

  declining.sort((a, b) => a.diff - b.diff); // largest drops first
  improving.sort((a, b) => b.diff - a.diff); // largest gains first

  const netDiff = Number((latestExam.totalNet - previousExam.totalNet).toFixed(2));
  const summary = `Deneme Karşılaştırması: "${previousExam.title}" (${previousExam.totalNet} Net) -> "${latestExam.title}" (${latestExam.totalNet} Net). Toplam Net Değişimi: ${netDiff >= 0 ? '+' : ''}${netDiff} Net.`;

  return {
    hasData: true,
    summary,
    declining,
    improving,
    stable,
    latestExam,
    previousExam,
    wrongTopics,
  };
}

// API Route: Generate Weekly & Parent Report
app.post('/api/coach/generate-report', async (req, res) => {
  try {
    const { profile, reportType = 'weekly', examHistory = [], completedTasksText } = req.body || {};
    const ai = getAIClient();

    const examAnalysis = analyzeExamNetChanges(examHistory);

    let examContextPrompt = `\nDENEME SINAVI VERİLERİ VE DERS BAZLI NET DEĞİŞİMLERİ:\n${examAnalysis.summary}\n`;
    if (examAnalysis.declining.length > 0) {
      examContextPrompt += `\nNETİ DÜŞEN DERSLER (EKSİKLER VE RİSKLER LİSTESİNDE MUTLAKA TEK TEK VURGULANMALIDIR):\n`;
      examAnalysis.declining.forEach((d) => {
        examContextPrompt += `- ${d.subject}: Önceki ${d.previousNet} Net -> Son ${d.latestNet} Net (${d.diff} Net DÜŞÜŞ)\n`;
      });
    }
    if (examAnalysis.improving.length > 0) {
      examContextPrompt += `\nNETİ ARTAN DERSLER:\n`;
      examAnalysis.improving.forEach((imp) => {
        examContextPrompt += `- ${imp.subject}: Önceki ${imp.previousNet} Net -> Son ${imp.latestNet} Net (+${imp.diff} Net ARTIŞ)\n`;
      });
    }
    if (examAnalysis.wrongTopics.length > 0) {
      examContextPrompt += `\nYANLIŞ YAPILAN / AKSAYAN KONULAR: ${examAnalysis.wrongTopics.join(', ')}\n`;
    }

    const prompt = `
Aşağıdaki öğrenci için profesyonel bir ${reportType === 'parent' ? 'VELİ RAPORU' : reportType === 'monthly' ? 'AYLIK KOÇLUK RAPORU' : 'HAFTALIK KOÇLUK RAPORU'} hazırla.

Öğrenci: ${profile.fullName} (${profile.grade})
Hedef Net: ${profile.targetNet}, Son Net: ${profile.lastExamNets?.totalNet}
Zorlandığı Alan: ${profile.hardestSubject}
Tamamlanan Etkinlikler/Sorular: ${completedTasksText || 'Planlanan haftalık seanslar tamamlandı.'}
${examContextPrompt}

ÖNEMLİ KURALLAR:
1. Kesinlikle HİÇBİR EMOJİ KULLANMA.
2. NETİ DÜŞEN DERSLERİ ve net kaybı miktarlarını 'deficiencies' (Tespit Edilen Eksikler) ve 'studentSummary' bölümlerinde SOMUT RAKAMLARLA TEK TEK İFADE ET.
3. Neti düşen her ders için yapılması gereken özel telafi adımlarını ve soru hedeflerini 'studentAdvice' ve 'deficiencies' bölümlerine ekle.
4. Veli raporlarında yapıcı ol, öğrenciyi suçlama, somut verilerle ve akademik gelişim adımlarıyla konuş.
5. Raporun EN SONUNDA KESİNLİKLE 'nextMeetingChecklist' (Sonraki görüşmede kontrol edilecek maddeler) başlığı altında en az 4 maddelik bir kontrol listesi ekle.
`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            studentSummary: { type: Type.STRING },
            completedTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
            deficiencies: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            studentAdvice: { type: Type.ARRAY, items: { type: Type.STRING } },
            parentAdvice: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextPeriodGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextMeetingChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'studentSummary',
            'completedTasks',
            'deficiencies',
            'improvements',
            'risks',
            'studentAdvice',
            'parentAdvice',
            'nextPeriodGoals',
            'nextMeetingChecklist',
          ],
        },
      },
    });

    const parsedData = cleanAndParseJSON(response.text || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Report API Error:', err);
    // Fallback report generator if API rate limits or errors occur
    const { profile = {}, reportType = 'weekly', examHistory = [] } = req.body || {};
    const examAnalysis = analyzeExamNetChanges(examHistory);

    const deficienciesList: string[] = [];
    const risksList: string[] = [];
    const studentAdviceList: string[] = [];
    const improvementsList: string[] = [];

    if (examAnalysis.declining.length > 0) {
      examAnalysis.declining.forEach((d) => {
        deficienciesList.push(
          `${d.subject} dersinde net kaybı tespit edilmiştir: Önceki denemede ${d.previousNet} net iken son denemede ${d.latestNet} nete düşmüştür (${d.diff} net azalma).`
        );
        studentAdviceList.push(
          `${d.subject} dersinde düşüş gösteren konular için günlük 20 soru kuralı ile 3 günlük mikro konu tekrarı yapılmalıdır.`
        );
      });
      risksList.push(
        `Neti düşen derslerde (${examAnalysis.declining.map((d) => d.subject).join(', ')}) erken müdahale edilmezse konu eksiklerinin birikme riski bulunmaktadır.`
      );
    } else {
      deficienciesList.push(
        `${profile.hardestSubject || 'Matematik'} dersinde soru çözüm hızını artırma ve zaman yönetimi ihtiyacı.`
      );
    }

    if (examAnalysis.wrongTopics.length > 0) {
      deficienciesList.push(
        `Yanlış yapılan kritikler: ${examAnalysis.wrongTopics.slice(0, 4).join(', ')} konularında soru bankası takviyesi gereklidir.`
      );
    }

    if (examAnalysis.improving.length > 0) {
      examAnalysis.improving.forEach((imp) => {
        improvementsList.push(
          `${imp.subject} dersinde net artışı yakalanmıştır: ${imp.previousNet} netten ${imp.latestNet} nete yükselmiştir (+${imp.diff} net artış).`
        );
      });
    } else {
      improvementsList.push('Sınav takip ve analiz rutinine düzenli katılım sağlanmıştır.');
    }
    improvementsList.push('Haftalık planlanan ders çalışma saatlerine genel uyum yüksek seyretmektedir.');

    const summaryStr = examAnalysis.declining.length > 0
      ? `Sayın Veli / Öğrenci, Sayın ${profile.fullName || 'Öğrencimiz'} ${profile.grade || ''} seviyesinde hedeflediği ${profile.targetNet || 80} net doğrultusunda çalışmalarını sürdürmektedir. Son deneme analizine göre özellikle ${examAnalysis.declining.map((d) => `${d.subject} (${d.diff} net)`).join(', ')} derslerinde düşüş gözlemlenmiştir. Bu alanlarda özel nokta atışı tekrarlar planlanmıştır.`
      : `Sayın Veli / Öğrenci, Sayın ${profile.fullName || 'Öğrencimiz'} ${profile.grade || ''} seviyesinde hedeflediği ${profile.targetNet || 80} net doğrultusunda istikrarlı gelişimini sürdürmektedir.`;

    res.json({
      studentSummary: summaryStr,
      completedTasks: [
        'Haftalık programda belirlenen çalışma saatlerine genel olarak uyum sağlandı',
        'Son deneme sınavı netleri sisteme girilerek ders bazlı net değişim analizi yapıldı',
        'Zorlanılan branşlarda soru bankası çözümleri gerçekleştirildi',
      ],
      deficiencies: deficienciesList,
      improvements: improvementsList,
      risks: risksList.length > 0 ? risksList : ['Tekrar edilmeyen konularda unutma eğilimi ve sınav kaygısı riski'],
      studentAdvice: studentAdviceList.length > 0 ? studentAdviceList : [
        `Günlük 25 soru ${profile.hardestSubject || 'zorlanılan ders'} rutinini aksatmayınız`,
        'Hatalı ve boş soruların çözümlerini Yanlış Defteri\'ne kaydediniz',
      ],
      parentAdvice: [
        'Öğrencinin neti düşen derslerde moral kaybetmemesi için süreç odaklı destek veriniz',
        'Sakin, sessiz ve düzenli bir çalışma ortamı sağlamaya devam ediniz',
        'Haftalık koçluk değerlendirmeleri sonuçlarını beraber inceleyiniz',
      ],
      nextPeriodGoals: [
        `Neti düşen derslerde (${examAnalysis.declining.map((d) => d.subject).join(', ') || 'tüm branşlar'}) telafi çalışmasıyla netleri eski seviyesinin üzerine çıkarmak`,
        `Gelecek deneme sınavında toplam net hedefini ${Math.round((profile.lastExamNets?.totalNet || 60) + 3)} nete yükseltmek`,
      ],
      nextMeetingChecklist: [
        '1. Neti düşen derslerin yanlış soru çözümlerinin kontrolü',
        '2. Yanlış Defteri ve telafi soru bankası takibi',
        '3. Sonraki deneme sınavı süre yönetim analizi',
        '4. Önümüzdeki haftanın güncellenmiş çalışma programı onayı',
      ],
    });
  }
});

// Vite or Static file handling
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Eğitim Koçluğu Sunucusu http://localhost:${PORT} üzerinde çalışıyor.`);
  });
}

startServer();
