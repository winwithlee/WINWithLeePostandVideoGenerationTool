import React, { useState, useRef } from 'react';
import type { StyleOption } from '../types';
import { POST_STYLES, VIDEO_STYLES, IMAGE_STYLES, COMMENT_STACK_OPTIONS, OUTPUT_TYPE_OPTIONS } from '../constants';
import StyleSelector from './StyleSelector';
import { SparklesIcon } from './icons/SparklesIcon';
import { TextIcon } from './icons/TextIcon';
import { YouTubeIcon } from './icons/YouTubeIcon';
import { UploadIcon } from './icons/UploadIcon';

type InputType = 'topic' | 'youtube' | 'upload';

interface PostGeneratorFormProps {
  topic: string;
  setTopic: (topic: string) => void;
  postStyle: StyleOption;
  setPostStyle: (style: StyleOption) => void;
  videoStyle: StyleOption;
  setVideoStyle: (style: StyleOption) => void;
  imageStyle: StyleOption;
  setImageStyle: (style: StyleOption) => void;
  outputType: StyleOption;
  setOutputType: (style: StyleOption) => void;
  commentCount: StyleOption;
  setCommentCount: (option: StyleOption) => void;
  uploadedVideo: File | null;
  setUploadedVideo: (file: File | null) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const PostGeneratorForm: React.FC<PostGeneratorFormProps> = ({
  topic,
  setTopic,
  postStyle,
  setPostStyle,
  videoStyle,
  setVideoStyle,
  imageStyle,
  setImageStyle,
  outputType,
  setOutputType,
  commentCount,
  setCommentCount,
  uploadedVideo,
  setUploadedVideo,
  onSubmit,
  isLoading,
}) => {
  const [inputType, setInputType] = useState<InputType>('topic');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedVideo(file);
      setTopic(file.name); // Use filename as topic
    }
  };
  
  const renderInput = () => {
    switch (inputType) {
      case 'youtube':
        return (
          <>
            <input
              id="youtube"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., https://www.youtube.com/watch?v=..."
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-shadow"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-2">Note: AI cannot directly access YouTube URLs. The URL will be used as the topic for content generation.</p>
          </>
        );
      case 'upload':
          return (
            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="video/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="w-full bg-gray-700 hover:bg-gray-600 border border-dashed border-gray-500 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all flex items-center justify-center gap-2"
              >
                <UploadIcon className="w-5 h-5" />
                {uploadedVideo ? 'Change Video' : 'Click to Upload Video'}
              </button>
              {uploadedVideo && <p className="text-sm text-gray-400 mt-2 text-center">Selected: {uploadedVideo.name}</p>}
            </div>
          );
      case 'topic':
      default:
        return (
          <input
            id="topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., The future of space travel"
            className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-shadow"
            disabled={isLoading}
          />
        );
    }
  };

  const InputTypeButton: React.FC<{ type: InputType; label: string; icon: React.ReactNode }> = ({ type, label, icon }) => (
    <button
        onClick={() => {
            setInputType(type);
            setTopic('');
            setUploadedVideo(null);
        }}
        disabled={isLoading}
        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 focus:outline-none focus:z-10 ${
        inputType === type
            ? 'bg-gray-800 text-yellow-400 border-b-2 border-yellow-400'
            : 'bg-transparent text-gray-400 hover:bg-gray-700/50'
        }`}
    >
        {icon}
        {label}
    </button>
  );

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl border border-gray-700 space-y-6">
      <div>
        <label className="block text-lg font-semibold mb-3 text-gray-300">
          1. Provide Your Content Source
        </label>
        <div className="flex border-b border-gray-700">
            <InputTypeButton type="topic" label="Topic" icon={<TextIcon className="w-5 h-5" />} />
            <InputTypeButton type="youtube" label="YouTube URL" icon={<YouTubeIcon className="w-5 h-5" />} />
            <InputTypeButton type="upload" label="Upload Video" icon={<UploadIcon className="w-5 h-5" />} />
        </div>
        <div className="pt-4 bg-gray-800 p-4 rounded-b-lg">
            {renderInput()}
        </div>
      </div>

      <StyleSelector
        label="2. Choose a Post Style"
        options={POST_STYLES}
        selectedValue={postStyle}
        onChange={setPostStyle}
        disabled={isLoading}
      />
      
      <StyleSelector
        label="3. Generate a Comment Stack"
        options={COMMENT_STACK_OPTIONS}
        selectedValue={commentCount}
        onChange={setCommentCount}
        disabled={isLoading}
      />
      
      <div className={`space-y-6 ${uploadedVideo ? 'opacity-50' : ''} transition-opacity`}>
          <StyleSelector
            label="4. Choose AI Media Type"
            options={OUTPUT_TYPE_OPTIONS}
            selectedValue={outputType}
            onChange={setOutputType}
            disabled={isLoading || !!uploadedVideo}
          />
          
          {outputType.value === 'video' ? (
             <StyleSelector
                label="Video Style"
                options={VIDEO_STYLES}
                selectedValue={videoStyle}
                onChange={setVideoStyle}
                disabled={isLoading || !!uploadedVideo}
             />
          ) : (
            <StyleSelector
                label="Image Style"
                options={IMAGE_STYLES}
                selectedValue={imageStyle}
                onChange={setImageStyle}
                disabled={isLoading || !!uploadedVideo}
            />
          )}

          {uploadedVideo && <p className="text-xs text-gray-500 mt-2">AI Media Generation is disabled when a video is uploaded.</p>}
      </div>


      <button
        onClick={onSubmit}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-black font-bold py-3 px-4 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
      >
        <SparklesIcon className="w-5 h-5" />
        {isLoading ? 'Generating...' : 'Generate Viral Content'}
      </button>
    </div>
  );
};

export default PostGeneratorForm;