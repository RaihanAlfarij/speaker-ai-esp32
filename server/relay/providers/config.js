module.exports = [
    {
        id: 'gemini',
        name: 'Google Gemini',
        // [Raihan] Daftar model & suara diperbarui 6 Des 2026. Model 2.0 sudah tidak dilayani.
        // 2.5 native audio: Google Search gratis (kuota "Gemini 2.5"), dijadwalkan berhenti 31 Mar 2027.
        // 3.8 Live: tersambung (uji 6 Des), tapi Google Search untuk Gemini 3+ kuota gratisnya 0 (butuh billing).
        models: [
            { id: 'gemini-2.5-flash-native-audio-preview-12-2025', name: 'Gemini 2.5 Flash Native Audio' },
            { id: 'gemini-3.8-live', name: 'Gemini 3.8 Live (Search butuh billing)' }
        ],
        voices: [
            'Achird', 'Charon', 'Orus', 'Puck', 'Aoede', 'Kore', 'Fenrir', 'Zephyr', 'Leda',
            'Callirrhoe', 'Autonoe', 'Enceladus', 'Iapetus', 'Umbriel', 'Algieba', 'Despina',
            'Erinome', 'Algenib', 'Rasalgethi', 'Laomedeia', 'Achernar', 'Alnilam', 'Schedar',
            'Gacrux', 'Pulcherrima', 'Zubenelgenubi', 'Vindemiatrix', 'Sadachbia', 'Sadaltager', 'Sulafat'
        ],
        supportsMcp: true,
        envVars: ['GEMINI_API_KEY']
    },
    {
        id: 'qwen_realtime',
        name: 'Alibaba Qwen (Realtime)',
        models: [
            { id: 'qwen3-omni-flash-realtime', name: 'Qwen 3 Omni Flash Realtime' }
        ],
        voices: [
            'Cherry', 'Serena', 'Ethan', 'Chelsie', 'Momo', 'Vivian', 'Moon', 'Maia', 'Kai', 'Nofish', 'Bella', 'Jennifer', 'Ryan', 'Katerina', 'Aiden', 'Eldric Sage', 'Mia', 'Mochi', 'Bellona', 'Vincent', 'Bunny', 'Neil', 'Elias', 'Arthur', 'Nini', 'Ebona', 'Seren', 'Pip', 'Stella', 'Bodega', 'Sonrisa', 'Alek', 'Dolce', 'Sohee', 'Ono Anna', 'Lenn', 'Emilien', 'Andre', 'Radio Gol', 'Shanghai - Jada', 'Beijing - Dylan', 'Nanjing - Li', 'Shaanxi - Marcus', 'Southern Min - Roy', 'Tianjin - Peter', 'Sichuan - Sunny', 'Sichuan - Eric', 'Cantonese - Rocky', 'Cantonese - Kiki'
        ],
        supportsMcp: false,
        envVars: ['DASHSCOPE_API_KEY']
    },
    {
        id: 'qwen_omni',
        name: 'Alibaba Qwen (Omni/Tools)',
        models: [
            { id: 'qwen3-omni-flash', name: 'Qwen 3 Omni Flash (Tool Calling Supported)' },
            { id: 'qwen-omni-turbo', name: 'Qwen Omni Turbo' }
        ],
        voices: [
            'Cherry', 'Serena', 'Ethan', 'Chelsie'
        ],
        supportsMcp: true,
        envVars: ['DASHSCOPE_API_KEY']
    },
    {
        id: 'llama_liquid_interleaved',
        name: 'Liquid LFM3 (Realtime)',
        models: [
            { id: 'LFM3-Audio-2B', name: 'LFM3 Audio 2B (Interleaved Speech + Text)' }
        ],
        voices: ['default'],
        supportsMcp: true,
        envVars: []
    }
];
