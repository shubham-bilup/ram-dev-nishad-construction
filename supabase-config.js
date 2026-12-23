'use strict';

window.SUPABASE_CONFIG = {
  url: 'https://ukxjqbcnmrmlzxfnaqyc.supabase.co',
  anonKey: 'sb_publishable_1Ts-KPzEe08YCxhLKxlycg_lAH3EPid'
};

(() => {
  const { url, anonKey } = window.SUPABASE_CONFIG;
  const credentialsConfigured = Boolean(url && anonKey);
  const sdk = window.supabase;
  const client = credentialsConfigured && sdk
    ? sdk.createClient(url, anonKey)
    : null;

  window.SiteBackend = {
    client,
    credentialsConfigured,
    error: credentialsConfigured && !sdk
      ? 'The Supabase client library did not load. Check your network connection and reload.'
      : ''
  };
})();
