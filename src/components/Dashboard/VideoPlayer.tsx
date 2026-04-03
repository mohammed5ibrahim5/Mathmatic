import { Lecture } from '../../types/database';
import { ArrowRight } from 'lucide-react';

interface VideoPlayerProps {
  lecture: Lecture;
  onBack: () => void;
}

export function VideoPlayer({ lecture, onBack }: VideoPlayerProps) {
  const getYoutubeEmbedUrl = (url: string) => {
    const videoId = extractYoutubeVideoId(url);
    if (!videoId) return '';
    return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&showinfo=0`;
  };

  const extractYoutubeVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  };

  const embedUrl = getYoutubeEmbedUrl(lecture.youtube_url);

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
      >
        <ArrowRight className="w-5 h-5" />
        العودة للمحاضرات
      </button>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={lecture.title}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <p>رابط الفيديو غير صحيح</p>
            </div>
          )}
        </div>

        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{lecture.title}</h1>
          {lecture.description && (
            <p className="text-gray-700 leading-relaxed">{lecture.description}</p>
          )}
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>ملاحظة:</strong> الفيديو محمي ولا يمكن تحميله. يمكنك مشاهدته فقط من خلال المنصة.
        </p>
      </div>
    </div>
  );
}
