<?php

declare(strict_types=1);

require_once __DIR__ . '/db.sk.php';

$db = sk_db();

if ($db === null) {
    echo "<div class='quotebox'><div class='source'>Citát momentálne nie je dostupný.</div></div>";

    return;
}

try {
    // Náhodný citát aj s jeho skutočným identifikátorom, aby odkaz na
    // refbook.sk.php smeroval na ten istý záznam, ktorý sa práve zobrazuje.
    $stmt = $db->prepare(
        'SELECT quote_id, quote, author, source
           FROM sk
       ORDER BY RAND()
          LIMIT 1'
    );
    $stmt->execute();
    $result = $stmt->get_result();
    $row = null;
    if ($result instanceof mysqli_result) {
        $fetched = $result->fetch_assoc();
        if ($fetched === false) {
            error_log('sk.polascin.net: čítanie riadka citátu zlyhalo');
        } elseif (is_array($fetched)) {
            $row = $fetched;
        }
    } else {
        error_log('sk.polascin.net: výsledok dotazu na citát nie je dostupný');
    }
    $stmt->close();
} catch (Throwable $exception) {
    error_log('sk.polascin.net: načítanie citátu zlyhalo: ' . $exception->getMessage());
    $row = null;
}

$quoteId = filter_var(
    is_array($row) ? ($row['quote_id'] ?? null) : null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);
if (!is_array($row) || $quoteId === false) {
    if (is_array($row)) {
        error_log('sk.polascin.net: citát nemá platné číslo');
    }
    echo "<div class='quotebox'><div class='source'>Citát momentálne nie je dostupný.</div></div>";

    return;
}

$url = 'https://sk.polascin.net/refbook.sk.php?data=' . $quoteId;

$esc = static fn (mixed $value): string => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');

?>
<blockquote class="quotebox" lang="sk" cite="<?= $esc($url) ?>">
	<p class="quote"><?= $esc($row['quote']) ?></p>
	<footer>
		<div class="author"><?= $esc($row['author']) ?></div>
		<div class="source">
			<a href="<?= $esc($url) ?>" target="_self" title="Citát a odkaz na knihu" class="quote-link">
				<cite><?= $esc($row['source']) ?></cite>
			</a>
		</div>
	</footer>
</blockquote>
