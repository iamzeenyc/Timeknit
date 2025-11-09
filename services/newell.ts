/**
 * Newell AI Service
 * Integration with Newell AI Gateway for transcription and other AI features
 */

const NEWELL_API_URL = process.env.EXPO_PUBLIC_NEWELL_API_URL || 'https://newell.fastshot.ai';
const PROJECT_ID = process.env.EXPO_PUBLIC_PROJECT_ID || '40852b6d-9c22-4d0d-83c5-fba32ccb34d8';

/**
 * Request body interface for transcription (multipart/form-data)
 */
interface TranscribeAudioRequest {
  project_id: string;
  audio: Blob | File;  // Binary audio file
  language?: string;    // Optional language code (e.g., 'en', 'es')
  model?: string;       // Optional Whisper model (default: 'whisper-1')
}

/**
 * Response interface for validation errors (HTTP 422)
 * Success responses (HTTP 200) return plain text, not JSON
 */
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
    console.log('[Newell] Response headers:', JSON.stringify(Object.fromEntries(response.headers.entries())));

    // Get the raw response text first
    const responseText = await response.text();
    console.log('[Newell] Raw response body (first 500 chars):', responseText.substring(0, 500));

    if (!response.ok) {
      console.error('[Newell] Error response (full):', responseText);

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

    // Check the content type of the response
    const contentType = response.headers.get('content-type') || '';
    console.log('[Newell] Content-Type:', contentType);

    // The Newell API returns text/plain for successful transcriptions
    if (contentType.includes('text/plain')) {
      console.log('[Newell] Success! Received plain text transcription');

      if (!responseText || responseText.trim().length === 0) {
        console.warn('[Newell] Transcription was empty');
        throw new Error('Transcription returned empty text. Please try speaking more clearly.');
      }

      console.log('[Newell] Transcription successful, length:', responseText.length, 'chars');
      console.log('[Newell] First 100 chars:', responseText.substring(0, 100));
      return responseText;
    }

    // If we get here, check if it's JSON (likely an error response)
    if (contentType.includes('application/json')) {
      console.log('[Newell] Received JSON response (possibly an error)');
      try {
        const data: TranscribeAudioResponse = JSON.parse(responseText);
        console.log('[Newell] Parsed JSON response:', data);

        if (data.success && data.transcription) {
          console.log('[Newell] Transcription successful from JSON');
          return data.transcription;
        } else {
          throw new Error(data.error || 'Transcription failed - no text returned');
        }
      } catch (parseError) {
        console.error('[Newell] JSON parse failed:', parseError);
        throw new Error(`Invalid JSON response from server. Response: ${responseText.substring(0, 100)}`);
      }
    }

    // If we get HTML or something unexpected
    if (responseText.trim().startsWith('<')) {
      console.error('[Newell] Received HTML instead of expected response:', responseText.substring(0, 200));
      throw new Error('Server returned an HTML page instead of transcription data. Please check the API endpoint.');
    }

    // Unknown content type - treat as plain text and hope for the best
    console.warn('[Newell] Unknown content type, treating as plain text');
    return responseText;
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
