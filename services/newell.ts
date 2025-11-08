/**
 * Newell AI Service
 * Integration with Newell AI Gateway for transcription and other AI features
 */

const NEWELL_API_URL = process.env.EXPO_PUBLIC_NEWELL_API_URL || 'https://newell.fastshot.ai';
const PROJECT_ID = process.env.EXPO_PUBLIC_PROJECT_ID || '40852b6d-9c22-4d0d-83c5-fba32ccb34d8';

interface TranscribeAudioRequest {
  project_id: string;
  audio_file: Blob | File;
  language?: string;
  model?: string;
}

interface TranscribeAudioResponse {
  success: boolean;
  transcription?: string;
  error?: string;
  model_used?: string;
  project_id?: string;
  usage?: {
    audio_duration?: number;
    characters?: number;
  };
  timestamp?: string;
}

/**
 * Transcribe audio using Newell AI
 * @param audioUri - Local file URI of the audio recording
 * @param language - Optional language code (e.g., 'en', 'es')
 * @returns Transcribed text
 */
export async function transcribeAudio(
  audioUri: string,
  language: string = 'en'
): Promise<string> {
  try {
    console.log('[Newell] Starting transcription for:', audioUri);

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('project_id', PROJECT_ID);

    // Add audio file
    // IMPORTANT: The API expects the field name to be 'audio', not 'audio_file'
    const filename = audioUri.split('/').pop() || 'recording.m4a';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `audio/${match[1]}` : 'audio/m4a';

    console.log('[Newell] Audio file:', { filename, type, uri: audioUri });

    formData.append('audio', {
      uri: audioUri,
      name: filename,
      type: type,
    } as any);

    // Add optional parameters
    if (language) {
      formData.append('language', language);
    }

    console.log('[Newell] Sending request to:', `${NEWELL_API_URL}/v1/transcribe/audio`);

    // Send request to Newell AI
    const response = await fetch(`${NEWELL_API_URL}/v1/transcribe/audio`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
        // Note: Don't set Content-Type header - FormData will set it automatically with boundary
      },
    });

    console.log('[Newell] Response status:', response.status);

    if (!response.ok) {
      const responseText = await response.text();
      console.error('[Newell] Error response:', responseText);

      if (response.status === 403) {
        throw new Error('Project validation failed. Please check your project ID.');
      }
      if (response.status === 400) {
        throw new Error(`Invalid request: ${responseText}`);
      }
      if (response.status === 422) {
        throw new Error(`Validation error: ${responseText}`);
      }
      throw new Error(`Transcription failed with status ${response.status}: ${responseText}`);
    }

    // Parse response
    const data: TranscribeAudioResponse = await response.json();
    console.log('[Newell] Response data:', data);

    if (!data.success || !data.transcription) {
      throw new Error(data.error || 'Transcription failed - no text returned');
    }

    console.log('[Newell] Transcription successful:', data.transcription.substring(0, 50) + '...');
    return data.transcription;
  } catch (error) {
    console.error('[Newell] Transcription error:', error);
    throw error;
  }
}

/**
 * Check if Newell AI service is available
 * @returns true if service is reachable
 */
export async function checkNewellHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${NEWELL_API_URL}/health`, {
      method: 'GET',
      timeout: 5000,
    } as any);
    return response.ok;
  } catch (error) {
    console.error('Newell AI health check failed:', error);
    return false;
  }
}
