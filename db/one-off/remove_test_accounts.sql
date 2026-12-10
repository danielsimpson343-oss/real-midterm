-- One-off cleanup, run by hand in the Neon SQL Editor (not part of setup).
--
-- Removes the test accounts made while checking the site before the demo
-- (capstone-test-a@example.com through capstone-test-h@example.com). Their
-- sessions, logins and shelf items go with them (ON DELETE CASCADE).
-- Touches no other account. Safe to run twice: the second run deletes nothing.

BEGIN;

DELETE FROM users
WHERE email IN (
  'capstone-test-a@example.com',
  'capstone-test-b@example.com',
  'capstone-test-c@example.com',
  'capstone-test-d@example.com',
  'capstone-test-e@example.com',
  'capstone-test-f@example.com',
  'capstone-test-g@example.com',
  'capstone-test-h@example.com'
);

COMMIT;
