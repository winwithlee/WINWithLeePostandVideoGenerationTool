import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import PostGeneratorForm from './components/PostGeneratorForm';
import GeneratedContent from './components/GeneratedContent';
import { generateViralVideo, generateViralImage } from './services/geminiService';
import { generateViralPost, generateCommentStack } from './services/claudeService';
import { POST_STYLES, VIDEO_STYLES, IMAGE_STYLES, COMMENT_STACK_OPTIONS, OUTPUT_TYPE_OPTIONS } from './constants';
import type { StyleOption } from './types';

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>('');
  const [postStyle, setPostStyle] = useState<StyleOption>(POST_STYLES[0]);
  const [commentCount, setCommentCount] = useState<StyleOption>(COMMENT_STACK_OPTIONS[0]);
  const [outputType, setOutputType] = useState<StyleOption>(OUTPUT_TYPE_OPTIONS[0]);
  const [videoStyle, setVideoStyle] = useState<StyleOption>(VIDEO_STYLES[0]);
  const [imageStyle, setImageStyle] = useState<StyleOption>(IMAGE_STYLES[0]);
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null);

  const [generatedPost, setGeneratedPost] = useState<string | null>(null);
  const [generatedComments, setGeneratedComments] = useState<string[] | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (generatedVideoUrl && generatedVideoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(generatedVideoUrl);
      }
    };
  }, [generatedVideoUrl]);

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) {
      setError('Please provide a topic, URL, or upload a video.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedPost(null);
    setGeneratedComments(null);
    setGeneratedImageUrl(null);
    
    // Revoke previous URL if it exists
    if (generatedVideoUrl && generatedVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(generatedVideoUrl);
    }
    setGeneratedVideoUrl(null);
    
    const onVideoProgress = (message: string) => {
      setLoadingMessage(message);
    };

    try {
      // --- 1. Generate Post ---
      setLoadingMessage('Crafting the perfect post...');
      const post = await generateViralPost(topic, postStyle.label);
      setGeneratedPost(post);

      // --- 2. Generate Comments and Media in Parallel ---
      const numComments = parseInt(commentCount.value, 10);
      const commentPromise = numComments > 0
        ? (setLoadingMessage('Generating comment stack...'), generateCommentStack(topic, post, numComments))
        : Promise.resolve(null);
      
      let mediaPromise: Promise<void>;
      if (uploadedVideo) {
        mediaPromise = Promise.resolve().then(() => {
          setGeneratedVideoUrl(URL.createObjectURL(uploadedVideo));
        });
      } else if (outputType.value === 'image') {
        setLoadingMessage('Creating your viral image...');
        mediaPromise = generateViralImage(topic, imageStyle.label).then(setGeneratedImageUrl);
      } else { // video
        onVideoProgress('Warming up the video AI...');
        mediaPromise = generateViralVideo(topic, videoStyle.label, onVideoProgress).then(setGeneratedVideoUrl);
      }
      
      const [comments] = await Promise.all([commentPromise, mediaPromise]);
      
      if (comments) {
        setGeneratedComments(comments);
      }

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [topic, postStyle, videoStyle, imageStyle, outputType, commentCount, uploadedVideo, generatedVideoUrl]);

  const handleRegenerateMedia = useCallback(async () => {
    if (!topic.trim()) {
      setError('Cannot regenerate media without a topic.');
      return;
    }
    if (uploadedVideo) {
      // This case should not happen if the button is disabled, but as a safeguard.
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);
    
    // Revoke previous URL if it exists
    if (generatedVideoUrl && generatedVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(generatedVideoUrl);
    }
    setGeneratedVideoUrl(null);
    
    const onVideoProgress = (message: string) => {
      setLoadingMessage(message);
    };

    try {
      if (outputType.value === 'image') {
        setLoadingMessage('Re-creating your viral image...');
        const imageUrl = await generateViralImage(topic, imageStyle.label);
        setGeneratedImageUrl(imageUrl);
      } else { // video
        onVideoProgress('Warming up the video AI again...');
        const videoUrl = await generateViralVideo(topic, videoStyle.label, onVideoProgress);
        setGeneratedVideoUrl(videoUrl);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during regeneration.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [topic, videoStyle, imageStyle, outputType, uploadedVideo, generatedVideoUrl]);

  return (
    <div className="min-h-screen bg-black font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        <div className="my-6 text-center">
          <a
            href="https://bit.ly/Zeroto10M"
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold bg-gradient-to-r from-yellow-400 to-amber-500 text-transparent bg-clip-text hover:underline transition-all duration-300"
          >
            GO VIRAL ON FACEBOOK AND GET PAID TO POST
          </a>
        </div>
        <main>
          <PostGeneratorForm
            topic={topic}
            setTopic={setTopic}
            postStyle={postStyle}
            setPostStyle={setPostStyle}
            videoStyle={videoStyle}
            setVideoStyle={setVideoStyle}
            imageStyle={imageStyle}
            setImageStyle={setImageStyle}
            outputType={outputType}
            setOutputType={setOutputType}
            commentCount={commentCount}
            setCommentCount={setCommentCount}
            uploadedVideo={uploadedVideo}
            setUploadedVideo={setUploadedVideo}
            onSubmit={handleGenerate}
            isLoading={isLoading}
          />
          <GeneratedContent
            post={generatedPost}
            comments={generatedComments}
            videoUrl={generatedVideoUrl}
            imageUrl={generatedImageUrl}
            isLoading={isLoading}
            loadingMessage={loadingMessage}
            error={error}
            onRegenerateMedia={handleRegenerateMedia}
            isRegenerationDisabled={!!uploadedVideo}
          />
        </main>
      </div>
    </div>
  );
};

export default App;
