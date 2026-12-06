const LLMProvider = require('./base');
const { GoogleGenAI } = require('@google/genai');

class GeminiProvider extends LLMProvider {
    constructor(config) {
        super(config);
        // [Raihan] Versi API dikunci: Live (WebSocket) hanya dilayani di v1beta / v1alpha.
        // SDK Python 3.x bawaannya v1 -> HTTP 404 (uji 6 Des 2026); di sini dibuat eksplisit biar aman.
        this.ai = new GoogleGenAI({
            apiKey: config.apiKey,
            httpOptions: { apiVersion: config.apiVersion || 'v1beta' }
        });
        this.session = null;
    }

    async connect(tools) {
        const sessionConfig = {
            responseModalities: ['audio'],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: {
                        voiceName: this.config.voice
                    }
                }
            },
            systemInstruction: {
                parts: [{ text: this.config.prompt }]
            }
        };

        // [Raihan] Google Search dipasang di samping tool MCP perangkat (aslinya hanya MCP).
        const geminiTools = [];
        if (this.config.googleSearch) {
            geminiTools.push({ googleSearch: {} });
        }
        if (tools && tools.length > 0) {
            geminiTools.push({ functionDeclarations: tools });
            sessionConfig.toolConfig = { functionCallingConfig: { mode: "AUTO" } };
        }
        if (geminiTools.length > 0) {
            sessionConfig.tools = geminiTools;
        }

        // [Raihan] Setelan latensi opsional (kosong = bawaan model)
        const budget = String(this.config.thinkingBudget ?? '').trim();
        if (budget !== '' && !isNaN(Number(budget))) {
            if (String(this.config.model || '').startsWith('gemini-2.5')) {
                sessionConfig.thinkingConfig = { thinkingBudget: Number(budget) };
            } else {
                console.warn(`[Gemini] GEMINI_THINKING_BUDGET diabaikan: hanya untuk model 2.5 (model sekarang ${this.config.model}).`);
            }
        }
        const vad = {};
        const silence = String(this.config.vadSilenceMs ?? '').trim();
        if (silence !== '' && !isNaN(Number(silence))) vad.silenceDurationMs = Number(silence);
        const sens = String(this.config.vadEndSensitivity ?? '').trim().toUpperCase();
        if (sens === 'HIGH' || sens === 'LOW') vad.endOfSpeechSensitivity = `END_SENSITIVITY_${sens}`;
        if (this.config.manualVad) {
            // VAD relay: Gemini tidak menebak sendiri kapan user selesai; relay yang mengirim activityStart/End
            sessionConfig.realtimeInputConfig = { automaticActivityDetection: { disabled: true } };
        } else if (Object.keys(vad).length > 0) {
            sessionConfig.realtimeInputConfig = { automaticActivityDetection: vad };
        }

        if (this.config.input_transcription) sessionConfig.inputAudioTranscription = {};
        if (this.config.output_transcription) sessionConfig.outputAudioTranscription = {};

        try {
            this.session = await this.ai.live.connect({
                model: this.config.model,
                config: sessionConfig,
                callbacks: {
                    // [Raihan] 'connected' dipancarkan setelah this.session terisi (lihat di bawah); kalau di sini,
                    // audio tampungan yang langsung dikirim saat 'connected' hilang karena session masih null.
                    onopen: () => {},
                    onmessage: (response) => this.handleMessage(response),
                    onerror: (error) => this.emit('error', error),
                    onclose: (e) => { this._tertutup = true; this.emit('close', e ? { code: e.code, reason: e.reason } : null); }
                }
            });
            if (this.session && !this._tertutup) this.emit('connected');
        } catch (e) {
            this.emit('error', new Error(`Failed to connect to Gemini: ${e.message}`));
        }
    }

    handleMessage(response) {
        if (response.serverContent) {
            const content = response.serverContent;
            
            if (content.modelTurn?.parts) {
                for (const part of content.modelTurn.parts) {
                    if (part.thought) {
                        this.emit('thought'); // [Raihan] untuk ukur lama "mikir"
                    }
                    if (part.inlineData) {
                        this.emit('audio_output', Buffer.from(part.inlineData.data, 'base64'));
                    }
                }
            }
            if (content.inputTranscription && this.config.input_transcription) {
                this.emit('input_transcription', content.inputTranscription.text);
            }
            if (content.outputTranscription && this.config.output_transcription) {
                this.emit('output_transcription', content.outputTranscription.text);
            }
            // [Raihan] Kata kunci yang dicari ke Google, untuk log (bukti "dia beneran nyari").
            const queries = content.groundingMetadata?.webSearchQueries;
            if (queries && queries.length > 0) {
                this.emit('search_queries', queries);
            }
            if (content.turnComplete) {
                this.emit('turn_complete');
            }
            if (content.interrupted) {
                this.emit('interrupted');
            }
        }

        if (response.goAway) {
            this.emit('go_away', response.goAway.timeLeft); // [Raihan] tanda sambungan akan ditutup
        }

        if (response.usageMetadata) {
            this.emit('usage', response.usageMetadata); // [Raihan]
        }

        if (response.toolCall?.functionCalls) {
            for (const call of response.toolCall.functionCalls) {
                this.emit('tool_call', call.id, call.name, call.args || {});
            }
        }
    }

    // [Raihan] Byte yang masih antre di WebSocket ke Gemini (naik terus = jalur internet keluar tidak sanggup)
    queuedBytes() {
        const ws = this.session?.conn?.ws;
        return ws && typeof ws.bufferedAmount === 'number' ? ws.bufferedAmount : null;
    }

    // [Raihan] Penanda awal/akhir ucapan untuk mode VAD relay
    activityStart() {
        if (!this.session) return;
        try { this.session.sendRealtimeInput({ activityStart: {} }); }
        catch (e) { this.emit('error', new Error(`Gagal kirim activityStart: ${e.message}`)); }
    }

    activityEnd() {
        if (!this.session) return;
        try { this.session.sendRealtimeInput({ activityEnd: {} }); }
        catch (e) { this.emit('error', new Error(`Gagal kirim activityEnd: ${e.message}`)); }
    }

    sendAudio(pcmChunk) {
        if (this.session) {
            try {
                this.session.sendRealtimeInput({
                    audio: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: pcmChunk.toString('base64')
                    }
                });
            } catch (e) {
                this.emit('error', new Error(`Error sending audio to Gemini: ${e.message}`));
            }
        }
    }

    sendToolResponse(callId, name, resultText) {
        if (this.session) {
            try {
                this.session.sendToolResponse({
                    functionResponses: [{
                        id: callId,
                        name: name,
                        response: { result: resultText }
                    }]
                });
            } catch (e) {
                this.emit('error', new Error(`Error sending tool response to Gemini: ${e.message}`));
            }
        }
    }

    interrupt() {
        if (this.session) {
            try {
                this.session.sendClientContent({ turnComplete: true });
            } catch (e) {
                console.error(`[Gemini] Error sending interrupt: ${e.message}`);
            }
        }
    }

    close() {
        // [Raihan] Tutup sambungan ke Gemini juga (aslinya dibiarkan menggantung ±2 menit setelah perangkat putus)
        const s = this.session;
        this.session = null;
        if (s) {
            try { s.close(); } catch (e) { /* abaikan */ }
        }
    }
}

module.exports = GeminiProvider;
