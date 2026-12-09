-- The script creates a dedicated table named bank_accounts.


DROP TABLE IF EXISTS bank_accounts;

CREATE TABLE bank_accounts (
    account_id      INTEGER PRIMARY KEY,
    account_holder  VARCHAR(100) NOT NULL,
    balance         NUMERIC(12, 2) NOT NULL CHECK (balance >= 0)
);

--  Create two bank accounts

INSERT INTO bank_accounts (account_id, account_holder, balance)
VALUES
    (1, 'Aarav Sharma', 10000.00),
    (2, 'Diya Verma',    5000.00);



-- Verify the initial balances.
SELECT *
FROM bank_accounts
ORDER BY account_id;


--  Transfer Rs. 2,000 and permanently save it with COMMIT
BEGIN;

-- Lock both rows until this transaction finishes. This prevents
-- another transaction from modifying these accounts at the same time.
SELECT account_id, account_holder, balance
FROM bank_accounts
WHERE account_id IN (1, 2)
ORDER BY account_id
FOR UPDATE;

-- Debit Aarav's account. The balance condition prevents overdrawing.
UPDATE bank_accounts
SET balance = balance - 2000.00
WHERE account_id = 1
  AND balance >= 2000.00;


-- Credit Diya's account.
UPDATE bank_accounts
SET balance = balance + 2000.00
WHERE account_id = 2;

-- Check the result before committing.
SELECT *
FROM bank_accounts
ORDER BY account_id;

COMMIT;

-- These balances remain saved after COMMIT.
SELECT *
FROM bank_accounts
ORDER BY account_id;


-- Demonstrate ROLLBACK

BEGIN;

-- Make a temporary transfer of Rs. 500.
UPDATE bank_accounts
SET balance = balance - 500.00
WHERE account_id = 1;

UPDATE bank_accounts
SET balance = balance + 500.00
WHERE account_id = 2;

-- See the temporary balances inside this transaction.
SELECT *
FROM bank_accounts
ORDER BY account_id;

-- Cancel both updates. Neither change will be saved.
ROLLBACK;

-- The balances return to the values saved before this transaction.
SELECT *
FROM bank_accounts
ORDER BY account_id;


--  Demonstrate SAVEPOINT and ROLLBACK TO SAVEPOINT
BEGIN;

-- Debit Aarav by Rs. 1,000.
UPDATE bank_accounts
SET balance = balance - 1000.00
WHERE account_id = 1;

-- Create a point to which we can partially roll back.
SAVEPOINT after_debit;

-- First attempt to credit Diya by Rs. 1,000.
UPDATE bank_accounts
SET balance = balance + 1000.00
WHERE account_id = 2;

-- Undo only the credit made after the savepoint.
-- Aarav's debit, made before the savepoint, remains in effect.
ROLLBACK TO SAVEPOINT after_debit;

-- Retry the credit correctly.
UPDATE bank_accounts
SET balance = balance + 1000.00
WHERE account_id = 2;

-- Remove the savepoint and commit the completed transfer.
RELEASE SAVEPOINT after_debit;

SELECT *
FROM bank_accounts
ORDER BY account_id;

COMMIT;

-- Final balances after the savepoint demonstration.
SELECT *
FROM bank_accounts
ORDER BY account_id;
