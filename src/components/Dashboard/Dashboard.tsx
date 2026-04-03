import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Stage, Year, Term, Payment } from '../../types/database';
import { StageCard } from './StageCard';
import { TermContent } from './TermContent';
import { LogOut, User, BookOpen } from 'lucide-react';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [stages, setStages] = useState<Stage[]>([]);
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [years, setYears] = useState<Year[]>([]);
  const [selectedYear, setSelectedYear] = useState<Year | null>(null);
  const [terms, setTerms] = useState<Term[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    loadStages();
    loadPayments();
    loadUserProfile();
  }, []);

  useEffect(() => {
    if (selectedStage) {
      loadYears(selectedStage.id);
    }
  }, [selectedStage]);

  useEffect(() => {
    if (selectedYear) {
      loadTerms(selectedYear.id);
    }
  }, [selectedYear]);

  const loadStages = async () => {
    const { data } = await supabase
      .from('stages')
      .select('*')
      .order('order_number');
    if (data) setStages(data);
  };

  const loadYears = async (stageId: string) => {
    const { data } = await supabase
      .from('years')
      .select('*')
      .eq('stage_id', stageId)
      .order('year_number');
    if (data) setYears(data);
  };

  const loadTerms = async (yearId: string) => {
    const { data } = await supabase
      .from('terms')
      .select('*')
      .eq('year_id', yearId)
      .order('term_number');
    if (data) setTerms(data);
  };

  const loadPayments = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'completed');
    if (data) setPayments(data);
  };

  const loadUserProfile = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (data) setUserProfile(data);
  };

  const hasAccessToTerm = (termId: string) => {
    return payments.some(p => p.term_id === termId);
  };

  const handleBackToStages = () => {
    setSelectedStage(null);
    setSelectedYear(null);
    setSelectedTerm(null);
    setYears([]);
    setTerms([]);
  };

  const handleBackToYears = () => {
    setSelectedYear(null);
    setSelectedTerm(null);
    setTerms([]);
  };

  const handleBackToTerms = () => {
    setSelectedTerm(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50" dir="rtl">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">المنصة التعليمية</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
                <User className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {userProfile?.full_name || user?.email}
                </span>
              </div>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                <LogOut className="w-5 h-5" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedStage && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">اختر المرحلة الدراسية</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stages.map((stage) => (
                <StageCard
                  key={stage.id}
                  stage={stage}
                  onClick={() => setSelectedStage(stage)}
                />
              ))}
            </div>
          </div>
        )}

        {selectedStage && !selectedYear && (
          <div>
            <button
              onClick={handleBackToStages}
              className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
            >
              ← العودة للمراحل
            </button>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">{selectedStage.name_ar}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {years.map((year) => (
                <div
                  key={year.id}
                  onClick={() => setSelectedYear(year)}
                  className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition cursor-pointer border-2 border-transparent hover:border-blue-500"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{year.name_ar}</h3>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedYear && !selectedTerm && (
          <div>
            <button
              onClick={handleBackToYears}
              className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
            >
              ← العودة للسنوات
            </button>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">{selectedYear.name_ar}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {terms.map((term) => (
                <div
                  key={term.id}
                  onClick={() => setSelectedTerm(term)}
                  className={`bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition cursor-pointer border-2 ${
                    hasAccessToTerm(term.id)
                      ? 'border-green-500'
                      : 'border-gray-200 hover:border-blue-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{term.name_ar}</h3>
                    {hasAccessToTerm(term.id) && (
                      <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
                        مفعّل
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-blue-600">{term.price} جنيه</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTerm && (
          <TermContent
            term={selectedTerm}
            hasAccess={hasAccessToTerm(selectedTerm.id)}
            onBack={handleBackToTerms}
            onPaymentComplete={loadPayments}
          />
        )}
      </main>
    </div>
  );
}
