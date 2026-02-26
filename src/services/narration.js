/**
 * Voice Narration Service
 *
 * Integrates with ElevenLabs (or similar) for optional audio narration.
 * Clean toggle UI, calm/authoritative executive tone.
 * Does not autoplay aggressively.
 */

// Configure ElevenLabs API key and voice ID
const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY || '';
const ELEVENLABS_VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB'; // "Adam" - calm, authoritative

let currentAudio = null;
let isEnabled = false;
let audioCache = new Map();

export function isNarrationEnabled() {
  return isEnabled;
}

export function toggleNarration() {
  isEnabled = !isEnabled;
  if (!isEnabled && currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  return isEnabled;
}

export function setNarrationEnabled(enabled) {
  isEnabled = enabled;
  if (!isEnabled && currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

/**
 * Speak narration text for a screen.
 * Uses ElevenLabs API if configured, falls back to Web Speech API.
 */
export async function speakNarration(text) {
  if (!isEnabled || !text) return;

  // Stop any currently playing narration
  stopNarration();

  // Try ElevenLabs first
  if (ELEVENLABS_API_KEY) {
    try {
      await speakWithElevenLabs(text);
      return;
    } catch (e) {
      console.warn('ElevenLabs narration failed, falling back to Web Speech:', e);
    }
  }

  // Fallback to Web Speech API
  speakWithWebSpeech(text);
}

async function speakWithElevenLabs(text) {
  // Check cache
  const cacheKey = text.substring(0, 50);
  if (audioCache.has(cacheKey)) {
    const audio = audioCache.get(cacheKey);
    audio.currentTime = 0;
    currentAudio = audio;
    await audio.play();
    return;
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.75,
          similarity_boost: 0.75,
          style: 0.5,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) throw new Error(`ElevenLabs API error: ${response.status}`);

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);

  // Cache the audio
  audioCache.set(cacheKey, audio);

  currentAudio = audio;
  await audio.play();
}

function speakWithWebSpeech(text) {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9;
  utterance.pitch = 0.95;
  utterance.volume = 0.8;

  // Try to find a calm, professional-sounding voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) => v.name.includes('Daniel') || v.name.includes('Alex') || v.name.includes('Google US English')
  );
  if (preferred) utterance.voice = preferred;

  currentAudio = { pause: () => window.speechSynthesis.cancel(), currentTime: 0 };
  window.speechSynthesis.speak(utterance);
}

export function stopNarration() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
