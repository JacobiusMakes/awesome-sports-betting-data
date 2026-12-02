-- NULL means the evidence does not give an answer. Gross return is in cents.
SELECT label, results_known, singles_known, product_of_singles,
       accepted_decimal, gross_return_cents
FROM ticket_replay
ORDER BY id;
