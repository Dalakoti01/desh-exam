import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mic, Calendar, FileText, CheckSquare, ExternalLink, ArrowRight, Sparkles, X } from 'lucide-react';
import { useJobsStore } from '../store/jobsStore';
import { useAuthStore } from '../store/authStore';
import { useLanguageStore } from '../store/languageStore';
import { mockJobs, mockAdmitCards, mockResults } from '../data/mockData';

const HomePage: React.FC = () => {
  const [isVoiceSearch, setIsVoiceSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { jobs, fetchJobs, getPersonalizedJobs, searchJobs } = useJobsStore();
  const { isLoggedIn, user } = useAuthStore();
  const { language } = useLanguageStore();
  const [showPersonalized] = useState(true);
  const [displayedJobs, setDisplayedJobs] = useState<typeof jobs>([]);
  const [displayedResults, setDisplayedResults] = useState(mockResults.slice(0, 10));
  const [displayedAdmitCards, setDisplayedAdmitCards] = useState(mockAdmitCards.slice(0, 10));
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (isLoggedIn && user && showPersonalized) {
      const personalizedJobs = getPersonalizedJobs(
        user.age,
        user.education,
        user.gender,
        user.region
      );
      setDisplayedJobs(personalizedJobs);
    } else {
      setDisplayedJobs(jobs.slice(0, 10));
    }
  }, [isLoggedIn, user, jobs, getPersonalizedJobs, showPersonalized]);

  const toggleVoiceSearch = () => {
    setIsVoiceSearch(!isVoiceSearch);
    if (!isVoiceSearch) {
      setTimeout(() => setIsVoiceSearch(false), 3000);
    }
  };

  const generateDemoAnswer = (query: string): string => {
    const queryLower = query.toLowerCase();
    const allJobs = [...mockJobs, ...jobs];
    const relevantJobs = allJobs.filter(job =>
      job.title.toLowerCase().includes(queryLower) ||
      job.organization.toLowerCase().includes(queryLower) ||
      job.category?.toLowerCase().includes(queryLower)
    );
    const relevantResults = mockResults.filter(result =>
      result.examName?.toLowerCase().includes(queryLower) ||
      result.category?.toLowerCase().includes(queryLower)
    );
    const relevantAdmitCards = mockAdmitCards.filter(card =>
      card.examName?.toLowerCase().includes(queryLower) ||
      card.category?.toLowerCase().includes(queryLower)
    );

    if (queryLower.includes('exam date') || (queryLower.includes('date') && queryLower.includes('cds'))) {
      return 'The UPSC CDS-I 2026 examination is scheduled for 12 April 2026. Applications can be submitted between 10 December 2025 and 30 December 2025. Please refer to the official UPSC notification for detailed schedule and instructions.';
    }

    if (queryLower.includes('age limit') || queryLower.includes('age')) {
      return 'Age limits vary by examination. For UPSC CDS-I, the age limit ranges from 19 to 24 years depending on the academy. For SSC GD Constable, the age limit is 18 to 23 years with relaxation for reserved categories. Always check the exact notification for precise cut-off dates.';
    }

    if (queryLower.includes('eligibility')) {
      if (relevantJobs.length > 0) {
        const job = relevantJobs[0];
        return `For ${job.title} by ${job.organization}, eligibility includes: ${job.eligibility || 'Please refer to the official notification for complete eligibility details.'}`;
      }
      return 'Eligibility criteria generally include educational qualifications, age limits, and sometimes physical standards. Refer to the specific notification for detailed requirements.';
    }

    if (queryLower.includes('result')) {
      if (relevantResults.length > 0) {
        const result = relevantResults[0];
        return `The ${result.examName} (${result.resultType}) was declared on ${result.resultDate}. Candidates can download it from the official website of ${result.organization}.`;
      }
      return 'Several exam results are available, including UP Police SI Final Result 2025 and SSC CGL 2024 Final Result. Visit the respective official portals to check your scorecards.';
    }

    if (queryLower.includes('admit card')) {
      if (relevantAdmitCards.length > 0) {
        const card = relevantAdmitCards[0];
        return `Admit card for ${card.examName} is available. The exam is scheduled on ${new Date(card.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}. Download it from the official site of ${card.organization}.`;
      }
      return 'Admit cards are typically released 1-2 weeks before the exam. Keep visiting the official website for updates and ensure you carry a printed copy with valid ID proof.';
    }

    if (queryLower.includes('fee')) {
      if (relevantJobs.length > 0) {
        const job = relevantJobs[0];
        const fee = job.applicationFee;
        if (fee) {
          return `Application fee for ${job.title}: General - ${fee.general}, SC/ST - ${fee.scSt}, Female - ${fee.female}. Payment modes: ${fee.paymentMode?.join(', ') || 'online methods'}.`;
        }
      }
      return 'Application fees differ by exam. UPSC exams usually charge ₹200 for General category (SC/ST/Female exempt). SSC exams often charge ₹100. Confirm from the official notification.';
    }

    if (relevantJobs.length > 0) {
      const job = relevantJobs[0];
      return `${job.title} by ${job.organization} is open with ${job.totalPosts || 'multiple'} posts. Last application date: ${new Date(job.lastDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}. Please review the notification for full details.`;
    }

    if (relevantResults.length > 0) {
      const result = relevantResults[0];
      return `${result.examName} result (${result.resultType}) was published on ${result.resultDate}. Check the official website of ${result.organization}.`;
    }

    if (relevantAdmitCards.length > 0) {
      const card = relevantAdmitCards[0];
      return `Admit card for ${card.examName} is available. Exam date: ${new Date(card.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
    }

    return 'I found relevant information in our database about government jobs, results, and admit cards. Please mention specific details (like exam name, age limit, results, admit card) so I can provide a more detailed answer.';
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    const queryLower = query.toLowerCase();
    const wordCount = query.split(/\s+/).length;
    const isLongQuery = wordCount > 6 || query.length > 40;

    // Check if query directly matches any listing titles of the three columns
    const matchesJobTitle = jobs.some(job =>
      job.title.toLowerCase().includes(queryLower) ||
      job.organization.toLowerCase().includes(queryLower)
    );

    const matchesResultTitle = mockResults.some(result =>
      result.examName?.toLowerCase().includes(queryLower) ||
      result.resultType?.toLowerCase().includes(queryLower)
    );

    const matchesAdmitTitle = mockAdmitCards.some(card =>
      card.examName?.toLowerCase().includes(queryLower)
    );

    const directListingMatch = matchesJobTitle || matchesResultTitle || matchesAdmitTitle;

    if (directListingMatch && !isLongQuery) {
      // Case 1: Direct keyword from listings → filter/sort columns (jobs) only
      searchJobs(query);
      setDisplayedJobs(jobs.filter(job => 
        job.title.toLowerCase().includes(queryLower) ||
        job.organization.toLowerCase().includes(queryLower) ||
        job.description.toLowerCase().includes(queryLower)
      ));
      setDisplayedResults(mockResults
        .filter(result =>
          result.examName?.toLowerCase().includes(queryLower) ||
          result.resultType?.toLowerCase().includes(queryLower)
        )
        .slice(0, 10)
      );
      setDisplayedAdmitCards(mockAdmitCards
        .filter(card =>
          card.examName?.toLowerCase().includes(queryLower)
        )
        .slice(0, 10)
      );
      setAiAnswer(null);
    } else {
      // Case 2: Lengthy or indirect/content-based query → show AI-style answer only
      const answer = generateDemoAnswer(query);
      setAiAnswer(answer);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Hero Section */}
      <section className="mb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-900 mb-3">
            {language === 'en' ? (
              <>Find Your Perfect <span style={{ color: '#ef4444' }}>Government Job</span></>
            ) : (
              <>अपनी आदर्श <span style={{ color: '#ef4444' }}>सरकारी नौकरी</span> खोजें</>
            )}
          </h1>
          <p className="text-neutral-600 max-w-2xl mx-auto text-sm sm:text-base">
            {language === 'en' 
              ? 'Your one-stop platform for all government job notifications, exam results, admit cards, and more.'
              : 'सभी सरकारी नौकरी अधिसूचनाओं, परीक्षा परिणामों, प्रवेश पत्रों और अधिक के लिए आपका वन-स्टॉप प्लेटफॉर्म।'
            }
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="flex items-center border-2 border-primary rounded-xl overflow-hidden shadow-sm bg-white">
              <input
                type="text"
                placeholder={language === 'en' ? "Ask anything.  Eg- what is the age limit for SSC GD" : "कुछ भी पूछें।\nजैसे- SSC GD की आयु सीमा क्या है"}
                className="w-full px-4 py-2.5 focus:outline-none text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                onClick={toggleVoiceSearch}
                className={`p-2.5 ${isVoiceSearch ? 'text-accent' : 'text-neutral-500'} hover:text-primary transition-colors`}
                aria-label="Voice search"
              >
                <Mic size={18} />
              </button>
              <button
                type="submit"
                className="bg-primary px-4 py-2.5 text-white hover:bg-primary-dark transition-colors"
                aria-label="Search"
              >
                <Search size={18} />
              </button>
            </div>
            {isVoiceSearch && (
              <div className="absolute mt-2 inset-x-0 bg-white p-3 rounded-xl shadow-md border border-neutral-200 text-center text-xs">
                {language === 'en' ? 'Listening... Speak now' : 'सुन रहा हूं... अब बोलिए'}
              </div>
            )}
          </form>

        {aiAnswer && (
          <div className="mt-4 bg-white rounded-xl shadow-md border border-neutral-200 p-6 relative">
            <button
              onClick={() => setAiAnswer(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <div className="pr-8">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={20} className="text-primary" />
                <h3 className="text-lg font-semibold text-neutral-900">
                  {language === 'en' ? 'AI Answer' : 'AI उत्तर'}
                </h3>
              </div>
              <div className="text-neutral-700 whitespace-pre-wrap leading-relaxed">
                {aiAnswer}
              </div>
            </div>
          </div>
        )}
        </div>
      </section>

      {/* Hot Entries Section */}
      <section className="mb-8">
        <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text flex items-center">
              <span className="bg-gradient-to-r from-red-500 to-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold mr-3 shadow-lg animate-pulse">🔥 HOT ENTRIES</span>
            </h2>
            <Link to="/hot-entries" className="text-primary hover:text-primary-dark text-sm font-medium inline-flex items-center bg-primary/10 px-3 py-1 rounded-lg">
              {language === 'en' ? 'View All' : 'सभी देखें'} <ArrowRight size={14} className="ml-1" />
              </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Hot Entries - Mixed Categories - Only 4 items total */}
            {[
              // First 2 jobs
              ...displayedJobs.slice(0, 2).map((job: any) => ({
                id: `job-${job.id}`,
                type: 'job',
                data: job,
                icon: <Calendar size={16} className="text-primary" />,
                title: job.title,
                subtitle: job.organization,
                isNew: job.isNew,
                bgClass: 'bg-white',
                borderClass: 'border-gray-200'
              })),
              // 1 result
              ...mockResults.slice(0, 1).map((result: { id: string; examName: string; resultType: string; downloadLink: string }) => ({
                id: `result-${result.id}`,
                type: 'result',
                data: result,
                icon: <CheckSquare size={16} className="text-accent" />,
                title: result.examName,
                subtitle: result.resultType,
                isNew: false,
                bgClass: 'bg-white',
                borderClass: 'border-gray-200'
              })),
              // 1 admit card
              ...mockAdmitCards.slice(0, 1).map((card: { id: string; examName: string; examDate: string; downloadLink: string }) => ({
                id: `card-${card.id}`,
                type: 'admit',
                data: card,
                icon: <FileText size={16} className="text-primary" />,
                title: card.examName,
                subtitle: `Exam: ${card.examDate}`,
                isNew: false,
                bgClass: 'bg-white',
                borderClass: 'border-gray-200'
              }))
            ].slice(0, 4).map((item) => (
              <div key={item.id} className={`${item.bgClass} rounded-lg p-3 border ${item.borderClass} hover:shadow-md transition-all duration-200 hover:scale-105`}>
                <div className="flex items-center justify-center mb-2">
                  {item.icon}
                </div>
                <p className="text-xs font-medium text-text text-center line-clamp-2 mb-2">{item.title}</p>
                <p className="text-xs text-text-secondary text-center truncate">{item.subtitle}</p>
                {item.isNew && (
                  <div className="flex justify-center mt-2">
                    <span className="badge-new text-xs">New</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Area - Three Parallel Sections (Bottom Left) */}
      <div className="flex flex-col md:flex-row gap-6 mt-10">
          {/* Three Columns: Latest Jobs, Results, Admit Cards */}
        <div className="flex flex-1 gap-4 justify-start w-full">
          {/* Latest Jobs */}
          <div className="card flex-1 min-w-0">
            <div className="rounded-t-xl p-3 bg-[#6EC1D1]" style={{ minHeight: '48px' }}>
              <h2 className="text-sm font-semibold text-white text-center">Latest Jobs</h2>
            </div>
            <div className="space-y-2 p-3">
              {displayedJobs.slice(0, 10).map((job: any) => (
                <div key={job.id} className="border-b border-gray-100 pb-2 last:border-b-0 last:pb-0 hover:bg-neutral-50 rounded px-2 py-1 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium line-clamp-2 mb-1">
                        <Link to={`/jobs/${job.id}`} className="hover:text-primary transition-colors text-neutral-900">
                          {job.title}
                        </Link>
                      </h3>
                      <div className="flex items-center text-xs text-neutral-500">
                        <Calendar size={12} className="mr-1" />
                        <span>Last Date: {new Date(job.lastDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link 
                        to={`/jobs/${job.id}`} 
                        className="text-primary hover:text-primary-dark text-xs font-medium"
                        title="View Details"
                      >
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-neutral-200">
              <Link to="/jobs" className="text-primary hover:text-primary-dark flex items-center text-xs font-medium justify-center">
                {language === 'en' ? 'View All Jobs' : 'सभी नौकरियां देखें'} <ArrowRight size={12} className="ml-1" />
              </Link>
            </div>
          </div>
          {/* Results */}
          <div className="card flex-1 min-w-0">
            <div className="rounded-t-xl p-3 bg-[#6EC1D1]" style={{ minHeight: '48px' }}>
              <h2 className="text-sm font-semibold text-white text-center">Results</h2>
            </div>
            <div className="space-y-2 p-3">
              {displayedResults.slice(0, 10).map((result: any) => (
                <div key={result.id} className="border-b border-gray-100 pb-2 last:border-b-0 last:pb-0 hover:bg-neutral-50 rounded px-2 py-1 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium line-clamp-2 mb-1">
                        <Link to={`/results/${result.id}`} className="hover:text-primary transition-colors text-neutral-900">
                          {result.examName} – {result.resultType}
                        </Link>
                      </h3>
                      <div className="flex items-center text-xs text-neutral-500">
                        <Calendar size={12} className="mr-1" />
                        <span>Result Date: {result.resultDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link 
                        to={`/results/${result.id}`} 
                        className="text-primary hover:text-primary-dark text-xs font-medium"
                        title="View Details"
                      >
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-neutral-200">
              <Link to="/results" className="text-primary hover:text-primary-dark flex items-center text-xs font-medium justify-center">
                {language === 'en' ? 'View All Results' : 'सभी परिणाम देखें'} <ArrowRight size={12} className="ml-1" />
              </Link>
            </div>
          </div>
          {/* Admit Cards */}
          <div className="card flex-1 min-w-0">
            <div className="rounded-t-xl p-3 bg-[#6EC1D1]" style={{ minHeight: '48px' }}>
              <h2 className="text-sm font-semibold text-white text-center">Admit Cards</h2>
            </div>
            <div className="space-y-2 p-3">
              {displayedAdmitCards.slice(0, 10).map((card: any) => (
                <div key={card.id} className="border-b border-gray-100 pb-2 last:border-b-0 last:pb-0 hover:bg-neutral-50 rounded px-2 py-1 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium line-clamp-2 mb-1">
                        <Link to={`/admit-cards/${card.id}`} className="hover:text-primary transition-colors text-neutral-900">
                          {card.examName}
                        </Link>
                      </h3>
                      <div className="flex items-center text-xs text-neutral-500">
                        <Calendar size={12} className="mr-1" />
                        <span>Exam Date: {new Date(card.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link 
                        to={`/admit-cards/${card.id}`} 
                        className="text-primary hover:text-primary-dark text-xs font-medium"
                        title="View Details"
                      >
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-neutral-200">
              <Link to="/admit-cards" className="text-primary hover:text-primary-dark flex items-center text-xs font-medium justify-center">
                {language === 'en' ? 'View All Admit Cards' : 'सभी एडमिट कार्ड देखें'} <ArrowRight size={12} className="ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <section className="mt-8">
        <div className="bg-primary-light rounded-lg p-4 md:p-6 text-center">
          <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3">
            {language === 'en' 
              ? 'Get Personalized Job Recommendations'
              : 'व्यक्तिगत नौकरी सिफारिशें प्राप्त करें'
            }
          </h2>
          <p className="text-neutral-700 mb-4 max-w-2xl mx-auto text-sm">
            {language === 'en'
              ? 'Sign up now to receive customized job alerts based on your qualifications and preferences.'
              : 'अपनी योग्यता और प्राथमिकताओं के आधार पर अनुकूलित नौकरी अलर्ट प्राप्त करने के लिए अभी साइन अप करें।'
            }
          </p>
          {!isLoggedIn ? (
            <div className="relative">
            <Link to="/signup" className="btn btn-primary text-sm">
              {language === 'en' ? 'Create Your Free Account' : 'अपना मुफ्त खाता बनाएं'}
            </Link>
            </div>
          ) : (
            <Link to="/profile" className="btn btn-primary text-sm">
              {language === 'en' ? 'Update Your Profile' : 'अपनी प्रोफ़ाइल अपडेट करें'}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;