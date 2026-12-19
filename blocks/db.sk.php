<?php

/**
 * Pripojenie k databáze citátov pre sk.polascin.net.
 *
 * Prihlasovacie údaje sa načítavajú zo súboru `db.config.php`, ktorý nie je
 * súčasťou repozitára. Hľadá sa najprv mimo document root (bezpečnejšie),
 * potom priamo v koreňovom adresári webu.
 *
 * Vracia `null`, ak konfigurácia chýba alebo sa pripojenie nepodarí: volajúci
 * kód musí tento stav ošetriť a zobraziť náhradný obsah. Podrobnosti o chybe sa
 * zapisujú do chybového protokolu servera, nikdy sa nevypisujú návštevníkovi.
 */

declare(strict_types=1);

if (!function_exists('sk_db')) {

    function sk_db(): ?mysqli
    {
        static $db = null;
        static $attempted = false;

        if ($attempted) {
            return $db;
        }
        $attempted = true;

        if (!extension_loaded('mysqli')) {
            error_log('sk.polascin.net: chýba rozšírenie mysqli');

            return null;
        }

        $config = null;
        $candidates = [
            dirname(__DIR__, 2) . '/db.config.php', // mimo document root
            dirname(__DIR__) . '/db.config.php',    // koreň webu
        ];

        foreach ($candidates as $path) {
            if (is_readable($path)) {
                try {
                    $config = require $path;
                } catch (Throwable) {
                    error_log('sk.polascin.net: súbor db.config.php sa nepodarilo načítať');

                    return null;
                }
                break;
            }
        }

        if (!is_array($config)
            || !is_string($config['host'] ?? null)
            || !is_string($config['user'] ?? null)
            || !is_string($config['pass'] ?? null)
            || !is_string($config['name'] ?? null)
        ) {
            error_log('sk.polascin.net: chýba alebo je neplatný súbor db.config.php');

            return null;
        }

        $port = filter_var(
            $config['port'] ?? 0,
            FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 0, 'max_range' => 65535]]
        );
        if ($port === false) {
            error_log('sk.polascin.net: neplatný port v súbore db.config.php');

            return null;
        }

        mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

        try {
            $connection = new mysqli(
                $config['host'],
                $config['user'],
                $config['pass'],
                $config['name'],
                $port
            );
            $connection->set_charset('utf8mb4');
            $db = $connection;
        } catch (Throwable $e) {
            error_log('sk.polascin.net: pripojenie k databáze zlyhalo: ' . $e->getMessage());
            $db = null;
        }

        return $db;
    }

}
