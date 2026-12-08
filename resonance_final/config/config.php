<?php
declare(strict_types=1);

/*
 * Resonance configuration.
 * This version uses local, multi-source JSON data and does not require API keys.
 */
return [
    'app_name' => 'Resonance',
    'city' => 'Toronto',
    'country' => 'Canada',
    'timezone' => 'America/Toronto',
    'data_files' => [
        'events' => __DIR__ . '/../data/events.json',
        'venues' => __DIR__ . '/../data/venues.json',
        'profile' => __DIR__ . '/../data/music-profile.json',
    ],
];
