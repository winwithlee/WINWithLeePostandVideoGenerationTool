import React, { useState } from 'react';
import { LoadingSpinner } from './icons/LoadingSpinner';
import { ChatBubbleIcon } from './icons/ChatBubbleIcon';
import { FacebookIcon } from './icons/FacebookIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { RefreshIcon } from './icons/RefreshIcon';


interface GeneratedContentProps {
  post: string | null;
  comments: string[] | null;
  videoUrl: string | null;
  imageUrl: string | null;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  onRegenerateMedia: () => void;
  isRegenerationDisabled: boolean;
}

const GeneratedContent: React.FC<GeneratedContentProps> = ({
  post,
  comments,
  videoUrl,
  imageUrl,
  isLoading,
  loadingMessage,
  error,
  onRegenerateMedia,
  isRegenerationDisabled,
}) => {
  const [postCopied, setPostCopied] = useState(false);
  const [commentsCopied, setCommentsCopied] = useState(false);

  const handleCopy = (text: string, type: 'post' | 'comments') => {
    navigator.clipboard.writeText(text);
    if (type === 'post') {
      setPostCopied(true);
      setTimeout(() => setPostCopied(false), 2000);
    } else {
      setCommentsCopied(true);
      setTimeout(() => setCommentsCopied(false), 2000);
    }
  };
  
  const ShareActions = () => (
     <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
        <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
          Share to Facebook
        </h2>
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center font-bold text-yellow-400">1</div>
                <a 
                    href={videoUrl || imageUrl || '#'} 
                    download={`win-with-lee-media.${videoUrl ? 'mp4' : 'jpg'}`}
                    className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all duration-300"
                >
                    <DownloadIcon className="w-5 h-5" />
                    Download Your Media
                </a>
            </div>
             <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center font-bold text-yellow-400">2</div>
                <button
                    onClick={() => {
                        handleCopy(post || '', 'post');
                        window.open('https://facebook.com', '_blank');
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all duration-300"
                >
                    <FacebookIcon className="w-5 h-5" />
                    {postCopied ? 'Copied!' : 'Copy Post & Open Facebook'}
                </button>
            </div>
             {comments && comments.length > 0 && (
                <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center font-bold text-yellow-400">3</div>
                    <button
                        onClick={() => handleCopy(comments.join('\n\n'), 'comments')}
                        className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all duration-300"
                    >
                        <ClipboardIcon className="w-5 h-5" />
                        {commentsCopied ? 'Copied!' : 'Copy Comments'}
                    </button>
                </div>
            )}
        </div>
     </div>
  );

  if (isLoading) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center bg-gray-800/50 p-8 rounded-2xl shadow-2xl border border-gray-700 min-h-[200px]">
        <LoadingSpinner className="w-12 h-12 text-yellow-400" />
        <p className="mt-4 text-lg text-gray-300 animate-pulse">{loadingMessage}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-2xl">
        <h3 className="font-bold text-lg mb-2">An Error Occurred</h3>
        <p>{error}</p>
      </div>
    );
  }

  const hasContent = post || videoUrl || imageUrl;

  if (!hasContent) {
    return null; // Nothing to display yet
  }

  return (
    <div className="mt-8 space-y-8">
      {hasContent && <ShareActions />}
      {videoUrl && (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
              Generated Video
            </h2>
            {!isRegenerationDisabled && (
              <button
                onClick={onRegenerateMedia}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Regenerate video"
              >
                <RefreshIcon className="w-4 h-4" />
                Regenerate
              </button>
            )}
          </div>
          <video
            src={videoUrl}
            controls
            className="w-full rounded-lg"
            autoPlay
            loop
            muted
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}
      {imageUrl && (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
           <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
              Generated Image
            </h2>
             {!isRegenerationDisabled && (
              <button
                onClick={onRegenerateMedia}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Regenerate image"
              >
                <RefreshIcon className="w-4 h-4" />
                Regenerate
              </button>
            )}
          </div>
          <img 
            src={imageUrl} 
            alt="AI generated content"
            className="w-full h-auto rounded-lg object-contain max-h-[512px] mx-auto"
          />
        </div>
      )}
      {post && (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
          <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
            Generated Post
          </h2>
          <p className="text-gray-200 whitespace-pre-wrap font-mono bg-gray-900 p-4 rounded-lg">{post}</p>
        </div>
      )}
      {comments && comments.length > 0 && (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
          <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
            Generated Comment Stack
          </h2>
          <div className="space-y-4">
            {comments.map((comment, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="bg-gray-700 rounded-full p-2">
                  <ChatBubbleIcon className="w-5 h-5 text-gray-400" />
                </div>
                <div className="bg-gray-900 p-3 rounded-lg flex-1">
                  <p className="text-gray-300">{`${index + 1}. ${comment}`}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneratedContent;
