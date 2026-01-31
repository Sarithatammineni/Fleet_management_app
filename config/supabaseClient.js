require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_KEY in environment. Create a .env file or set env vars.');
    throw new Error('SUPABASE_URL and SUPABASE_KEY are required. See config/.env.example.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;