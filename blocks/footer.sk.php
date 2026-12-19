<!-- Polascin.Net SK Footer -->
<footer aria-label="Pätička stránky">
<hr>

<!-- Copyright Statement -->
<div>
	Návrh webovej lokality, vývoj, administrácia webového sídla a autorské práva
	<br>
	<strong>
		<a href="mailto:lubomir@polascin.net" title="Pošli e-mail">
			<span style="font-variant: small-caps; font-size: 1.6em;">
				Ľubomír Polaščín
				&copy; <small>1998 - <?php echo(date("Y"));?></small>
			</span>
		</a>
	</strong>
	<br>
	<small><em>Všetky práva vyhradené! Všetky ochranné známky sú majetkom ich príslušných vlastníkov.</em></small>
</div>
<!-- The End of the Copyright Statement -->

<!-- Identifikácia prevádzkovateľa -->
<div class="operator-id">
	<strong>MUDr. Ľubomír Polaščín, Nephroctor</strong>
	<br>
	IČO: 57 646 856
	<span aria-hidden="true"> · </span>
	E-mail:
	<a href="mailto:lubomir@polascin.net" title="Pošli e-mail">lubomir@polascin.net</a>
</div>
<!-- Koniec identifikácie prevádzkovateľa -->

<!-- Právne dokumenty -->
<?php
$skLegalPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$skPrivacyCurrent = in_array($skLegalPath, ['/privacy', '/privacy.php'], true) ? ' aria-current="page"' : '';
$skTermsCurrent = in_array($skLegalPath, ['/terms', '/terms.php'], true) ? ' aria-current="page"' : '';
?>
<nav class="legal-nav" aria-label="Právne dokumenty">
	<a href="/privacy" title="Zásady ochrany osobných údajov (GDPR)"<?= $skPrivacyCurrent ?>>Ochrana osobných údajov</a>
	<span aria-hidden="true">|</span>
	<a href="/terms" title="Podmienky používania webového sídla"<?= $skTermsCurrent ?>>Podmienky používania</a>
</nav>
<!-- Koniec právnych dokumentov -->

<br>

<!--
	ClustrMaps odstránený (2026-08-26).
	Widget načítaval obrázok priamo zo servera tretej strany, čím sa jej pri každom
	zobrazení stránky odosielala IP adresa návštevníka bez jeho súhlasu.
	Štatistiku návštevnosti poskytuje aj hosting Websupport zo serverových logov,
	bez prenosu údajov tretej strane.
-->

<!-- Last modification date in PHP -->
<?php
$skShownMtime = (isset($skPageMtime) && (int) $skPageMtime > 0) ? (int) $skPageMtime : (int) getlastmod();
if ($skShownMtime < 1) {
    $skShownMtime = time();
}
?>
<div style="color: #666; font-size: smaller;">
	<em>
		Stránka naposledy upravená
		<strong><?php echo date('j. n. Y H:i:s', $skShownMtime); ?></strong>
		<?php echo date(' T e', $skShownMtime); ?>
		GMT(UTC)<?php echo date('P', $skShownMtime); ?>
	</em>
</div>
<!-- The End of the Last modification date in PHP -->

<div style="color: #666; font-size: small; font-style: italic;">
	Vygenerované
	<?php echo date('j. n. Y H:i:s O', time()); ?>
</div>

<hr>

<br>

<!--<p style="color: gray; ">
	<small><i>Webstránky vytvárané aj pomocou</i></small>
	<br>
	<a href="https://bluefish.openoffice.nl/" target="_blank" title="Bluefish" rel="noopener noreferrer">
		<img src="/weblogo/bluefish_gb.png" alt="Bluefish" width="184" height="56" loading="lazy" decoding="async">
	</a>
</p> -->
<div style="display: inline-table; border-width: thin; border-style: solid;">
  <a href="https://www.w3schools.com/" target="_blank" title="W3 Schools" rel="noopener noreferrer">
    <img src="/weblogo/w3schools-logo.png" alt="W3 Schools" width="500" height="500" style="height: 5em; width: auto;" loading="lazy" decoding="async">
  </a>
</div>
<p>
  <a href="https://validator.w3.org/" target="_blank" title="W3C Markup Validation Service" rel="noopener noreferrer">
    <img src="/weblogo/w3c_home_nb.png" alt="W3C Markup Validation Service" width="72" height="47" loading="lazy" decoding="async">
  </a>
</p>
<br>

<div lang="en" style="display: inline-table; border: thin solid gray; padding: 1em; background-color: whitesmoke;">
	<div>Last But Not Least: My Thanks are due to the FOSS Community Creators and Contributors and among them also to</div>
	<a href="https://www.opensuse.org/" target="_blank" title="openSUSE" rel="noopener noreferrer">
		<img src="/weblogo/OIP.jpg" alt="openSUSE" class="imgpromo" width="474" height="300" loading="lazy" decoding="async">
	</a>
	<a href="https://manjaro.org/" target="_blank" title="Manjaro" rel="noopener noreferrer">
		<img src="/weblogo/Manjaro-logo.svg" alt="Manjaro" class="imgpromo" width="256" height="256" loading="lazy" decoding="async">
	</a>
	<a href="https://mxlinux.org/" target="_blank" title="MX Linux OS" rel="noopener noreferrer">
		<img src="/weblogo/mx.svg" alt="MX Linux OS" class="imgpromo" width="298" height="270" loading="lazy" decoding="async">
	</a>
	<a href="https://ubuntu.com/" target="_blank" title="Ubuntu" rel="noopener noreferrer">
		<img src="/weblogo/Canonical-Ubuntu.svg" alt="Ubuntu" class="imgpromo" width="1113" height="400" loading="lazy" decoding="async">
	</a>
	<a href="https://www.linuxmint.com/" target="_blank" title="Linux Mint" rel="noopener noreferrer">
		<img src="/weblogo/linuxmint-logo.png" alt="Linux Mint" class="imgpromo" width="1065" height="961" loading="lazy" decoding="async">
	</a>
	<a href="https://neon.kde.org/" target="_blank" title="KDE Neon" rel="noopener noreferrer">
		<img src="/weblogo/neon-logo.svg" alt="KDE Neon" class="imgpromo" width="48" height="48" loading="lazy" decoding="async">
	</a>
	<a href="https://fedoraproject.org/" target="_blank" title="Fedora" rel="noopener noreferrer">
		<img src="/weblogo/fedora-blue.png" alt="Fedora" class="imgpromo" width="501" height="146" loading="lazy" decoding="async">
	</a>
	<br>
	<a href="https://www.distrowatch.com/" target="_blank" title="DistroWatch" rel="noopener noreferrer">
		<img src="/weblogo/dwbanner.png" alt="DistroWatch" class="imgpromo" width="468" height="60" loading="lazy" decoding="async">
	</a>
	<div>and many others. I apologize for not mentioning them all ;-).</div>
</div>

<br><br><br>

<?php if ((http_response_code() ?: 200) === 200) { ?>
<script src="/js/clarity-consent.js?v=<?php echo (int) @filemtime(__DIR__ . '/../js/clarity-consent.js'); ?>" data-project="9bey9oyojd" data-paths="/,/index.php,/refbook.sk.php,/privacy.php,/terms.php,/privacy,/terms" data-privacy="/privacy.php" data-css-v="<?php echo (int) @filemtime(__DIR__ . '/../js/clarity-consent.css'); ?>"></script>
<?php } ?>

</footer>
