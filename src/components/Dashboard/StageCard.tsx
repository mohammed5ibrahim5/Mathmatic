import { Stage } from '../../types/database';
import { BookOpen, GraduationCap, Award } from 'lucide-react';

interface StageCardProps {
  stage: Stage;
  onClick: () => void;
}

export function StageCard({ stage, onClick }: StageCardProps) {
  const getIcon = () => {
    switch (stage.order_number) {
      case 1:
        return <BookOpen className="w-12 h-12 text-white" />;
      case 2:
        return <GraduationCap className="w-12 h-12 text-white" />;
      case 3:
        return <Award className="w-12 h-12 text-white" />;
      default:
        return <BookOpen className="w-12 h-12 text-white" />;
    }
  };

  const getGradient = () => {
    switch (stage.order_number) {
      case 1:
        return 'from-blue-500 to-blue-600';
      case 2:
        return 'from-green-500 to-green-600';
      case 3:
        return 'from-orange-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden group"
    >
      <div className={`bg-gradient-to-br ${getGradient()} p-8 flex items-center justify-center transform group-hover:scale-105 transition-transform`}>
        {getIcon()}
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{stage.name_ar}</h3>
        <p className="text-gray-600">اضغط للدخول إلى المرحلة</p>
      </div>
    </div>
  );
}
