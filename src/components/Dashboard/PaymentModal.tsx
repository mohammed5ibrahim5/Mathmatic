import { useState } from 'react';
import { Term } from '../../types/database';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, CreditCard, AlertCircle } from 'lucide-react';

interface PaymentModalProps {
  term: Term;
  onClose: () => void;
  onSuccess: () => void;
}

export function PaymentModal({ term, onClose, onSuccess }: PaymentModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const { error: paymentError } = await supabase.from('payments').insert({
        user_id: user.id,
        term_id: term.id,
        amount: term.price,
        status: 'completed',
      });

      if (paymentError) {
        if (paymentError.code === '23505') {
          setError('لقد قمت بالدفع لهذا الترم من قبل');
        } else {
          setError('حدث خطأ في عملية الدفع');
        }
      } else {
        onSuccess();
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" dir="rtl">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-white" />
            <h2 className="text-2xl font-bold text-white">إتمام الدفع</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">تفاصيل الدفع</p>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{term.name_ar}</h3>
            <div className="flex justify-between items-center border-t border-gray-200 pt-3">
              <span className="text-gray-700 font-medium">المبلغ الإجمالي</span>
              <span className="text-3xl font-bold text-blue-600">{term.price} جنيه</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>ملاحظة:</strong> هذا نظام تجريبي. في النظام الحقيقي، سيتم دمج بوابة دفع إلكتروني.
              الضغط على "تأكيد الدفع\" سيمنحك وصولاً فورياً للمحتوى.
            </p>
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'جاري المعالجة...' : 'تأكيد الدفع'}
          </button>

          <button
            onClick={onClose}
            className="w-full mt-3 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
