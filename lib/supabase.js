'use strict';
const { createClient } = require('@supabase/supabase-js');

const BUCKET = 'ga-assets';
let client = null;

function baseUrl() {
  return (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

/** Client Supabase côté serveur (clé service_role — ne jamais l'exposer au navigateur). */
function sb() {
  if (!client) {
    const url = baseUrl();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      const e = new Error('Configuration manquante : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY');
      e.status = 503;
      throw e;
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

const bucket = () => sb().storage.from(BUCKET);
const publicUrl = path => `${baseUrl()}/storage/v1/object/public/${BUCKET}/${path}`;

module.exports = { sb, bucket, publicUrl, baseUrl, BUCKET };
