-- Run only after the signed-ticket migration and worker deployment.
select cron.schedule('vv-rescue-email-outbox-v1','*/5 * * * *','select public.vv_rescue_dispatch_due()');
