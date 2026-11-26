-- Alerte quotidienne « audits Qualiopi de demain » (mail + Push), 18 h Europe/Paris.
-- Lancé à 16 h et 17 h UTC : le hook ne travaille qu'à 18 h heure de Paris (heure d'été / d'hiver).
DO $$
DECLARE v_key text;
BEGIN
  SELECT decrypted_secret INTO v_key FROM vault.decrypted_secrets WHERE name = 'email_queue_service_role_key' LIMIT 1;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'izisuivis-audits-demain') THEN
    PERFORM cron.unschedule('izisuivis-audits-demain');
  END IF;
  PERFORM cron.schedule('izisuivis-audits-demain', '0 16,17 * * *', format($cmd$
    SELECT net.http_post(
      url := 'https://project--51e3d791-7911-46e0-8fee-3de01cd0ad09.lovable.app/api/public/hooks/audits-demain',
      headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer %s'),
      body := '{}'::jsonb
    );
  $cmd$, v_key));
END $$;
