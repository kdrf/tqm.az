// ⚠️ SECURITY NOTE: These are public/anon keys — safe if Supabase RLS is configured
const supabaseUrl = 'https://acnanvhdlessovuyypzq.supabase.co';
const supabaseKey = 'sb_publishable_6oNpVK8Py6KNGsHvit3S8w_1NCxZWZD';
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// ⚠️ AI API Config — proxy through a backend in production for full security
const GROQ_API_KEY = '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';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

// Current Session State
window.currentUser = null;
window.currentProfile = null;

// --- Centralized Application Data ---
const APP_CACHE = {}; // Query results cache
const APP_DATA = {
    fennLabels: {
        riyaziyyat: 'Riyaziyyat',
        fizika: 'Fizika',
        kimya: 'Kimya',
        biologiya: 'Biologiya',
        'azerbaycan-dili': 'Azərbaycan dili',
        'ingilis-dili': 'İngilis dili',
        tarix: 'Tarix',
        cografiya: 'Coğrafiya'
    },
    cetinlikLabels: { asan: 'Asan', orta: 'Orta', cetin: 'Çətin' },
    subjects: [
        { id: 'riyaziyyat', name: 'Riyaziyyat', icon: '🔢', value: 'riyaziyyat', label: 'Riyaziyyat' },
        { id: 'fizika', name: 'Fizika', icon: '⚛️', value: 'fizika', label: 'Fizika' },
        { id: 'kimya', name: 'Kimya', icon: '🧪', value: 'kimya', label: 'Kimya' },
        { id: 'biologiya', name: 'Biologiya', icon: '🧬', value: 'biologiya', label: 'Biologiya' },
        { id: 'azerbaycan-dili', name: 'Azərbaycan dili', icon: '🇦🇿', value: 'azerbaycan-dili', label: 'Azərbaycan dili' },
        { id: 'ingilis-dili', name: 'İngilis dili', icon: '🇬🇧', value: 'ingilis-dili', label: 'İngilis dili' },
        { id: 'tarix', name: 'Tarix', icon: '📜', value: 'tarix', label: 'Tarix' },
        { id: 'cografiya', name: 'Coğrafiya', icon: '🌍', value: 'cografiya', label: 'Coğrafiya' }
    ]
};
