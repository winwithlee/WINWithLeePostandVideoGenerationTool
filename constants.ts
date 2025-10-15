import type { StyleOption } from './types';

export const POST_STYLES: StyleOption[] = [
  { value: 'funny', label: 'Funny / Humorous' },
  { value: 'serious', label: 'Serious / Formal' },
  { value: 'expert', label: 'Expert / Informative' },
  { value: 'friendly', label: 'Friendly / Casual' },
  { value: 'inspirational', label: 'Inspirational / Motivational' },
  { value: 'provocative', label: 'Provocative / Edgy' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'question', label: 'Question-Based' },
  { value: 'sales', label: 'Sales-Oriented' },
  { value: 'supportive', label: 'Supportive / Empathetic' },
];

export const VIDEO_STYLES: StyleOption[] = [
  { value: 'cartoon', label: 'Cartoon' },
  { value: 'realistic', label: 'Realistic' },
  { value: 'futuristic', label: 'Futuristic' },
  { value: 'ancient', label: 'Ancient' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'drone-footage', label: 'Drone Footage' },
  { value: 'vintage-film', label: 'Vintage Film' },
  { value: 'stop-motion', label: 'Stop Motion' },
  { value: 'psychedelic-animation', label: 'Psychedelic Animation' },
  { value: 'documentary-style', label: 'Documentary Style' },
];

export const IMAGE_STYLES: StyleOption[] = [
    { value: 'photorealistic', label: 'Photorealistic' },
    { value: 'digital-art', label: 'Digital Art' },
    { value: '3d-render', label: '3D Render' },
    { value: 'pixel-art', label: 'Pixel Art' },
    { value: 'fantasy-art', label: 'Fantasy Art' },
    { value: 'cyberpunk', label: 'Cyberpunk' },
    { value: 'watercolor', label: 'Watercolor' },
    { value: 'anime', label: 'Anime' },
    { value: 'cartoon', label: 'Cartoon' },
    { value: 'minimalist', label: 'Minimalist' },
];

export const COMMENT_STACK_OPTIONS: StyleOption[] = [
    { value: '0', label: 'None' },
    { value: '3', label: '3 Comments' },
    { value: '5', label: '5 Comments' },
    { value: '7', label: '7 Comments' },
    { value: '10', label: '10 Comments' },
];

export const OUTPUT_TYPE_OPTIONS: StyleOption[] = [
    { value: 'video', label: 'AI Video' },
    { value: 'image', label: 'AI Image' },
];