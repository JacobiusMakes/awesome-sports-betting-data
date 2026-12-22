-- NULL means the evidence does not give an answer. Gross return is in cents.
SELECT label, results_known, singles_known, product_of_singles,
       accepted_decimal, gross_return_cents,
       (SELECT quote_state FROM leg_evidence
        WHERE case_id=ticket_replay.id AND leg=2) AS leg_2
FROM ticket_replay
ORDER BY id;
