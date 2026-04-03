import { useEffect, useState } from 'react';
import { Term, Lecture } from '../../types/database';
import { supabase } from '../../lib/supabase';
import { Lock, PlayCircle, CheckCircle } from 'lucide-react';
import { PaymentModal } from './PaymentModal';
import { VideoPlayer } from './VideoPlayer';

interface TermContentProps {
  term: Term;
  hasAccess: boolean;
  onBack: () => void;
  onPaymentComplete: () => void;
}

export function TermContent({ term, hasAccess, onBack, onPaymentComplete }: TermContentProps) {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLectures();
  }, [term.id]);

  const loadLectures = async () => {
    setLoading(true);
    if (hasAccess) {
      const { data } = await supabase
        .from('lectures')
        .select('*')
        .eq('term_id', term.id)
        .order('order_number');
      if (data) setLectures(data);
    }
    setLoading(false);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    onPaymentComplete();
  };

  if (!hasAccess) {
    return (
      <div>
        <button
          onClick={onBack}
          className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
        >
          ← العودة
        </button>

        <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto text-center">
          <div className="bg-yellow-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{term.name_ar}</h2>
          <p className="text-gray-600 mb-6">
            هذا المحتوى مقفل. يجب عليك الدفع للوصول إلى المحاضرات
          </p>
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-600 mb-2">السعر</p>
            <p className="text-4xl font-bold text-blue-600">{term.price} جنيه</p>
          </div>
          <button
            onClick={() => setShowPaymentModal(true)}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition text-lg"
          >
            ادفع الآن
          </button>
        </div>

        {showPaymentModal && (
          <PaymentModal
            term={term}
            onClose={() => setShowPaymentModal(false)}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </div>
    );
  }

  if (selectedLecture) {
    return (
      <VideoPlayer
        lecture={selectedLecture}
        onBack={() => setSelectedLecture(null)}
      />
    );
  }

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
      >
        ← العودة
      </button>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{term.name_ar}</h2>
            <p className="text-gray-600">محتوى الترم مفتوح لك</p>
          </div>
          <div className="bg-green-100 p-3 rounded-full">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">جاري تحميل المحاضرات...</p>
        </div>
      ) : lectures.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <p className="text-gray-600 text-lg">لا توجد محاضرات متاحة حالياً</p>
          <p className="text-gray-500 text-sm mt-2">سيتم إضافة المحاضرات قريباً</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lectures.map((lecture, index) => (
            <div
              key={lecture.id}
              onClick={() => setSelectedLecture(lecture)}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition cursor-pointer overflow-hidden group"
            >
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 flex items-center justify-center h-32 relative">
                <PlayCircle className="w-16 h-16 text-white opacity-80 group-hover:opacity-100 transition" />
                <span className="absolute top-3 left-3 bg-white text-blue-600 text-xs font-bold px-3 py-1 rounded-full">
                  #{index + 1}
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{lecture.title}</h3>
                {lecture.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{lecture.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
