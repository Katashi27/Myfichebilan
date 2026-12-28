/* My Fiche Bilan — contrôle centralisé du mode maintenance. */
(() => {
  const SUPABASE_URL = 'https://kfxcbddptwluublejskz.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Q7TuSKSy-fLBzdKGdXyGVQ_s268aKrh';
  const MAINTENANCE_IMAGE = '/assets/maintenance.png';

  async function checkMaintenance() {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/site_settings?id=eq.1&select=maintenance_enabled`,
        { method: 'GET', cache: 'no-store', headers: { apikey: SUPABASE_PUBLISHABLE_KEY } }
      );
      if (!response.ok) return; // En cas d'indisponibilité de Supabase, ne pas bloquer le site.
      const rows = await response.json();
      if (!Array.isArray(rows) || rows[0]?.maintenance_enabled !== true) return;
      showMaintenance();
    } catch (error) {
      // Une panne réseau/Supabase ne doit pas provoquer un blocage involontaire.
    }
  }

  function showMaintenance() {
    document.documentElement.style.minHeight = '100%';
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;min-height:100vh;background:#071b31;display:flex;align-items:center;justify-content:center;overflow:auto;';
    const image = document.createElement('img');
    image.src = MAINTENANCE_IMAGE;
    image.alt = 'My Fiche Bilan est momentanément indisponible pour une opération de maintenance.';
    image.style.cssText = 'display:block;width:100%;height:100vh;object-fit:contain;';
    document.body.append(image);
    document.title = 'Application en maintenance — My Fiche Bilan';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkMaintenance, { once: true });
  } else {
    checkMaintenance();
  }
})();
