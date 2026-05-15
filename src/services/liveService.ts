import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

export interface LiveSessionConfig {
  systemInstruction?: string;
  voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
}

export class LiveService {
  private ai: GoogleGenAI;
  private sessionPromise: Promise<any> | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private audioQueue: Int16Array[] = [];
  private isPlaying = false;
  private nextStartTime = 0;
  private recordedChunks: Blob[] = [];

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async generateHighQualityTTS(text: string, voice: string = 'Charon'): Promise<Blob> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: `Actúa como un locutor experto y divulgador de élite. Locuta el siguiente texto con acento español de España. 
      
      INSTRUCCIONES DE RITMO Y CADENCIA:
      - Usa un ritmo dinámico y ágil, similar al de un creador de contenido experto (estilo TikTok/Reels de alta calidad).
      - Haz énfasis marcado en las palabras clave y términos técnicos.
      - Mantén una energía alta pero profesional, con una cadencia que invite a seguir escuchando.
      - No seas monótono; varía la entonación para resaltar los beneficios.
      
      Texto a locutar: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: (voice || 'Charon') as any },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No se pudo generar el audio.");

    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Create WAV header for 24kHz Mono 16-bit PCM
    const wavHeader = this.createWavHeader(bytes.length, 24000);
    const wavBlob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
    return wavBlob;
  }

  private createWavHeader(dataLength: number, sampleRate: number): Uint8Array {
    const header = new ArrayBuffer(44);
    const view = new DataView(header);

    // RIFF identifier
    this.writeString(view, 0, 'RIFF');
    // file length
    view.setUint32(4, 36 + dataLength, true);
    // RIFF type
    this.writeString(view, 8, 'WAVE');
    // format chunk identifier
    this.writeString(view, 12, 'fmt ');
    // format chunk length
    view.setUint32(16, 16, true);
    // sample format (raw PCM)
    view.setUint16(20, 1, true);
    // channel count
    view.setUint16(22, 1, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sample rate * block align)
    view.setUint32(28, sampleRate * 2, true);
    // block align (channel count * bytes per sample)
    view.setUint16(32, 2, true);
    // bits per sample
    view.setUint16(34, 16, true);
    // data chunk identifier
    this.writeString(view, 36, 'data');
    // data chunk length
    view.setUint32(40, dataLength, true);

    return new Uint8Array(header);
  }

  private writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  async connect(config: LiveSessionConfig, callbacks: {
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (err: any) => void;
  }) {
    this.audioContext = new AudioContext({ sampleRate: 16000 });
    this.nextStartTime = this.audioContext.currentTime;

    this.sessionPromise = this.ai.live.connect({
      model: "gemini-3.1-flash-live-preview",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: config.voiceName || "Zephyr" } },
        },
        systemInstruction: config.systemInstruction,
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
      callbacks: {
        onopen: () => {
          this.startMic();
          callbacks.onOpen?.();
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.modelTurn?.parts) {
            for (const part of message.serverContent.modelTurn.parts) {
              if (part.inlineData?.data) {
                const base64Data = part.inlineData.data;
                const binaryString = atob(base64Data);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                  bytes[i] = binaryString.charCodeAt(i);
                }
                const pcmData = new Int16Array(bytes.buffer);
                this.enqueueAudio(pcmData);
              }
            }
          }

          if (message.serverContent?.interrupted) {
            this.stopPlayback();
          }
        },
        onclose: () => callbacks.onClose?.(),
        onerror: (err) => callbacks.onError?.(err),
      },
    });

    return this.sessionPromise;
  }

  private async startMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.source = this.audioContext!.createMediaStreamSource(stream);
      this.processor = this.audioContext!.createScriptProcessor(4096, 1, 1);

      this.processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }

        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        this.sessionPromise?.then((session) => {
          session.sendRealtimeInput({
            audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        });
      };

      this.source.connect(this.processor);
      this.processor.connect(this.audioContext!.destination);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  }

  private enqueueAudio(data: Int16Array) {
    this.audioQueue.push(data);
    if (!this.isPlaying) {
      this.playNext();
    }
  }

  private playNext() {
    if (this.audioQueue.length === 0) {
      this.isPlaying = false;
      return;
    }

    this.isPlaying = true;
    const data = this.audioQueue.shift()!;
    const floatData = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
      floatData[i] = data[i] / 0x7FFF;
    }

    const buffer = this.audioContext!.createBuffer(1, floatData.length, 16000);
    buffer.getChannelData(0).set(floatData);

    const source = this.audioContext!.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext!.destination);

    const startTime = Math.max(this.audioContext!.currentTime, this.nextStartTime);
    source.start(startTime);
    this.nextStartTime = startTime + buffer.duration;

    source.onended = () => {
      this.playNext();
    };
  }

  private stopPlayback() {
    this.audioQueue = [];
    this.isPlaying = false;
  }

  async disconnect() {
    if (this.sessionPromise) {
      const session = await this.sessionPromise;
      session.close();
    }
    this.processor?.disconnect();
    this.source?.disconnect();
    this.audioContext?.close();
    this.sessionPromise = null;
  }
}

