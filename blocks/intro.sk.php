<div class="clearfix">
  <div style="display: table; float: left;">
    <div>
    	<a href="https://sk.polascin.net/" target="_top" title="Ľubomír Polaščín">
				<h1 style="font-variant: small-caps;">Ľubomír Polaščín</h1>
			</a>
    	<a href="https://sk.polascin.net/" target="_top" title="Ľubomír Polaščín - fotografia">
	   		<img src="/pix/lpsk2.jpg" alt="Ľubomír Polaščín - fotografia" width="400" height="400" fetchpriority="high" loading="eager" decoding="async" style="border: 0; max-width: 100%; height: auto;">
			</a>
		</div>
    <div>
    	<a href="https://sk.wikipedia.org/wiki/Dospelos%C5%A5" target="_blank" title="Vek v rokoch" rel="noopener noreferrer">
				<?php
					// sprintf('%.3f') always keeps a decimal point; round()+substr broke on whole ages.
					$vek = (time() - mktime(8, 30, 0, 3, 4, 1971)) / (60 * 60 * 24 * 365.25);
					$vekFloor = (int) floor($vek);
					$vekFormatted = sprintf('%.3f', $vek);
					$vekFrac = substr($vekFormatted, strpos($vekFormatted, '.'));
					echo "<span style='font-weight: bold; font-size: 2.5em;'>" . $vekFloor . "</span>\n";
					echo "<br>(" . $vekFloor . "<small>" . $vekFrac . "</small>)<br>\n";
				?>
			</a>
		</div>
  </div>
  <div style="display: inline-table; float: right;">
  	<br><br>
  	<a href="https://www.linkedin.com/in/lubomirpolascin/" target="_blank" title="LinkedIn profil Ľubomíra Polaščína" rel="noopener noreferrer">
  		<img src="/weblogo/LinkedIn-logo.png" alt="LinkedIn" width="768" height="432" style="height: 3em; width: auto;" loading="lazy" decoding="async">
  	</a>
  	<br>
    <!--<a href="https://nemocnica-bory.sk/ambulancia/nefrologicka/" target="_blank" title="Nefrologická ambulancia Nemocnice Bory">-->
    	<div style="background-color: mintcream; border-color: black; border-style: solid; border-width: thin; display: inline-table; padding: 0.5em;">
  			<strong>MUDr. Ľubomír POLAŠČÍN</strong>
				<br>
 				Nefrológ
				<br>
				<strong>A64482063</strong>
			</div>
		<!--</a>-->
		<br><br>
		<hr class="promohr">
   	<a href="https://nephrosite.polascin.net/" target="_blank" title="NephroSite" rel="noopener noreferrer">
			<img src="/weblogo/nspanelgray.png" width="790" height="131" style="height: 50px; width: auto;" alt="NephroSite" loading="lazy" decoding="async">
			<br>
			<small>https://<strong>nephrosite.polascin.net</strong>/</small>
		</a>
		<hr class="promohr">
		<a href="https://www.amazon.com/stores/Lubomir-Polascin/author/B07PN436VJ?store_ref=ap_rdr&amp;isDramIntegrated=true&amp;shoppingPortalEnabled=true&amp;linkCode=ll2&amp;tag=mobile0f21130-20&amp;linkId=857497f66a358285c30f667879e75f8e&amp;language=en_US&amp;ref_=as_li_ss_tl" target="_blank" title="Moje knihy na Amazone" rel="noopener noreferrer">
			<h2 style="border-block-end-color: gray; border-style: solid; border-width: thin; background-color: ghostwhite;">
				Moje knihy na Amazone
			</h2>
		</a>
		<br>
		<!--<div style="border-style: solid; border-width: thin; border-color: gray; padding: 0.3em;">
			<a href="https://nemocnica-bory.sk/pacient/ambulancie/#objednanie" target="_blank" title="Nefrologická ambulancia Nemocnice Bory - OBJEDNANIE" rel="noopener noreferrer">
				<small><em>Nájdete ma v Nemocnici novej generácie Bory</em></small>
			</a>
			<br>
			<a href="https://nemocnica-bory.sk/" target="_blank" title="Nemocnica Bory - Penta Hospitals" rel="noopener noreferrer">
				<img src="/weblogo/nngb-logo.svg" width="143" height="35" alt="Nemocnica Bory - Penta Hospitals" style="height: 50px; width: auto;" loading="lazy" decoding="async">
			</a>
			<a href="https://nemocnica-bory.sk/pacient/ambulancie/#objednanie" target="_blank" title="Ako sa objednať?" rel="noopener noreferrer">
				<div style="font-weight: bold;"><hr class="promohr">0950 105 510<hr class="promohr"></div>
			</a>
			<div style="font-size: small; font-style: italic;">
				<a href="https://nemocnica-bory.sk/pracovisko/dialyza/" target="_blank" title="Dialyzačný stacionár Nemocnice Bory" rel="noopener noreferrer">
					Dialýza (Dialyzačný stacionár)
				</a>
				&nbsp;&nbsp;&nbsp;
				<a href="https://nemocnica-bory.sk/ambulancia/nefrologicka/" target="_blank" title="Nefrologická ambulancia Nemocnice Bory" rel="noopener noreferrer">
					Nefrologická ambulancia
				</a>
			</div>
			<hr class="promohr"><br>
			<div style="font-size: smaller;">
				Recepcia D : +421 <strong>2 5977 7118</strong> &nbsp;&nbsp;|&nbsp;&nbsp; Dialýza : +421 <strong>2 5977 7181</strong>
			</div>
		</div>-->
		<br><br><br>
	</div>
</div>
<br>
<div id="citat">
<?php require __DIR__ . "/quote.sk.php"; ?>
</div>
<br><br>
<hr>
