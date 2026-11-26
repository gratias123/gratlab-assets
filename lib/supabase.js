'use strict';
const { createClient } = require('@supabase/supabase-js');

const BUCKET = 'ga-assets';
let client = null;

function baseUrl() {
  return (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

const hasServiceKey = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * Client Supabase côté serveur.
 * - Lecture / compteurs : clé publique (SUPABASE_ANON_KEY) suffisante grâce aux policies RLS.
 * - Ajout / suppression : clé SUPABASE_SERVICE_ROLE_KEY (secrète, serveur uniquement).
 */
function sb() {
  if (!client) {
    const url = baseUrl();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
      const e = new Error('Configuration manquante : SUPABASE_URL et SUPABASE_ANON_KEY');
      e.status = 503;
      throw e;
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

/** Stockage : écritures réservées à la clé service_role. */
function bucket() {
  if (!hasServiceKey()) {
    const e = new Error('Ajout désactivé : SUPABASE_SERVICE_ROLE_KEY non configurée');
    e.status = 503; e.expose = true;
    throw e;
  }
  return sb().storage.from(BUCKET);
}

// Chemin local (démos servies par le CDN du site) ou objet du bucket Supabase
const publicUrl = p => (p.startsWith('/') ? p : `${baseUrl()}/storage/v1/object/public/${BUCKET}/${p}`);

module.exports = { sb, bucket, publicUrl, baseUrl, hasServiceKey, BUCKET };
