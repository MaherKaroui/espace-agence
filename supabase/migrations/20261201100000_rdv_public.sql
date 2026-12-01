-- Prise de rendez-vous publique (lien /rdv, sans compte) + lien de paiement optionnel.
-- Un RDV appartient soit à un client connecté (client_id), soit à un visiteur (guest_*).

ALTER TABLE public.rendez_vous ALTER COLUMN client_id DROP NOT NULL;
ALTER TABLE public.rendez_vous
  ADD COLUMN IF NOT EXISTS guest_prenom text,
  ADD COLUMN IF NOT EXISTS guest_nom text,
  ADD COLUMN IF NOT EXISTS guest_email text,
  ADD COLUMN IF NOT EXISTS rdv_type text,
  ADD COLUMN IF NOT EXISTS payment_url text;

ALTER TABLE public.rendez_vous DROP CONSTRAINT IF EXISTS rendez_vous_owner_check;
ALTER TABLE public.rendez_vous ADD CONSTRAINT rendez_vous_owner_check
  CHECK (client_id IS NOT NULL OR guest_email IS NOT NULL);
ALTER TABLE public.rendez_vous DROP CONSTRAINT IF EXISTS rendez_vous_payment_url_check;
ALTER TABLE public.rendez_vous ADD CONSTRAINT rendez_vous_payment_url_check
  CHECK (payment_url IS NULL OR payment_url ~* '^https?://');

CREATE INDEX IF NOT EXISTS rendez_vous_guest_email_idx ON public.rendez_vous (lower(guest_email)) WHERE guest_email IS NOT NULL;

-- Notifications : un visiteur n'a pas de compte, il est prévenu par e-mail (côté appli).
CREATE OR REPLACE FUNCTION public.notify_rdv_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  d_str text := to_char(NEW.starts_at AT TIME ZONE 'Europe/Paris', 'DD/MM/YYYY à HH24"h"MI');
  who text := NULLIF(trim(concat_ws(' ', NEW.guest_prenom, NEW.guest_nom)), '');
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'en_attente' THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link)
      SELECT r.user_id, 'rdv'::public.notification_type, 'Nouvelle demande de rendez-vous',
        'Créneau demandé le ' || d_str
          || COALESCE(' par ' || who, '')
          || COALESCE(' — ' || NEW.rdv_type, ''),
        '/admin/rendez-vous'
      FROM public.team_notification_recipients_for_client(NEW.client_id, NEW.client_id) r;
    END IF;
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status AND NEW.client_id IS NOT NULL THEN
    IF NEW.status = 'confirme' THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link) VALUES (NEW.client_id, 'rdv'::public.notification_type, 'Rendez-vous accepté', 'Votre rendez-vous du ' || d_str || ' est confirmé.', '/rendez-vous');
    ELSIF NEW.status = 'refuse' THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link) VALUES (NEW.client_id, 'rdv'::public.notification_type, 'Rendez-vous refusé', 'Votre demande du ' || d_str || ' a été refusée. Merci de choisir un autre créneau.', '/rendez-vous');
    ELSIF NEW.status = 'annule' THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link) VALUES (NEW.client_id, 'rdv'::public.notification_type, 'Rendez-vous annulé', 'Votre rendez-vous du ' || d_str || ' a été annulé.', '/rendez-vous');
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

-- Rappels in-app (24 h / 1 h) : le client connecté seulement s'il existe ; l'équipe toujours.
CREATE OR REPLACE FUNCTION public.send_rdv_reminders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  r RECORD;
  d_str text;
  who text;
BEGIN
  FOR r IN
    SELECT rv.* FROM public.rendez_vous rv
    WHERE rv.status = 'confirme'
      AND rv.starts_at BETWEEN (now() + interval '23 hours') AND (now() + interval '25 hours')
      AND NOT EXISTS (SELECT 1 FROM public.rdv_reminders_sent s WHERE s.rdv_id = rv.id AND s.kind = '24h')
  LOOP
    d_str := to_char(r.starts_at AT TIME ZONE 'Europe/Paris', 'DD/MM/YYYY à HH24"h"MI');
    who := NULLIF(trim(concat_ws(' ', r.guest_prenom, r.guest_nom)), '');

    IF r.client_id IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link)
      VALUES (r.client_id, 'rdv', 'Rappel : rendez-vous demain',
        'Votre rendez-vous est prévu le ' || d_str || '.', '/rendez-vous');
    END IF;

    INSERT INTO public.notifications (user_id, type, titre, message, link)
    SELECT tr.user_id, 'rdv', 'Rappel : rendez-vous client demain',
      'Rendez-vous prévu le ' || d_str || COALESCE(' avec ' || who, '') || '.', '/admin/rendez-vous'
    FROM public.team_notification_recipients_for_client(r.client_id, r.client_id) tr;

    INSERT INTO public.rdv_reminders_sent (rdv_id, kind) VALUES (r.id, '24h')
      ON CONFLICT DO NOTHING;
  END LOOP;

  FOR r IN
    SELECT rv.* FROM public.rendez_vous rv
    WHERE rv.status = 'confirme'
      AND rv.starts_at BETWEEN (now() + interval '50 minutes') AND (now() + interval '70 minutes')
      AND NOT EXISTS (SELECT 1 FROM public.rdv_reminders_sent s WHERE s.rdv_id = rv.id AND s.kind = '1h')
  LOOP
    d_str := to_char(r.starts_at AT TIME ZONE 'Europe/Paris', 'HH24"h"MI');
    who := NULLIF(trim(concat_ws(' ', r.guest_prenom, r.guest_nom)), '');

    IF r.client_id IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, titre, message, link)
      VALUES (r.client_id, 'rdv', 'Rappel : rendez-vous dans 1 heure',
        'Votre rendez-vous commence à ' || d_str || '.', '/rendez-vous');
    END IF;

    INSERT INTO public.notifications (user_id, type, titre, message, link)
    SELECT tr.user_id, 'rdv', 'Rappel : rendez-vous client dans 1 heure',
      'Rendez-vous à ' || d_str || COALESCE(' avec ' || who, '') || '.', '/admin/rendez-vous'
    FROM public.team_notification_recipients_for_client(r.client_id, r.client_id) tr;

    INSERT INTO public.rdv_reminders_sent (rdv_id, kind) VALUES (r.id, '1h')
      ON CONFLICT DO NOTHING;
  END LOOP;
END;
$function$;
